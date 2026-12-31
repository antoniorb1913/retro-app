import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AlbumService } from '../album.service';
import type { Album, AlbumPreviewGame } from '../../../models';

@Component({
  selector: 'app-album-list',
  imports: [RouterLink],
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlbumListComponent implements OnInit {
  private readonly albumService = inject(AlbumService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly albums = signal<Album[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  ngOnInit(): void {
    this.loadAlbums();
  }

  protected loadAlbums(): void {
    this.loading.set(true);
    this.error.set('');

    this.albumService
      .getList()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (albums) => {
          this.albums.set(albums);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.error.set('No se pudieron cargar los álbumes.');
        },
      });
  }

  /** Completa hasta cuatro huecos para que el mosaico de la tarjeta siempre tenga 2×2. */
  protected previewSlots(album: Album): (AlbumPreviewGame | null)[] {
    const slots: (AlbumPreviewGame | null)[] = album.preview_games.slice(0, 4);
    while (slots.length < 4) {
      slots.push(null);
    }
    return slots;
  }

  protected progress(album: Album): number {
    if (album.total_games <= 0) return 0;
    return Math.round((album.owned_games / album.total_games) * 100);
  }

  protected remaining(album: Album): number {
    return Math.max(0, album.total_games - album.owned_games);
  }
}
