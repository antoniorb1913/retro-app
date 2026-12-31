import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { firstApiError } from '../../../core/api-error';
import { AlbumGameService } from '../album-game.service';
import { AlbumService } from '../album.service';
import type { Album, AlbumGame } from '../../../models';

@Component({
  selector: 'app-album-game-manage',
  imports: [RouterLink],
  templateUrl: './manage.component.html',
  styleUrl: './manage.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlbumGameManageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly albumService = inject(AlbumService);
  private readonly albumGameService = inject(AlbumGameService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly album = signal<Album | null>(null);
  protected readonly games = signal<AlbumGame[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  protected readonly actionError = signal('');
  protected readonly deletingId = signal<number | null>(null);
  protected readonly title = computed(() => {
    const album = this.album();
    return album ? `Juegos de ${album.name}` : 'Juegos';
  });
  protected albumId = 0;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.loading.set(false);
      this.loadError.set('El álbum indicado no es válido.');
      return;
    }

    this.albumId = id;
    this.loadManage();
  }

  protected loadManage(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.actionError.set('');

    forkJoin({
      album: this.albumService.getById(this.albumId),
      games: this.albumGameService.getByAlbum(this.albumId),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ album, games }) => {
          this.album.set(album);
          this.games.set(games);
          this.loading.set(false);
        },
        error: (error) => {
          this.loading.set(false);
          this.loadError.set(firstApiError(error, 'No se pudieron cargar los juegos.'));
        },
      });
  }

  protected deleteGame(game: AlbumGame): void {
    const confirmado = window.confirm(`¿Eliminar el juego «${game.title}»?`);
    if (!confirmado) return;

    this.actionError.set('');
    this.deletingId.set(game.id);

    this.albumGameService
      .delete(game.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.deletingId.set(null);
          this.games.update((games) => games.filter((item) => item.id !== game.id));
        },
        error: (error) => {
          this.deletingId.set(null);
          this.actionError.set(firstApiError(error, 'No se pudo eliminar el juego.'));
        },
      });
  }
}
