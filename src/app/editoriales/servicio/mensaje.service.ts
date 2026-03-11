import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class MensajeService {
  private mensaje: string = '';

  setMensaje(mensaje: string): void {
    this.mensaje = mensaje;
  }

  getMensaje(): string {
    return this.mensaje;
  }

  clearMensaje(): void {
    this.mensaje = '';
  }
}
