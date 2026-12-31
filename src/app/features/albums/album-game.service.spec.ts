import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { AlbumGameService } from './album-game.service';
import type { AlbumGame } from '../../models';

function juegoDePrueba(): AlbumGame {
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
  };
}

describe('AlbumGameService', () => {
  let servicio: AlbumGameService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(AlbumGameService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('pide los juegos filtrando por el álbum indicado', () => {
    let recibidos: AlbumGame[] | undefined;

    servicio.getByAlbum(7).subscribe((juegos) => {
      recibidos = juegos;
    });

    const peticion = http.expectOne(`${environment.apiUrl}/api/album-games/?album=7`);
    expect(peticion.request.method).toBe('GET');

    const juego = juegoDePrueba();
    peticion.flush([juego]);

    expect(recibidos).toEqual([juego]);
  });

  it('pide un juego concreto a /api/album-games/:id/', () => {
    servicio.getById(1).subscribe();

    const peticion = http.expectOne(`${environment.apiUrl}/api/album-games/1/`);
    expect(peticion.request.method).toBe('GET');

    peticion.flush(juegoDePrueba());
  });

  it('crea un juego con FormData y la portada elegida', () => {
    const portada = new File(['contenido'], 'portada.png', { type: 'image/png' });

    servicio
      .create({
        album: 7,
        title: 'Grand Theft Auto: Vice City',
        release_year: 2002,
        cover: portada,
      })
      .subscribe();

    const peticion = http.expectOne(`${environment.apiUrl}/api/album-games/`);
    expect(peticion.request.method).toBe('POST');

    const cuerpo = peticion.request.body as FormData;
    expect(cuerpo.get('album')).toBe('7');
    expect(cuerpo.get('title')).toBe('Grand Theft Auto: Vice City');
    expect(cuerpo.get('release_year')).toBe('2002');
    expect(cuerpo.get('cover')).toBe(portada);

    peticion.flush(juegoDePrueba());
  });

  it('envía el año vacío y ninguna portada cuando no se indican', () => {
    servicio.create({ album: 7, title: 'Juego sin año', release_year: null }).subscribe();

    const peticion = http.expectOne(`${environment.apiUrl}/api/album-games/`);
    const cuerpo = peticion.request.body as FormData;
    expect(cuerpo.get('release_year')).toBe('');
    expect(cuerpo.get('cover')).toBeNull();

    peticion.flush(juegoDePrueba());
  });

  it('actualiza un juego con PATCH y FormData', () => {
    servicio
      .update(1, {
        album: 7,
        title: 'Grand Theft Auto III',
        release_year: null,
      })
      .subscribe();

    const peticion = http.expectOne(`${environment.apiUrl}/api/album-games/1/`);
    expect(peticion.request.method).toBe('PATCH');

    const cuerpo = peticion.request.body as FormData;
    expect(cuerpo.get('title')).toBe('Grand Theft Auto III');
    expect(cuerpo.get('release_year')).toBe('');
    expect(cuerpo.get('cover')).toBeNull();

    peticion.flush(juegoDePrueba());
  });

  it('elimina un juego con DELETE', () => {
    servicio.delete(1).subscribe();

    const peticion = http.expectOne(`${environment.apiUrl}/api/album-games/1/`);
    expect(peticion.request.method).toBe('DELETE');

    peticion.flush(null);
  });
});
