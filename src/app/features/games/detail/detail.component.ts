import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { GameService } from '../game.service';
import { ProtectiveLabels } from '../../../models/protective.enum';
import { StoreLabels } from '../../../models/store.enum';
import type { Game } from '../../../models/game.interface';

@Component({
  selector: 'app-game-detail',
  imports: [RouterLink, DatePipe, DecimalPipe],
  templateUrl: './detail.component.html',
  styleUrl: './detail.component.scss',
})
export class GameDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private gameService = inject(GameService);
  protected game = signal<Game | null>(null);
  protected loading = signal(true);
  protected error = signal('');
  protected currentIndex = signal(0);
  protected lightboxOpen = signal(false);
  protected readonly albumId = signal<number | null>(null);
  protected readonly backLink = computed(() => {
    const albumId = this.albumId();
    return albumId ? ['/albums', albumId] : ['/games'];
  });
  protected readonly backLabel = computed(() =>
    this.albumId() ? 'Volver al álbum' : 'Volver a juegos',
  );

  protected readonly storeLabels = StoreLabels;
  protected readonly protectiveLabels = ProtectiveLabels;

  /**
   * Devuelve la tienda lista para mostrar.
   * El backend guarda '-' (o cadena vacía) cuando el artículo no tiene tienda asignada, así que
   * en ese caso se muestra un guion en lugar del valor crudo.
   */
  protected storeLabel(store: string | null): string {
    const valor = (store ?? '').trim();
    if (!valor || valor === '-') return '—';
    return this.storeLabels[valor] ?? valor;
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const fromAlbum = Number(this.route.snapshot.queryParamMap.get('fromAlbum'));
    this.albumId.set(Number.isInteger(fromAlbum) && fromAlbum > 0 ? fromAlbum : null);
    if (!id) {
      this.error.set('ID no válido');
      this.loading.set(false);
      return;
    }
    this.gameService.getById(id).subscribe({
      next: (data) => {
        this.game.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Error al cargar el juego');
      },
    });
  }

  protected prevImage(): void {
    const imgs = this.game()?.images;
    if (imgs && this.currentIndex() > 0) this.currentIndex.set(this.currentIndex() - 1);
  }
  protected nextImage(): void {
    const imgs = this.game()?.images;
    if (imgs && this.currentIndex() < imgs.length - 1)
      this.currentIndex.set(this.currentIndex() + 1);
  }
  protected openLightbox(): void {
    this.lightboxOpen.set(true);
  }
  protected closeLightbox(): void {
    this.lightboxOpen.set(false);
  }
  protected deleteGame(id: number): void {
    if (!confirm('¿Eliminar este juego?')) return;
    this.gameService
      .delete(id)
      .subscribe({
        next: () => this.router.navigate(['/games']),
        error: () => this.error.set('Error al eliminar'),
      });
  }
}
