import { Component, HostListener } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Autor } from '../autor.model';
import { AutorService } from '../servicio/autor.service';
import { MensajeService } from '../servicio/mensaje.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-autor-crear',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './autor-crear.component.html',
  styleUrls: ['./autor-crear.component.scss']
})
export class AutorCrearComponent {
  autor: Autor = {
    codigoAutor: '',
    nombreAutor: '',
    nacionalidad: ''
  };

  mensaje: string = '';
  cargando: boolean = false;
  formCambiosSinGuardar: boolean = false;

  // Estados de validación
  codigoValido: boolean | null = null;
  nombreValido: boolean | null = null;
  nacionalidadValida: boolean | null = null;

  // Expresiones regulares
  codigoPattern = /^AUT\d{3}$/;
  nombrePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
  nacionalidadPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

  constructor(
    private autorService: AutorService,
    private router: Router,
    private mensajeService: MensajeService
  ) { }

  // Validación de código
  validarCodigo(): void {
    this.codigoValido = this.codigoPattern.test(this.autor.codigoAutor);
    if (!this.codigoValido && this.autor.codigoAutor) {
      this.mensaje = 'El código debe comenzar con AUT seguido de 3 números (ej: AUT123)';
    } else if (this.codigoValido) {
      this.mensaje = '';
    }
  }

  // Validación de nombre
  validarNombre(): void {
    const soloLetras = this.nombrePattern.test(this.autor.nombreAutor);
    const longitudValida = this.autor.nombreAutor.length >= 5 && this.autor.nombreAutor.length <= 100;
    this.nombreValido = soloLetras && longitudValida;
    
    if (!this.nombreValido && this.autor.nombreAutor) {
      if (!soloLetras) {
        this.mensaje = 'El nombre solo puede contener letras y espacios';
      } else if (this.autor.nombreAutor.length < 5) {
        this.mensaje = 'El nombre debe tener al menos 5 caracteres';
      } else if (this.autor.nombreAutor.length > 100) {
        this.mensaje = 'El nombre no puede exceder 100 caracteres';
      }
    } else if (this.nombreValido) {
      this.mensaje = '';
    }
  }

  // Validación de nacionalidad
  validarNacionalidad(): void {
    const soloLetras = this.nacionalidadPattern.test(this.autor.nacionalidad);
    const longitudValida = this.autor.nacionalidad.length >= 5 && this.autor.nacionalidad.length <= 50;
    this.nacionalidadValida = soloLetras && longitudValida;
    
    if (!this.nacionalidadValida && this.autor.nacionalidad) {
      if (!soloLetras) {
        this.mensaje = 'La nacionalidad solo puede contener letras y espacios';
      } else if (this.autor.nacionalidad.length < 5) {
        this.mensaje = 'La nacionalidad debe tener al menos 5 caracteres';
      } else if (this.autor.nacionalidad.length > 50) {
        this.mensaje = 'La nacionalidad no puede exceder 50 caracteres';
      }
    } else if (this.nacionalidadValida) {
      this.mensaje = '';
    }
  }

  // Solo permite letras
  soloLetras(event: KeyboardEvent): boolean {
    const charCode = event.keyCode;
    // Permitir teclas de control (backspace, delete, tab, etc.)
    if (event.ctrlKey || event.altKey || charCode === 8 || charCode === 9 || charCode === 46) {
      return true;
    }
    // Solo permitir letras (incluyendo ñ, Ñ, acentos) y espacios
    return /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]$/.test(event.key);
  }

  // Detectar cambios
  onInputChange() {
    this.formCambiosSinGuardar = true;
  }

  // Confirmación al salir
  @HostListener('window:beforeunload', ['$event'])
  unloadNotification($event: any) {
    if (this.formCambiosSinGuardar) {
      $event.returnValue = 'Tienes cambios sin guardar. ¿Estás seguro de querer salir?';
    }
  }

  canDeactivate(): boolean {
    if (this.formCambiosSinGuardar) {
      return confirm('¿Estás seguro de querer salir? Tienes cambios sin guardar.');
    }
    return true;
  }

  // Guardar autor
  guardarAutor(): void {
    if (this.cargando) return;
    
    // Validaciones finales
    this.validarCodigo();
    this.validarNombre();
    this.validarNacionalidad();

    if (!this.codigoValido || !this.nombreValido || !this.nacionalidadValida) {
      return;
    }

    this.cargando = true;
    this.mensaje = '';

    this.autorService.crearAutor(this.autor).subscribe({
      next: (response) => {
        this.mensajeService.setMensaje('Autor guardado correctamente.');
        this.formCambiosSinGuardar = false;
        this.router.navigate(['/autor/listar']);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;
        if (error.status === 409) {
          this.mensaje = error.error.message || 'El código de autor ya existe';
        } else {
          this.mensaje = 'Error al guardar el autor. Por favor, inténtelo nuevamente.';
        }
      },
      complete: () => {
        this.cargando = false;
      }
    });
  }
}