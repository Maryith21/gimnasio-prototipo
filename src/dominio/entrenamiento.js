// Rutinas, ejercicios y avances. Cada objeto valida sus propios datos al crearse.
const { ErrorValidacion } = require('./errores');
const { Fecha } = require('./Fecha');

class Ejercicio {
  constructor({ ejercicio, series, repeticiones, observaciones } = {}) {
    if (!ejercicio || !String(ejercicio).trim()) throw new ErrorValidacion('Todos los ejercicios necesitan nombre.');
    if (!(Number(series) > 0)) throw new ErrorValidacion('Las series deben ser un número mayor a cero.');
    if (!repeticiones || !String(repeticiones).trim()) throw new ErrorValidacion('Indica las repeticiones de cada ejercicio.');
    this.ejercicio = String(ejercicio).trim();
    this.series = Number(series);
    this.repeticiones = String(repeticiones).trim();
    this.observaciones = observaciones || '';
  }
}

class Rutina {
  constructor({ nombre, observaciones, ejercicios }) {
    if (!Array.isArray(ejercicios) || ejercicios.length === 0) throw new ErrorValidacion('Agrega al menos un ejercicio.');
    this.nombre = String(nombre).trim();
    this.observaciones = observaciones || '';
    this.ejercicios = ejercicios.map((datos) => new Ejercicio(datos));
  }
}

class Avance {
  constructor({ fecha, peso, cintura, pecho, ejercicio, carga_kg: carga } = {}) {
    this.fecha = fecha || Fecha.hoy();
    if (!Fecha.esValida(this.fecha)) throw new ErrorValidacion('Fecha no válida.');
    if (this.fecha > Fecha.hoy()) throw new ErrorValidacion('La fecha del avance no puede ser futura.');

    const medidas = {
      peso: Avance.numero(peso),
      cintura: Avance.numero(cintura),
      pecho: Avance.numero(pecho),
      carga: Avance.numero(carga)
    };
    for (const [nombre, valor] of Object.entries(medidas)) {
      if (valor !== null && (isNaN(valor) || valor <= 0)) {
        throw new ErrorValidacion(`El valor de ${nombre} debe ser un número mayor a cero.`);
      }
    }
    if (Object.values(medidas).every((valor) => valor === null)) {
      throw new ErrorValidacion('Registra al menos una medida (peso, medidas o carga).');
    }
    if (medidas.carga !== null && !ejercicio) throw new ErrorValidacion('Indica el ejercicio al que corresponde la carga.');

    this.peso = medidas.peso;
    this.cintura = medidas.cintura;
    this.pecho = medidas.pecho;
    this.carga_kg = medidas.carga;
    this.ejercicio = medidas.carga !== null ? String(ejercicio).trim() : null;
  }

  /** Convierte un campo opcional del formulario: vacío significa "sin dato". */
  static numero(valor) {
    return valor === undefined || valor === null || valor === '' ? null : Number(valor);
  }
}

module.exports = { Ejercicio, Rutina, Avance };
