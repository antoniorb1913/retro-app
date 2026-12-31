import { firstApiError } from './api-error';

describe('firstApiError', () => {
  it('devuelve el primer mensaje de un error de campo de DRF', () => {
    const error = { error: { title: ['Ya hay un juego con ese título en este álbum.'] } };

    expect(firstApiError(error, 'Error de respaldo')).toBe(
      'Ya hay un juego con ese título en este álbum.',
    );
  });

  it('devuelve el mensaje de detalle de un error general', () => {
    const error = { error: { detail: 'No encontrado.' } };

    expect(firstApiError(error, 'Error de respaldo')).toBe('No encontrado.');
  });

  it('ignora listas vacías y usa el respaldo', () => {
    const error = { error: { title: [], cover: [null] } };

    expect(firstApiError(error, 'Error de respaldo')).toBe('Error de respaldo');
  });

  it('usa el respaldo cuando no hay un cuerpo de error reconocible', () => {
    expect(firstApiError(null, 'Error de respaldo')).toBe('Error de respaldo');
    expect(firstApiError({}, 'Error de respaldo')).toBe('Error de respaldo');
    expect(firstApiError({ error: 'texto suelto' }, 'Error de respaldo')).toBe('Error de respaldo');
  });
});
