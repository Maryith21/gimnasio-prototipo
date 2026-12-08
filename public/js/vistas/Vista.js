/** Clase base de las pantallas: cada una implementa mostrar(). */
export class Vista {
  constructor(app) {
    this.app = app;
    this.api = app.api;
    this.contenedor = app.contenedor;
  }

  /** Busca un elemento dentro de la página. */
  $(selector, raiz = document) {
    return raiz.querySelector(selector);
  }

  async mostrar() {
    throw new Error('Cada vista debe implementar mostrar().');
  }
}
