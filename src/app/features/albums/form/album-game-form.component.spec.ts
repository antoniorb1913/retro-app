import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { Observable, Subject, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AlbumGameFormComponent } from './album-game-form.component';
import { AlbumGameService } from '../album-game.service';
import { AlbumService } from '../album.service';
import type { Album, AlbumGame, AlbumGameWrite } from '../../../models';

interface OpcionesMontaje {
  id?: string;
  gameId?: string;
  album?: () => Observable<Album>;
  game?: () => Observable<AlbumGame>;
  create?: (data: AlbumGameWrite) => Observable<AlbumGame>;
  update?: (id: number, data: AlbumGameWrite) => Observable<AlbumGame>;
}

function albumDePrueba(): Album {
  return {
    id: 7,
    name: 'Grand Theft Auto',
    total_games: 14,
    owned_games: 7,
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
    release_year: 2001,
    cover: 'http://localhost:8000/media/albums/gta-3.webp',
    accent_color: '#bc6827',
    owned: true,
    game_id: 19,
    created_at: '2026-12-31T00:00:00Z',
    updated_at: '2026-12-31T00:00:00Z',
    ...cambios,
  };
}

describe('AlbumGameFormComponent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function montar(opciones: OpcionesMontaje = {}): ComponentFixture<AlbumGameFormComponent> {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [AlbumGameFormComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({
                id: opciones.id ?? '7',
                ...(opciones.gameId ? { gameId: opciones.gameId } : {}),
              }),
            },
          },
        },
        {
          provide: AlbumService,
          useValue: { getById: opciones.album ?? (() => of(albumDePrueba())) },
        },
        {
          provide: AlbumGameService,
          useValue: {
            getById: opciones.game ?? (() => of(juegoDePrueba())),
            create: opciones.create ?? (() => of(juegoDePrueba())),
            update: opciones.update ?? (() => of(juegoDePrueba())),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(AlbumGameFormComponent);
    fixture.detectChanges();
    return fixture;
  }

  function escribir(html: HTMLElement, selector: string, value: string): void {
    const input = html.querySelector(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  function enviar(html: HTMLElement): void {
    (html.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
  }

  it('muestra la carga mientras se piden el álbum y el juego', () => {
    const album = new Subject<Album>();
    const game = new Subject<AlbumGame>();
    const fixture = montar({
      gameId: '1',
      album: () => album,
      game: () => game,
    });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('Cargando juego...');
    expect(html.querySelector('#title')).toBeNull();

    album.next(albumDePrueba());
    game.next(juegoDePrueba());
    album.complete();
    game.complete();
    fixture.detectChanges();

    expect((html.querySelector('#title') as HTMLInputElement).value).toBe('Grand Theft Auto III');
  });

  it('muestra el álbum y no guarda si falta el título', () => {
    let llamadas = 0;
    const fixture = montar({
      create: () => {
        llamadas += 1;
        return of(juegoDePrueba());
      },
    });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('Álbum: Grand Theft Auto');

    enviar(html);
    fixture.detectChanges();

    expect(llamadas).toBe(0);
    expect(html.textContent).toContain('El título es obligatorio.');
  });

  it('crea un juego con año y portada', () => {
    let recibido: AlbumGameWrite | undefined;
    const fixture = montar({
      create: (data) => {
        recibido = data;
        return of(juegoDePrueba({ title: data.title, release_year: data.release_year }));
      },
    });
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const html = fixture.nativeElement as HTMLElement;
    const portada = new File(['contenido'], 'vice.png', { type: 'image/png' });

    escribir(html, '#title', 'Grand Theft Auto: Vice City');
    escribir(html, '#releaseYear', '2002');
    const inputCover = html.querySelector('#cover') as HTMLInputElement;
    Object.defineProperty(inputCover, 'files', { value: [portada], configurable: true });
    inputCover.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    enviar(html);
    fixture.detectChanges();

    expect(recibido).toEqual({
      album: 7,
      title: 'Grand Theft Auto: Vice City',
      release_year: 2002,
      cover: portada,
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/albums', 7, 'cromos']);
  });

  it('edita un juego y conserva la portada si no se elige otra', () => {
    let actualizado: { id: number; data: AlbumGameWrite } | undefined;
    const fixture = montar({
      gameId: '1',
      update: (id, data) => {
        actualizado = { id, data };
        return of(juegoDePrueba());
      },
    });
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const html = fixture.nativeElement as HTMLElement;

    expect(html.querySelector('img.cover-preview')?.getAttribute('src')).toContain('gta-3.webp');
    expect((html.querySelector('#releaseYear') as HTMLInputElement).value).toBe('2001');

    escribir(html, '#title', 'Grand Theft Auto III');
    fixture.detectChanges();
    enviar(html);
    fixture.detectChanges();

    expect(actualizado).toEqual({
      id: 1,
      data: {
        album: 7,
        title: 'Grand Theft Auto III',
        release_year: 2001,
        cover: null,
      },
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/albums', 7, 'cromos']);
  });

  it('muestra el mensaje del backend si el título ya existe', () => {
    const fixture = montar({
      create: () =>
        throwError(
          () =>
            new HttpErrorResponse({
              status: 400,
              error: { title: ['Ya hay un juego con ese título en este álbum.'] },
            }),
        ),
    });
    const html = fixture.nativeElement as HTMLElement;

    escribir(html, '#title', 'Grand Theft Auto');
    fixture.detectChanges();
    enviar(html);
    fixture.detectChanges();

    expect(html.textContent).toContain('Ya hay un juego con ese título en este álbum.');
  });

  it('no guarda si el año no es un número entero', () => {
    let llamadas = 0;
    const fixture = montar({
      create: () => {
        llamadas += 1;
        return of(juegoDePrueba());
      },
    });
    const html = fixture.nativeElement as HTMLElement;

    escribir(html, '#title', 'Juego con año raro');
    escribir(html, '#releaseYear', '2001.5');
    fixture.detectChanges();
    enviar(html);
    fixture.detectChanges();

    expect(llamadas).toBe(0);
    expect(html.textContent).toContain('El año debe ser un número entero válido.');
  });

  it('permite reintentar cuando falla la carga', () => {
    let llamadas = 0;
    const album = albumDePrueba();
    const fixture = montar({
      gameId: '1',
      album: () => {
        llamadas += 1;
        return llamadas === 1
          ? throwError(() => new HttpErrorResponse({ status: 500, error: {} }))
          : of(album);
      },
    });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('No se pudo cargar el juego.');
    (html.querySelector('button.btn-sm') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(llamadas).toBe(2);
    expect((html.querySelector('#title') as HTMLInputElement).value).toBe('Grand Theft Auto III');
  });
});
