import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AlbumGameService } from '../album-game.service';
import { AlbumService } from '../album.service';
import type { Album, AlbumGame } from '../../../models';

type AlbumFilter = 'all' | 'owned' | 'missing';

@Component({
  selector: 'app-album-detail',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './detail.component.html',
  styleUrl: './detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlbumDetailComponent implements OnInit {
  private readonly albumService = inject(AlbumService);
  private readonly albumGameService = inject(AlbumGameService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private albumId = 0;

  protected readonly album = signal<Album | null>(null);
  protected readonly games = signal<AlbumGame[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly canRetry = signal(true);
  protected readonly activeFilter = signal<AlbumFilter>('all');

  protected readonly total = computed(() => this.games().length);
  protected readonly owned = computed(() => this.games().filter((game) => game.owned).length);
  protected readonly missing = computed(() => this.total() - this.owned());
  protected readonly percentage = computed(() => {
    if (this.total() === 0) return 0;
    return Math.round((this.owned() / this.total()) * 100);
  });

  protected readonly filteredGames = computed(() => {
    const games = this.games();
    if (this.activeFilter() === 'owned') return games.filter((game) => game.owned);
    if (this.activeFilter() === 'missing') return games.filter((game) => !game.owned);
    return games;
  });

  protected readonly yearRange = computed(() => {
    const years = this.games()
      .map((game) => game.release_year)
      .filter((year): year is number => year !== null);
    if (years.length === 0) return '';
    const first = Math.min(...years);
    const last = Math.max(...years);
    return first === last ? String(first) : `${first} — ${last}`;
  });

  protected readonly heroSubtitle = computed(() => {
    const count = this.total();
    const label = count === 1 ? '1 juego' : `${count} juegos`;
    const years = this.yearRange();
    return years ? `${label} · ${years}` : label;
  });

  protected readonly heroHint = computed(() => {
    const total = this.total();
    const missing = this.missing();
    if (total === 0) return 'Cuando el álbum tenga juegos, aquí verás cuántos te faltan.';
    if (missing === 0) return '¡Álbum completo! Tienes todos los juegos.';
    const label = missing === 1 ? 'Te falta 1 juego' : `Te faltan ${missing} juegos`;
    return `${label} para completar el álbum. Los que no tienes se ven en blanco y negro.`;
  });

  protected readonly ringBackground = computed(
    () => `conic-gradient(var(--page-accent) ${this.percentage()}%, rgba(255, 255, 255, 0.08) 0)`,
  );

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.loading.set(false);
      this.error.set('El álbum indicado no es válido.');
      this.canRetry.set(false);
      return;
    }

    this.albumId = id;
    this.loadAlbum();
  }

  protected loadAlbum(): void {
    this.loading.set(true);
    this.error.set('');
    this.canRetry.set(true);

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
        error: () => {
          this.loading.set(false);
          this.error.set('No se pudo cargar el álbum.');
        },
      });
  }

  protected setFilter(filter: AlbumFilter): void {
    this.activeFilter.set(filter);
  }

  protected accentColor(game: AlbumGame): string {
    return game.accent_color || '#FBBF24';
  }

  protected accentRgb(game: AlbumGame): string {
    const hex = this.accentColor(game).replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) return '251, 191, 36';
    return [0, 2, 4].map((start) => Number.parseInt(hex.slice(start, start + 2), 16)).join(', ');
  }
}
