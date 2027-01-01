import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { Observable, Subject, of, throwError } from 'rxjs';
import { AlbumDetailComponent } from './detail.component';
import { AlbumGameService } from '../album-game.service';
import { AlbumService } from '../album.service';
import type { Album, AlbumGame } from '../../../models';

interface OpcionesMontaje {
  id?: string;
  album?: () => Observable<Album>;
  games?: () => Observable<AlbumGame[]>;
}

function albumDePrueba(): Album {
  return {
    id: 7,
    name: 'Grand Theft Auto',
    total_games: 2,
    owned_games: 1,
    total_spent: '103.95',
    preview_games: [],
    created_at: '2026-12-31T00:00:00Z',
    updated_at: '2026-12-31T00:00:00Z',
  };
}

function juegoDePrueba(cambios: Partial<AlbumGame> = {}): AlbumGame {
  return {
    id: 1,
    album: 7,
    title: 'Grand Theft Auto III',
    release_year: 1997,
    cover: 'http://localhost:8000/media/albums/gta-3.webp',
    accent_color: '#bc6827',
    owned: true,
    game_id: 1,
    created_at: '2026-12-31T00:00:00Z',
    updated_at: '2026-12-31T00:00:00Z',
    ...cambios,
  };
}

function juegosDePrueba(): AlbumGame[] {
  return [
    juegoDePrueba(),
    juegoDePrueba({
      id: 2,
      title: 'Grand Theft Auto IV',
      release_year: 2008,
      cover: 'http://localhost:8000/media/albums/gta-4.webp',
      accent_color: '#bc7054',
      owned: false,
      game_id: null,
    }),
  ];
}

describe('AlbumDetailComponent', () => {
  function montar(opciones: OpcionesMontaje = {}): ComponentFixture<AlbumDetailComponent> {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [AlbumDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ id: opciones.id ?? '7' }) },
          },
        },
        {
          provide: AlbumService,
          useValue: { getById: opciones.album ?? (() => of(albumDePrueba())) },
        },
        {
          provide: AlbumGameService,
          useValue: { getByAlbum: opciones.games ?? (() => of(juegosDePrueba())) },
        },
      ],
    });
    const fixture = TestBed.createComponent(AlbumDetailComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el skeleton mientras la petición no ha terminado', () => {
    const album = new Subject<Album>();
    const games = new Subject<AlbumGame[]>();
    const fixture = montar({ album: () => album, games: () => games });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.querySelectorAll('.album-detail-skeleton').length).toBe(1);
    expect(html.querySelectorAll('.sticker').length).toBe(0);

    album.next(albumDePrueba());
    games.next(juegosDePrueba());
    album.complete();
    games.complete();
    fixture.detectChanges();

    expect(html.querySelector('.album-hero')).toBeTruthy();
  });

  it('muestra el mensaje de vacío cuando el álbum no tiene juegos', () => {
    const fixture = montar({ games: () => of([]) });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('Este álbum todavía no tiene juegos.');
    expect(html.querySelector('.ring strong')?.textContent).toBe('0%');
    expect(html.querySelectorAll('.sticker').length).toBe(0);
  });

  it('muestra el álbum con su progreso y sus juegos', () => {
    const fixture = montar();
    const html = fixture.nativeElement as HTMLElement;

    expect(html.querySelector('h1')?.textContent).toBe('Grand Theft Auto');
    expect(html.querySelector('.hero-sub')?.textContent).toContain('2 juegos · 1997 — 2008');
    expect(html.querySelector('.progress-fill')?.getAttribute('style')).toContain('50%');
    expect(html.querySelector('.progress-caption')?.textContent).toContain('1 / 2 en tu colección');
    expect(html.querySelector('.ring strong')?.textContent).toBe('50%');
    expect(html.querySelector('.ring')?.getAttribute('aria-label')).toBe('50 % completado');
    expect(html.querySelector('.hero-hint')?.textContent).toContain('Te falta 1 juego');
    expect(html.querySelector('a[href="/albums/7/edit"]')?.textContent).toContain('Editar álbum');
    expect(html.querySelector('a[href="/albums/7/cromos"]')?.textContent).toContain(
      'Gestionar juegos',
    );

    expect(html.querySelectorAll('.tab').length).toBe(3);
    expect(html.querySelector('button[data-filter="all"]')?.textContent).toContain('2');
    expect(html.querySelector('button[data-filter="owned"]')?.textContent).toContain('1');
    expect(html.querySelector('button[data-filter="missing"]')?.textContent).toContain('1');

    expect(html.querySelectorAll('.sticker').length).toBe(2);
    expect(html.querySelectorAll('.sticker.is-owned').length).toBe(1);
    expect(html.querySelectorAll('.sticker.is-missing').length).toBe(1);
    expect(html.querySelectorAll('.sticker img').length).toBe(2);

    const owned = html.querySelector('.sticker.is-owned') as HTMLElement;
    expect(owned.style.getPropertyValue('--card-accent').trim()).toBe('#bc6827');
    expect(owned.style.getPropertyValue('--card-accent-rgb').trim()).toBe('188, 104, 39');
    expect(owned.style.getPropertyValue('--game-index').trim()).toBe('0');
    expect(owned.tagName).toBe('A');
    expect(owned.getAttribute('href')).toBe('/games/1?fromAlbum=7');
    expect(owned.getAttribute('title')).toBe('Grand Theft Auto III · En colección · Abrir juego');
    expect(owned.querySelectorAll('*').length).toBe(1);

    const missing = html.querySelector('.sticker.is-missing') as HTMLElement;
    expect(missing.style.getPropertyValue('--game-index').trim()).toBe('1');
    expect(missing.tagName).toBe('ARTICLE');
    expect(missing.getAttribute('href')).toBeNull();
    expect(missing.getAttribute('title')).toBe('Grand Theft Auto IV · Falta');
    expect(missing.querySelectorAll('*').length).toBe(1);
  });

  it('muestra un enlace para volver al listado de álbumes', () => {
    const fixture = montar();
    const html = fixture.nativeElement as HTMLElement;
    const enlace = html.querySelector('a.album-back');

    expect(enlace?.textContent).toContain('Volver a Álbumes');
    expect(enlace?.querySelector('[aria-hidden="true"]')?.textContent).toContain('←');
    expect(enlace?.getAttribute('href')).toBe('/albums');
    expect(html.querySelector('.breadcrumb')).toBeNull();
  });

  it('muestra el total gastado en la saga en la cabecera', () => {
    const fixture = montar();
    const html = fixture.nativeElement as HTMLElement;
    const total = html.querySelector('.hero-total')?.textContent ?? '';

    expect(total).toContain('Total gastado en la saga');
    expect(total).toContain('103.95');
    expect(html.querySelector('.ring strong')?.textContent).toBe('50%');
  });

  it('convierte los juegos en colección en enlaces a su ficha', () => {
    const fixture = montar({
      games: () =>
        of([
          juegoDePrueba({ game_id: 12 }),
          juegoDePrueba({ id: 2, title: 'Grand Theft Auto IV', owned: false, game_id: null }),
        ]),
    });
    const html = fixture.nativeElement as HTMLElement;
    const enlace = html.querySelector('.sticker.is-owned');
    const faltante = html.querySelector('.sticker.is-missing');

    expect(enlace?.tagName).toBe('A');
    expect(enlace?.getAttribute('href')).toBe('/games/12?fromAlbum=7');
    expect(enlace?.getAttribute('aria-label')).toBe(
      'Grand Theft Auto III. En colección. Abrir juego.',
    );
    expect(faltante?.tagName).toBe('ARTICLE');
    expect(faltante?.getAttribute('href')).toBeNull();
  });

  it('filtra los juegos por en colección y por me faltan', () => {
    const fixture = montar();
    const html = fixture.nativeElement as HTMLElement;

    (html.querySelector('button[data-filter="owned"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(html.querySelectorAll('.sticker').length).toBe(1);
    expect(html.querySelectorAll('.sticker.is-owned').length).toBe(1);
    expect(html.querySelector('button[data-filter="owned"]')?.getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(html.querySelector('button[data-filter="all"]')?.getAttribute('aria-pressed')).toBe(
      'false',
    );

    (html.querySelector('button[data-filter="missing"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(html.querySelectorAll('.sticker').length).toBe(1);
    expect(html.querySelectorAll('.sticker.is-missing').length).toBe(1);
  });

  it('avisa cuando el filtro activo no tiene juegos', () => {
    const fixture = montar({ games: () => of([juegoDePrueba({ owned: false })]) });
    const html = fixture.nativeElement as HTMLElement;

    (html.querySelector('button[data-filter="owned"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(html.textContent).toContain('No hay juegos con este filtro.');
    expect(html.querySelectorAll('.sticker').length).toBe(0);
  });

  it('muestra el error y permite reintentar', () => {
    let llamadas = 0;
    const fixture = montar({
      album: () => {
        llamadas += 1;
        return llamadas === 1 ? throwError(() => new Error('fallo')) : of(albumDePrueba());
      },
    });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('No se pudo cargar el álbum.');
    expect(html.querySelector('.btn-retry')).toBeTruthy();

    (html.querySelector('.btn-retry') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(llamadas).toBe(2);
    expect(html.querySelector('.album-hero')).toBeTruthy();
  });

  it('avisa y no ofrece reintento cuando el id no es válido', () => {
    const fixture = montar({ id: 'abc' });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('El álbum indicado no es válido.');
    expect(html.querySelector('.btn-retry')).toBeNull();
    expect(html.querySelector('.album-hero')).toBeNull();
  });
});
