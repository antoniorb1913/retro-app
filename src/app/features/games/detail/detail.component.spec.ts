import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { GameDetailComponent } from './detail.component';
import { GameService } from '../game.service';
import { ItemStatus, Platform, Protective } from '../../../models';
import type { Game } from '../../../models';

function gameDePrueba(): Game {
  return {
    id: 1,
    name: 'Grand Theft Auto III',
    edition: 'PAL',
    model: null,
    acquisition_date: null,
    price: '19.95',
    total_price: '19.95',
    purchase_url: null,
    status: ItemStatus.GOOD,
    status_display: 'Buen estado',
    description: null,
    region: 'PAL',
    platform: Platform.PS2,
    platform_display: 'PlayStation 2',
    store: '-',
    protective: Protective.NONE,
    complete: false,
    missing_components: [],
    images: [],
    created_at: '2026-12-31T00:00:00Z',
    updated_at: '2026-12-31T00:00:00Z',
  };
}

describe('GameDetailComponent', () => {
  function montar(queryParams: Record<string, string> = {}): ComponentFixture<GameDetailComponent> {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [GameDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '1' }),
              queryParamMap: convertToParamMap(queryParams),
            },
          },
        },
        {
          provide: GameService,
          useValue: { getById: () => of(gameDePrueba()) },
        },
      ],
    });
    const fixture = TestBed.createComponent(GameDetailComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('vuelve a la lista de juegos si el juego no se ha abierto desde un álbum', () => {
    const fixture = montar();
    const html = fixture.nativeElement as HTMLElement;
    const enlace = html.querySelector('.back-link');

    expect(enlace?.getAttribute('href')).toBe('/games');
    expect(enlace?.textContent).toContain('← Volver a juegos');
  });

  it('vuelve al álbum de origen si el juego se ha abierto desde un álbum', () => {
    const fixture = montar({ fromAlbum: '7' });
    const html = fixture.nativeElement as HTMLElement;
    const enlace = html.querySelector('.back-link');

    expect(enlace?.getAttribute('href')).toBe('/albums/7');
    expect(enlace?.textContent).toContain('← Volver al álbum');
  });

  it('vuelve a la lista de juegos si el álbum de origen no es válido', () => {
    const fixture = montar({ fromAlbum: 'abc' });
    const html = fixture.nativeElement as HTMLElement;
    const enlace = html.querySelector('.back-link');

    expect(enlace?.getAttribute('href')).toBe('/games');
    expect(enlace?.textContent).toContain('← Volver a juegos');
  });
});
