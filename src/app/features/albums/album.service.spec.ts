import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { AlbumService } from './album.service';
import type { Album } from '../../models';

function albumDePrueba(): Album {
  return {
    id: 1,
    name: 'Grand Theft Auto',
    total_games: 14,
    owned_games: 7,
    total_spent: '103.95',
    preview_games: [],
    created_at: '2026-12-31T00:00:00Z',
    updated_at: '2026-12-31T00:00:00Z',
  };
}

describe('AlbumService', () => {
  let servicio: AlbumService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(AlbumService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('pide los álbumes a /api/albums/', () => {
    let recibidos: Album[] | undefined;

    servicio.getList().subscribe((albumes) => {
      recibidos = albumes;
    });

    const peticion = http.expectOne(`${environment.apiUrl}/api/albums/`);
    expect(peticion.request.method).toBe('GET');

    const album = albumDePrueba();
    peticion.flush([album]);

    expect(recibidos).toEqual([album]);
  });

  it('pide un álbum concreto a /api/albums/:id/', () => {
    let recibido: Album | undefined;

    servicio.getById(7).subscribe((album) => {
      recibido = album;
    });

    const peticion = http.expectOne(`${environment.apiUrl}/api/albums/7/`);
    expect(peticion.request.method).toBe('GET');

    const album = albumDePrueba();
    peticion.flush(album);

    expect(recibido).toEqual(album);
  });

  it('crea un álbum con POST', () => {
    let recibido: Album | undefined;

    servicio.create({ name: 'Metal Gear' }).subscribe((album) => {
      recibido = album;
    });

    const peticion = http.expectOne(`${environment.apiUrl}/api/albums/`);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual({ name: 'Metal Gear' });

    const album = albumDePrueba();
    peticion.flush(album);

    expect(recibido).toEqual(album);
  });

  it('actualiza un álbum con PUT', () => {
    servicio.update(7, { name: 'Metal Gear Solid' }).subscribe();

    const peticion = http.expectOne(`${environment.apiUrl}/api/albums/7/`);
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).toEqual({ name: 'Metal Gear Solid' });

    peticion.flush(albumDePrueba());
  });

  it('elimina un álbum con DELETE', () => {
    servicio.delete(7).subscribe();

    const peticion = http.expectOne(`${environment.apiUrl}/api/albums/7/`);
    expect(peticion.request.method).toBe('DELETE');

    peticion.flush(null);
  });
});
