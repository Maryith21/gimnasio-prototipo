// Operaciones con fechas en la zona horaria de Bogotá.
class Fecha {
  static ZONA = 'America/Bogota';

  /** @returns {string} AAAA-MM-DD */
  static hoy() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: Fecha.ZONA }).format(new Date());
  }

  /** @returns {string} AAAA-MM-DD HH:MM:SS */
  static ahora() {
    const formato = new Intl.DateTimeFormat('sv-SE', { timeZone: Fecha.ZONA, dateStyle: 'short', timeStyle: 'medium' });
    return formato.format(new Date());
  }

  static sumarDias(fechaISO, dias) {
    const [anio, mes, dia] = fechaISO.split('-').map(Number);
    return new Date(Date.UTC(anio, mes - 1, dia + dias)).toISOString().slice(0, 10);
  }

  static esValida(texto) {
    return typeof texto === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(texto) && !isNaN(Date.parse(texto));
  }
}

module.exports = { Fecha };
