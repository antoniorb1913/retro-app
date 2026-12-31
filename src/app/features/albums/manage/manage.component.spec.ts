import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { Observable, Subject, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AlbumGameManageComponent } from './manage.component';
import { AlbumGameService } from '../album-game.service';
import { AlbumService } from '../album.service';
import type { Album, AlbumGame } from '../../../models';

interface OpcionesMontaje {
  id?: string;
  album?: () => Observable<Album>;
  games?: () => Observable<AlbumGame[]>;
  remove?: (id: number) => Observable<void>;
}

function albumDePrueba(): Album {
  return {
    id: 7,
    name: 'Grand Theft Auto',
    total_games: 2,
    owned_games: 1,
    total_spent: '39.58',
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

function juegosDePrueba(): AlbumGame[] {
  return [
    juegoDePrueba(),
    juegoDePrueba({
      id: 2,
      title: 'Grand Theft Auto IV',
      release_year: 2008,
      cover: null,
      accent_color: '',
      owned: false,
      game_id: null,
    }),
  ];
}

describe('AlbumGameManageComponent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function montar(opciones: OpcionesMontaje = {}): ComponentFixture<AlbumGameManageComponent> {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [AlbumGameManageComponent],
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
          useValue: {
            getByAlbum: opciones.games ?? (() => of(juegosDePrueba())),
            delete: opciones.remove ?? (() => of(undefined)),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(AlbumGameManageComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra la carga mientras llegan el álbum y los juegos', () => {
    const album = new Subject<Album>();
    const games = new Subject<AlbumGame[]>();
    const fixture = montar({ album: () => album, games: () => games });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('Cargando juegos...');
    expect(html.querySelector('table')).toBeNull();

    album.next(albumDePrueba());
    games.next(juegosDePrueba());
    album.complete();
    games.complete();
    fixture.detectChanges();

    expect(html.querySelectorAll('tbody tr').length).toBe(2);
  });

  it('muestra la tabla de gestión con los datos y acciones', () => {
    const fixture = montar();
    const html = fixture.nativeElement as HTMLElement;

    expect(html.querySelector('h2')?.textContent).toBe('Juegos de Grand Theft Auto');
    expect(html.textContent).toContain('Grand Theft Auto III');
    expect(html.textContent).toContain('Grand Theft Auto IV');
    expect(html.textContent).toContain('2001');
    expect(html.textContent).toContain('2008');
    expect(html.textContent).toContain('En colección');
    expect(html.textContent).toContain('Falta');
    expect(html.textContent).toContain('Sin portada');
    expect(html.querySelectorAll('tbody tr').length).toBe(2);
    expect(html.querySelectorAll('tbody img.manage-cover').length).toBe(1);
    expect(html.querySelector('a[href="/albums/7/cromos/new"]')?.textContent).toContain(
      'Nuevo juego',
    );
    expect(html.querySelector('a[href="/albums/7/cromos/1/edit"]')?.textContent).toContain(
      'Editar',
    );
  });

  it('muestra el mensaje de vacío si el álbum no tiene juegos', () => {
    const fixture = montar({ games: () => of([]) });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('Todavía no hay juegos en este álbum.');
    expect(html.querySelector('table')).toBeNull();
  });

  it('permite reintentar cuando falla la carga', () => {
    let llamadas = 0;
    const fixture = montar({
      games: () => {
        llamadas += 1;
        return llamadas === 1
          ? throwError(() => new HttpErrorResponse({ status: 500, error: {} }))
          : of(juegosDePrueba());
      },
    });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('No se pudieron cargar los juegos.');
    (html.querySelector('button.btn-sm') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(llamadas).toBe(2);
    expect(html.querySelectorAll('tbody tr').length).toBe(2);
  });

  it('no elimina el juego si se cancela la confirmación', () => {
    let llamadas = 0;
    const fixture = montar({
      remove: () => {
        llamadas += 1;
        return of(undefined);
      },
    });
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const html = fixture.nativeElement as HTMLElement;

    (html.querySelector('tbody .btn-danger') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(llamadas).toBe(0);
    expect(html.querySelectorAll('tbody tr').length).toBe(2);
  });

  it('elimina el juego tras confirmar y quita su fila', () => {
    let borrado: number | undefined;
    const fixture = montar({
      remove: (id) => {
        borrado = id;
        return of(undefined);
      },
    });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const html = fixture.nativeElement as HTMLElement;

    (html.querySelector('tbody .btn-danger') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(borrado).toBe(1);
    expect(html.querySelectorAll('tbody tr').length).toBe(1);
    expect(html.textContent).not.toContain('Grand Theft Auto III');
  });

  it('muestra el error si falla el borrado y conserva la fila', () => {
    const fixture = montar({
      remove: () =>
        throwError(
          () =>
            new HttpErrorResponse({
              status: 500,
              error: { detail: 'No se pudo borrar.' },
            }),
        ),
    });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const html = fixture.nativeElement as HTMLElement;

    (html.querySelector('tbody .btn-danger') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(html.textContent).toContain('No se pudo borrar.');
    expect(html.querySelectorAll('tbody tr').length).toBe(2);
  });
});
