/** Convierte datos en texto y HTML seguros para mostrar. */
export class Formato {
  static OBJETIVOS = { perdida_peso: 'Pérdida de peso', ganancia_muscular: 'Ganancia muscular', resistencia: 'Resistencia' };

  static escapar(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  static pesos(valor) {
    return '$' + Number(valor || 0).toLocaleString('es-CO');
  }

  static chip(estado) {
    return `<span class="chip ${Formato.escapar(estado)}">${Formato.escapar(estado)}</span>`;
  }

  // Una rutina es "versión anterior" si otra la reemplazó al ajustarla.
  static reemplazada(lista, rutina) {
    return lista.some((x) => x.reemplaza_a === rutina.id);
  }

  static tablaRutina(r) {
    return `<table><tr><th>Ejercicio</th><th>Series</th><th>Reps</th><th>Notas</th></tr>
  ${r.ejercicios.map((e) => `<tr><td>${Formato.escapar(e.ejercicio)}</td><td>${e.series}</td><td>${Formato.escapar(e.repeticiones)}</td><td>${Formato.escapar(e.observaciones)}</td></tr>`).join('')}</table>`;
  }

  static tablaAvances(av) {
    if (!av.length) return '<p class="vacio">Sin avances registrados.</p>';
    return `<div class="tabla-scroll"><table><tr><th>Fecha</th><th>Peso (kg)</th><th>Cintura (cm)</th><th>Pecho (cm)</th><th>Carga</th></tr>
      ${av.map((a) => `<tr><td>${Formato.escapar(a.fecha)}</td><td>${a.peso ?? '—'}</td><td>${a.cintura ?? '—'}</td><td>${a.pecho ?? '—'}</td><td>${a.carga_kg ? Formato.escapar(a.ejercicio) + ' · ' + a.carga_kg + ' kg' : '—'}</td></tr>`).join('')}</table></div>`;
  }
}
