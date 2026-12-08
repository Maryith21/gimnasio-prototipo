import { Vista } from './Vista.js';
import { Formato } from '../Formato.js';

export class VistaUsuarios extends Vista {
  async mostrar() {
    const lista = await this.api.pedir('GET', '/usuarios');
    this.contenedor.innerHTML = `
      <h1>Usuarios</h1><p class="sub">Registro de clientes, entrenadores y administradores.</p>
      <div class="rejilla">
        <div class="tarjeta"><h2>Nuevo usuario</h2><form id="f">
          <label for="n">Nombre completo</label><input id="n" required>
          <div class="fila"><div><label for="d">Documento</label><input id="d" required inputmode="numeric"></div>
          <div><label for="r">Rol</label><select id="r"><option value="cliente">Cliente</option><option value="entrenador">Entrenador</option><option value="administrador">Administrador</option></select></div></div>
          <label for="e">Correo</label><input id="e" type="email" required>
          <label for="p">Contraseña (mínimo 6 caracteres)</label><input id="p" type="password" required minlength="6">
          <label for="o">Objetivo (clientes)</label><select id="o"><option value="">— sin definir —</option>${Object.entries(Formato.OBJETIVOS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
          <div class="acciones"><button>Crear usuario</button></div></form></div>
        <div class="tarjeta"><h2>Usuarios registrados</h2><div class="tabla-scroll"><table>
          <tr><th>Nombre</th><th>Documento</th><th>Rol</th><th>Membresía</th></tr>
          ${lista.map((u) => `<tr><td>${Formato.escapar(u.nombre)}<br><small>${Formato.escapar(u.email)}</small></td><td>${Formato.escapar(u.documento)}</td><td>${Formato.escapar(u.rol)}</td>
            <td>${u.rol === 'cliente' ? (u.membresia_activa ? Formato.chip('activa') + ' <small>hasta ' + Formato.escapar(u.membresia_activa.vencimiento) + '</small>' : '<span class="chip vencida">sin membresía activa</span>') : '—'}</td></tr>`).join('')}
        </table></div></div>
      </div>`;
    this.$('#f').onsubmit = this.app.intentar(async (e) => {
      e.preventDefault();
      await this.api.pedir('POST', '/usuarios', { nombre: this.$('#n').value, documento: this.$('#d').value, rol: this.$('#r').value, email: this.$('#e').value, password: this.$('#p').value, objetivo: this.$('#o').value || undefined });
      this.app.avisar('Usuario creado'); this.mostrar();
    });
  }
}
