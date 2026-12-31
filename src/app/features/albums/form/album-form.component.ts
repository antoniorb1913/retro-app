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
import { firstApiError } from '../../../core/api-error';
import { AlbumService } from '../album.service';
import type { AlbumWrite } from '../../../models';

@Component({
  selector: 'app-album-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './album-form.component.html',
  styleUrl: './album-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlbumFormComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly albumService = inject(AlbumService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
  });
  protected readonly isEdit = signal(false);
  protected readonly loading = signal(false);
  protected readonly loadError = signal('');
  protected readonly canRetry = signal(true);
  protected readonly submitting = signal(false);
  protected readonly deleting = signal(false);
  protected readonly error = signal('');
  protected albumId = 0;

  ngOnInit(): void {
    const paramId = this.route.snapshot.paramMap.get('id');
    if (!paramId) return;

    const id = Number(paramId);
    this.isEdit.set(true);
    if (!Number.isInteger(id) || id <= 0) {
      this.loading.set(false);
      this.loadError.set('El álbum indicado no es válido.');
      this.canRetry.set(false);
      return;
    }

    this.albumId = id;
    this.loadAlbum();
  }

  protected loadAlbum(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.canRetry.set(true);
    this.error.set('');

    this.albumService
      .getById(this.albumId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (album) => {
          this.form.setValue({ name: album.name });
          this.loading.set(false);
        },
        error: (error) => {
          this.loading.set(false);
          this.loadError.set(firstApiError(error, 'No se pudo cargar el álbum.'));
        },
      });
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.error.set('');

    const data: AlbumWrite = { name: this.form.getRawValue().name };
    const request = this.isEdit()
      ? this.albumService.update(this.albumId, data)
      : this.albumService.create(data);

    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (album) => {
        this.submitting.set(false);
        void this.router.navigate(['/albums', album.id]);
      },
      error: (error) => {
        this.submitting.set(false);
        this.error.set(firstApiError(error, 'No se pudo guardar el álbum.'));
      },
    });
  }

  protected deleteAlbum(): void {
    if (!this.albumId) return;

    const nombre = this.form.getRawValue().name || 'este álbum';
    const confirmado = window.confirm(
      `¿Eliminar el álbum «${nombre}» y todos sus juegos? Esta acción no se puede deshacer.`,
    );
    if (!confirmado) return;

    this.deleting.set(true);
    this.error.set('');

    this.albumService
      .delete(this.albumId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.deleting.set(false);
          void this.router.navigate(['/albums']);
        },
        error: (error) => {
          this.deleting.set(false);
          this.error.set(firstApiError(error, 'No se pudo eliminar el álbum.'));
        },
      });
  }
}
