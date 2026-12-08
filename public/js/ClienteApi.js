/** Comunicación con la API REST. */
export class ClienteApi {
  constructor(sesion, alExpirar) {
    this.sesion = sesion;
    this.alExpirar = alExpirar;
  }

  async pedir(metodo, ruta, cuerpo) {
    const token = this.sesion.token;
    const respuesta = await fetch('/api' + ruta, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    const datos = await respuesta.json().catch(() => ({}));
    if (respuesta.status === 401 && token) {
      this.alExpirar();
      throw new Error('Tu sesión terminó. Inicia sesión de nuevo.');
    }
    // Un ingreso denegado responde 403 sin "error": es un resultado, no una falla.
    if (!respuesta.ok && datos.error) throw new Error(datos.error);
    return datos;
  }
}
