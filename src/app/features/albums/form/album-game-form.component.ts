import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, forkJoin, of } from 'rxjs';
import { firstApiError } from '../../../core/api-error';
import { AlbumGameService } from '../album-game.service';
import { AlbumService } from '../album.service';
import type { AlbumGame, AlbumGameWrite } from '../../../models';

@Component({
  selector: 'app-album-game-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './album-game-form.component.html',
  styleUrl: './album-game-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlbumGameFormComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly albumService = inject(AlbumService);
  private readonly albumGameService = inject(AlbumGameService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly form = this.formBuilder.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    release_year: [
      null as number | null,
      [Validators.min(0), Validators.max(32767), Validators.pattern(/^\d+$/)],
    ],
  });
  protected readonly isEdit = signal(false);
  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  protected readonly canRetry = signal(true);
  protected readonly submitting = signal(false);
  protected readonly error = signal('');
  protected readonly albumName = signal('');
  protected readonly currentCover = signal<string | null>(null);
  protected readonly selectedCover = signal<File | null>(null);
  protected readonly selectedCoverName = signal('');
  protected albumId = 0;
  private gameId = 0;

  ngOnInit(): void {
    const albumId = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(albumId) || albumId <= 0) {
      this.loading.set(false);
      this.loadError.set('El álbum indicado no es válido.');
      this.canRetry.set(false);
      return;
    }
    this.albumId = albumId;

    const gameParam = this.route.snapshot.paramMap.get('gameId');
    if (gameParam) {
      const gameId = Number(gameParam);
      if (!Number.isInteger(gameId) || gameId <= 0) {
        this.loading.set(false);
        this.loadError.set('El juego indicado no es válido.');
        this.canRetry.set(false);
        return;
      }
      this.gameId = gameId;
      this.isEdit.set(true);
    }

    this.loadData();
  }

  protected loadData(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.canRetry.set(true);
    this.error.set('');

    const game$: Observable<AlbumGame | null> = this.isEdit()
      ? this.albumGameService.getById(this.gameId)
      : of(null);

    forkJoin({
      album: this.albumService.getById(this.albumId),
      game: game$,
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ album, game }) => {
          this.albumName.set(album.name);
          if (game) {
            this.form.setValue({
              title: game.title,
              release_year: game.release_year,
            });
            this.currentCover.set(game.cover);
          }
          this.loading.set(false);
        },
        error: (error) => {
          this.loading.set(false);
          this.loadError.set(firstApiError(error, 'No se pudo cargar el juego.'));
        },
      });
  }

  protected onCoverSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.selectedCover.set(file);
    this.selectedCoverName.set(file?.name ?? '');
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.error.set('');

    const value = this.form.getRawValue();
    const data: AlbumGameWrite = {
      album: this.albumId,
      title: value.title ?? '',
      release_year: value.release_year === null ? null : Number(value.release_year),
      cover: this.selectedCover(),
    };
    const request = this.isEdit()
      ? this.albumGameService.update(this.gameId, data)
      : this.albumGameService.create(data);

    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.submitting.set(false);
        void this.router.navigate(['/albums', this.albumId, 'cromos']);
      },
      error: (error) => {
        this.submitting.set(false);
        this.error.set(firstApiError(error, 'No se pudo guardar el juego.'));
      },
    });
  }
}
