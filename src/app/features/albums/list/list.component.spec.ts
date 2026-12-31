import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { Observable, Subject, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AlbumListComponent } from './list.component';
import { AlbumService } from '../album.service';
import type { Album } from '../../../models';

function albumDePrueba(cambios: Partial<Album> = {}): Album {
  return {
    id: 1,
    name: 'Grand Theft Auto',
    total_games: 14,
    owned_games: 7,
    total_spent: '103.95',
    preview_games: [
      {
        id: 1,
        title: 'Grand Theft Auto: III',
        release_year: 2001,
        cover: 'http://localhost:8000/media/albums/gta-3.webp',
        accent_color: '#ff8800',
        owned: true,
      },
      {
        id: 2,
        title: 'Grand Theft Auto: IV',
        release_year: 2008,
        cover: 'http://localhost:8000/media/albums/gta-4.webp',
        accent_color: '#aa5500',
        owned: false,
      },
    ],
    created_at: '2026-12-31T00:00:00Z',
    updated_at: '2026-12-31T00:00:00Z',
    ...cambios,
  };
}

describe('AlbumListComponent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function montar(
    obtenerAlbumes: () => Observable<Album[]>,
    eliminarAlbum: (id: number) => Observable<void> = () => of(undefined),
  ): ComponentFixture<AlbumListComponent> {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [AlbumListComponent],
      providers: [
        provideRouter([]),
        {
          provide: AlbumService,
          useValue: { getList: obtenerAlbumes, delete: eliminarAlbum },
        },
      ],
    });
    const fixture = TestBed.createComponent(AlbumListComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el skeleton mientras la petición no ha terminado', () => {
    const respuesta = new Subject<Album[]>();
    const fixture = montar(() => respuesta.asObservable());
    const html = fixture.nativeElement as HTMLElement;

    expect(html.querySelectorAll('.album-card-skeleton').length).toBe(3);

    respuesta.next([]);
    respuesta.complete();
    fixture.detectChanges();
  });

  it('muestra el mensaje de vacío cuando no hay álbumes', () => {
    const fixture = montar(() => of([]));
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('Todavía no hay álbumes.');
    expect(html.querySelectorAll('.album-card').length).toBe(0);
  });

  it('muestra los álbumes con su mosaico y su progreso', () => {
    const fixture = montar(() => of([albumDePrueba()]));
    const html = fixture.nativeElement as HTMLElement;

    expect(html.querySelector('h3')?.textContent).toBe('Grand Theft Auto');
    expect(html.querySelector('.album-card-link')?.getAttribute('href')).toBe('/albums/1');
    expect(html.querySelector('a.btn-new')?.getAttribute('href')).toBe('/albums/new');
    expect(html.querySelector('.album-card .btn-danger')?.textContent).toContain('Eliminar');
    expect(html.querySelector('a .btn-danger')).toBeNull();
    expect(html.querySelector('.album-count')?.textContent).toContain('7 / 14 juegos');
    expect(html.querySelectorAll('.album-cover img').length).toBe(2);
    expect(html.querySelectorAll('.album-cover img.is-missing').length).toBe(1);
    expect(html.querySelectorAll('.album-cover-empty').length).toBe(2);
    expect(html.querySelector('.progress-fill')?.getAttribute('style')).toContain('50%');
    expect(html.textContent).toContain('50% completado');
    expect(html.textContent).toContain('7 por conseguir');
  });

  it('muestra el error y permite reintentar', () => {
    let llamadas = 0;
    const fixture = montar(() => {
      llamadas += 1;
      return llamadas === 1 ? throwError(() => new Error('fallo')) : of([]);
    });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('No se pudieron cargar los álbumes.');

    (html.querySelector('.btn-retry') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(llamadas).toBe(2);
    expect(html.textContent).toContain('Todavía no hay álbumes.');
  });

  it('no elimina el álbum si se cancela la confirmación', () => {
    let llamadas = 0;
    const fixture = montar(
      () => of([albumDePrueba()]),
      () => {
        llamadas += 1;
        return of(undefined);
      },
    );
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const html = fixture.nativeElement as HTMLElement;

    (html.querySelector('.album-card .btn-danger') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(confirmar).toHaveBeenCalledWith(expect.stringContaining('Grand Theft Auto'));
    expect(llamadas).toBe(0);
    expect(html.querySelectorAll('.album-card').length).toBe(1);
  });

  it('elimina el álbum tras confirmar y lo quita del listado', () => {
    let borrado: number | undefined;
    const respuesta = new Subject<void>();
    const fixture = montar(
      () =>
        of([
          albumDePrueba(),
          albumDePrueba({ id: 2, name: 'The Legend of Zelda', owned_games: 0 }),
        ]),
      (id) => {
        borrado = id;
        return respuesta.asObservable();
      },
    );
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const html = fixture.nativeElement as HTMLElement;
    const boton = html.querySelector('.album-card .btn-danger') as HTMLButtonElement;

    boton.click();
    fixture.detectChanges();

    expect(borrado).toBe(1);
    expect(boton.disabled).toBe(true);
    expect(boton.textContent).toContain('Eliminando...');

    respuesta.next();
    respuesta.complete();
    fixture.detectChanges();

    expect(html.querySelectorAll('.album-card').length).toBe(1);
    expect(html.textContent).not.toContain('Grand Theft Auto');
    expect(html.textContent).toContain('The Legend of Zelda');
  });

  it('muestra el error si falla el borrado y conserva el álbum', () => {
    const fixture = montar(
      () => of([albumDePrueba()]),
      () =>
        throwError(
          () =>
            new HttpErrorResponse({
              status: 500,
              error: { detail: 'No se pudo borrar.' },
            }),
        ),
    );
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const html = fixture.nativeElement as HTMLElement;

    (html.querySelector('.album-card .btn-danger') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(html.textContent).toContain('No se pudo borrar.');
    expect(html.querySelectorAll('.album-card').length).toBe(1);
    expect((html.querySelector('.album-card .btn-danger') as HTMLButtonElement).disabled).toBe(
      false,
    );
  });
});
