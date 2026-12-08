import { Vista } from './Vista.js';
import { Formato } from '../Formato.js';

export class VistaLogin extends Vista {
  async mostrar() {
    this.contenedor.innerHTML = `
      <div class="tarjeta login">
        <h1>Iniciar sesión</h1><p class="sub">Sistema de gestión del gimnasio</p>
        <form id="f">
          <label for="email">Correo</label><input id="email" type="email" required autocomplete="username">
          <label for="pw">Contraseña</label><input id="pw" type="password" required autocomplete="current-password">
          <div class="acciones"><button>Entrar</button></div>
        </form>
        <p class="demo">Usuarios de prueba (contraseña entre paréntesis):<br>
          <code>admin@gimnasio.test</code> (Admin123*)<br>
          <code>entrenador@gimnasio.test</code> (Entrena123*)<br>
          <code>laura@gimnasio.test</code> · <code>andres@gimnasio.test</code> · <code>sofia@gimnasio.test</code> (Cliente123*)</p>
      </div>`;
    this.$('#f').onsubmit = this.app.intentar(async (e) => {
      e.preventDefault();
      this.app.sesion.guardar(await this.api.pedir('POST', '/login', { email: this.$('#email').value, password: this.$('#pw').value }));
      this.app.iniciar();
    });
  }
}
