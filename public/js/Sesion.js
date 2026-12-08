/** Sesión del usuario, conservada mientras la pestaña está abierta. */
export class Sesion {
  static CLAVE = 'gym';
  #datos = JSON.parse(sessionStorage.getItem(Sesion.CLAVE));

  get datos() { return this.#datos; }
  get token() { return this.#datos?.token; }
  get usuario() { return this.#datos?.usuario; }

  guardar(datos) {
    this.#datos = datos;
    sessionStorage.setItem(Sesion.CLAVE, JSON.stringify(datos));
  }

  cerrar() {
    this.#datos = null;
    sessionStorage.removeItem(Sesion.CLAVE);
  }
}
