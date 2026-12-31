import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { Observable, Subject, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AlbumFormComponent } from './album-form.component';
import { AlbumService } from '../album.service';
import type { Album, AlbumWrite } from '../../../models';

interface OpcionesMontaje {
  id?: string;
  getById?: () => Observable<Album>;
  create?: (data: AlbumWrite) => Observable<Album>;
  update?: (id: number, data: AlbumWrite) => Observable<Album>;
  remove?: (id: number) => Observable<void>;
}

function albumDePrueba(cambios: Partial<Album> = {}): Album {
  return {
    id: 7,
    name: 'Grand Theft Auto',
    total_games: 14,
    owned_games: 7,
    total_spent: '103.95',
    preview_games: [],
    created_at: '2026-12-31T00:00:00Z',
    updated_at: '2026-12-31T00:00:00Z',
    ...cambios,
  };
}

describe('AlbumFormComponent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function montar(opciones: OpcionesMontaje = {}): ComponentFixture<AlbumFormComponent> {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [AlbumFormComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap(opciones.id ? { id: opciones.id } : {}) },
          },
        },
        {
          provide: AlbumService,
          useValue: {
            getById: opciones.getById ?? (() => of(albumDePrueba())),
            create: opciones.create ?? (() => of(albumDePrueba())),
            update: opciones.update ?? (() => of(albumDePrueba())),
            delete: opciones.remove ?? (() => of(undefined)),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(AlbumFormComponent);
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

  it('muestra la carga mientras se pide el álbum que se va a editar', () => {
    const album = new Subject<Album>();
    const fixture = montar({ id: '7', getById: () => album });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('Cargando álbum...');
    expect(html.querySelector('#name')).toBeNull();

    album.next(albumDePrueba());
    album.complete();
    fixture.detectChanges();

    expect((html.querySelector('#name') as HTMLInputElement).value).toBe('Grand Theft Auto');
  });

  it('no guarda si el nombre está vacío', () => {
    let llamadas = 0;
    const fixture = montar({
      create: () => {
        llamadas += 1;
        return of(albumDePrueba());
      },
    });
    const html = fixture.nativeElement as HTMLElement;

    enviar(html);
    fixture.detectChanges();

    expect(llamadas).toBe(0);
    expect(html.textContent).toContain('El nombre es obligatorio.');
  });

  it('crea un álbum y navega a su detalle', () => {
    let recibido: AlbumWrite | undefined;
    const fixture = montar({
      create: (data) => {
        recibido = data;
        return of(albumDePrueba({ id: 9, name: data.name }));
      },
    });
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const html = fixture.nativeElement as HTMLElement;

    escribir(html, '#name', 'The Legend of Zelda');
    fixture.detectChanges();
    enviar(html);
    fixture.detectChanges();

    expect(recibido).toEqual({ name: 'The Legend of Zelda' });
    expect(navigateSpy).toHaveBeenCalledWith(['/albums', 9]);
  });

  it('carga el álbum y guarda los cambios en edición', () => {
    let actualizado: { id: number; data: AlbumWrite } | undefined;
    const fixture = montar({
      id: '7',
      update: (id, data) => {
        actualizado = { id, data };
        return of(albumDePrueba({ name: data.name }));
      },
    });
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const html = fixture.nativeElement as HTMLElement;

    expect((html.querySelector('#name') as HTMLInputElement).value).toBe('Grand Theft Auto');

    escribir(html, '#name', 'Grand Theft Auto: Saga');
    fixture.detectChanges();
    enviar(html);
    fixture.detectChanges();

    expect(actualizado).toEqual({ id: 7, data: { name: 'Grand Theft Auto: Saga' } });
    expect(navigateSpy).toHaveBeenCalledWith(['/albums', 7]);
  });

  it('muestra el mensaje del backend si el nombre ya existe', () => {
    const fixture = montar({
      create: () =>
        throwError(
          () =>
            new HttpErrorResponse({
              status: 400,
              error: { name: ['Ya existe un álbum con ese nombre.'] },
            }),
        ),
    });
    const html = fixture.nativeElement as HTMLElement;

    escribir(html, '#name', 'Grand Theft Auto');
    fixture.detectChanges();
    enviar(html);
    fixture.detectChanges();

    expect(html.textContent).toContain('Ya existe un álbum con ese nombre.');
  });

  it('permite reintentar cuando falla la carga del álbum', () => {
    let llamadas = 0;
    const fixture = montar({
      id: '7',
      getById: () => {
        llamadas += 1;
        return llamadas === 1
          ? throwError(() => new HttpErrorResponse({ status: 500, error: {} }))
          : of(albumDePrueba());
      },
    });
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('No se pudo cargar el álbum.');
    (html.querySelector('button.btn-sm') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(llamadas).toBe(2);
    expect((html.querySelector('#name') as HTMLInputElement).value).toBe('Grand Theft Auto');
  });

  it('pide confirmación para eliminar y no borra si se cancela', () => {
    let llamadas = 0;
    const fixture = montar({
      id: '7',
      remove: () => {
        llamadas += 1;
        return of(undefined);
      },
    });
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const html = fixture.nativeElement as HTMLElement;

    (html.querySelector('.delete-zone button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(llamadas).toBe(0);
  });

  it('elimina el álbum después de confirmar y vuelve a la lista', () => {
    let borrado: number | undefined;
    const fixture = montar({
      id: '7',
      remove: (id) => {
        borrado = id;
        return of(undefined);
      },
    });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const html = fixture.nativeElement as HTMLElement;

    (html.querySelector('.delete-zone button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(borrado).toBe(7);
    expect(navigateSpy).toHaveBeenCalledWith(['/albums']);
  });
});
