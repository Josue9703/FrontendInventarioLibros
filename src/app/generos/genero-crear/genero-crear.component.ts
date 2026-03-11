import { Component, HostListener } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Genero } from '../genero.model';
import { GeneroService } from '../servicio/genero.service';
import { MensajeService } from '../servicio/mensaje.service';
import { HttpErrorResponse } from '@angular/common/http';

// Componente para crear nuevos géneros literarios
// Maneja validación, formulario y envío de datos
@Component({
  selector: 'app-genero-crear',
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
  templateUrl: './genero-crear.component.html',
  styleUrls: ['./genero-crear.component.scss']
})
export class GeneroCrearComponent {
  // Modelo de datos para el nuevo género
  genero: Genero = {
    idGenero: 0,
    nombreGenero: '',
    descripcion: ''
  };

  mensaje: string = '';          // Mensajes de feedback al usuario
  cargando: boolean = false;     // Estado de carga para operaciones asíncronas
  formCambiosSinGuardar: boolean = false; // Control de cambios no guardados

  // Estados de validación para cada campo del formulario
  nombreValido: boolean | null = null;
  descripcionValida: boolean | null = null;

  // Patrones de validación con expresiones regulares
  nombrePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;     // Solo letras, espacios y acentos
  descripcionPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s.,;:!?()-]+$/; // Letras, números y signos de puntuación

  constructor(
    private generoService: GeneroService,     // Servicio para operaciones CRUD de géneros
    private router: Router,                   // Navegación entre rutas
    private mensajeService: MensajeService    // Servicio para mensajes globales
  ) { }

  // Valida el nombre del género
  // Debe contener solo letras y tener entre 3-50 caracteres
  validarNombre(): void {
    const soloLetras = this.nombrePattern.test(this.genero.nombreGenero);
    const longitudValida = this.genero.nombreGenero.length >= 3 &&
      this.genero.nombreGenero.length <= 50;
    this.nombreValido = soloLetras && longitudValida;

    if (!this.nombreValido && this.genero.nombreGenero) {
      if (!soloLetras) {
        this.mensaje = 'El nombre solo puede contener letras y espacios';
      } else if (this.genero.nombreGenero.length < 3) {
        this.mensaje = 'El nombre debe tener al menos 3 caracteres';
      } else if (this.genero.nombreGenero.length > 50) {
        this.mensaje = 'El nombre no puede exceder 50 caracteres';
      }
    } else if (this.nombreValido) {
      this.mensaje = '';
    }
  }

  // Valida la descripción del género
  // Debe tener entre 10-200 caracteres
  validarDescripcion(): void {
    const longitudValida = this.genero.descripcion.length >= 10 &&
      this.genero.descripcion.length <= 200;
    const caracteresValidos = this.descripcionPattern.test(this.genero.descripcion);
    
    this.descripcionValida = longitudValida && caracteresValidos;

    if (!this.descripcionValida && this.genero.descripcion) {
      if (!caracteresValidos) {
        this.mensaje = 'La descripción contiene caracteres no permitidos';
      } else if (this.genero.descripcion.length < 10) {
        this.mensaje = 'La descripción debe tener al menos 10 caracteres';
      } else if (this.genero.descripcion.length > 200) {
        this.mensaje = 'La descripción no puede exceder 200 caracteres';
      }
    } else if (this.descripcionValida) {
      this.mensaje = '';
    }
  }

  // Restringe la entrada a solo letras, espacios y caracteres especiales en español
  // Permite teclas de control como backspace, delete, tab, etc.
  soloLetras(event: KeyboardEvent): boolean {
    const charCode = event.keyCode;
    // Permitir teclas de control (backspace, delete, tab, etc.)
    if (event.ctrlKey || event.altKey || charCode === 8 || charCode === 9 || charCode === 46) {
      return true;
    }
    // Solo permitir letras (incluyendo ñ, Ñ, acentos) y espacios
    return /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]$/.test(event.key);
  }

  // Marca que hay cambios sin guardar en el formulario
  // Se ejecuta en cada evento de input
  onInputChange() {
    this.formCambiosSinGuardar = true;
  }

  // Event listener para prevenir cierre accidental del navegador
  // con cambios sin guardar
  @HostListener('window:beforeunload', ['$event'])
  unloadNotification($event: any) {
    if (this.formCambiosSinGuardar) {
      $event.returnValue = 'Tienes cambios sin guardar. ¿Estás seguro de querer salir?';
    }
  }

  // Guarda de navegación para prevenir pérdida de datos
  // @returns boolean - true si puede desactivar el componente, false si hay cambios sin guardar
  canDeactivate(): boolean {
    if (this.formCambiosSinGuardar) {
      return confirm('¿Estás seguro de querer salir? Tienes cambios sin guardar.');
    }
    return true;
  }

  // Procesa el envío del formulario para crear un nuevo género
  // Realiza validaciones finales y llama al servicio
  guardarGenero(): void {
    if (this.cargando) return; // Evitar múltiples envíos

    // Validaciones finales antes de enviar
    this.validarNombre();
    this.validarDescripcion();

    // Detener si hay campos inválidos
    if (!this.nombreValido || !this.descripcionValida) {
      return;
    }

    this.cargando = true;
    this.mensaje = '';

    // Llamada al servicio para crear el género
    this.generoService.crearGenero(this.genero).subscribe({
      next: (response) => {
        // Éxito: mostrar mensaje y navegar al listado
        this.mensajeService.setMensaje('Género guardado correctamente.');
        this.formCambiosSinGuardar = false;
        this.router.navigate(['/genero/listar']);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;

        // Manejo específico de error de duplicado
        if (error.status === 409) {
          this.mensaje = error.error.message || 'El nombre de género ya existe';
        } else {
          this.mensaje = 'Error al guardar el género. Por favor, inténtelo nuevamente.';
        }
      },
      complete: () => {
        this.cargando = false; // Finalizar estado de carga
      }
    });
  }
}