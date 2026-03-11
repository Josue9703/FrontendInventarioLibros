import { Component, HostListener } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Editorial } from '../editorial.model';
import { EditorialService } from '../servicio/editorial.service';
import { MensajeService } from '../servicio/mensaje.service';
import { HttpErrorResponse } from '@angular/common/http';


// Componente para crear nuevas editoriales
// Maneja validación, formulario y envío de datos
@Component({
  selector: 'app-editorial-crear',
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
  templateUrl: './editorial-crear.component.html',
  styleUrls: ['./editorial-crear.component.scss']
})
export class EditorialCrearComponent {
  // Modelo de datos para la nueva editorial
  editorial: Editorial = {
    codigoEditorial: '',
    nombreEditorial: '',
    contacto: '',
    telefono: ''
  };

  mensaje: string = '';          // Mensajes de feedback al usuario
  cargando: boolean = false;     // Estado de carga para operaciones asíncronas
  formCambiosSinGuardar: boolean = false; // Control de cambios no guardados

  // Estados de validación para cada campo del formulario
  codigoValido: boolean | null = null;
  nombreValido: boolean | null = null;
  contactoValido: boolean | null = null;
  telefonoValido: boolean | null = null;

  // Patrones de validación con expresiones regulares
  codigoPattern = /^EDI\d{3}$/;                    // Formato: EDI + 3 dígitos
  nombrePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;     // Solo letras, espacios y acentos
  contactoPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;   // Solo letras, espacios y acentos
  telefonoPattern = /^\d{4}-\d{4}$/;               // Formato: 0000-0000

  constructor(
    private editorialService: EditorialService, // Servicio para operaciones CRUD
    private router: Router,                     // Navegación entre rutas
    private mensajeService: MensajeService      // Servicio para mensajes globales
  ) { }


  //  Valida el formato del código editorial
  //  Debe comenzar con EDI seguido de 3 números
  validarCodigo(): void {
    this.codigoValido = this.codigoPattern.test(this.editorial.codigoEditorial);

    if (!this.codigoValido && this.editorial.codigoEditorial) {
      this.mensaje = 'El código debe comenzar con EDI seguido de 3 números (ej: EDI123)';
    } else if (this.codigoValido) {
      this.mensaje = ''; // Limpiar mensaje si es válido
    }
  }


  //  Valida el nombre de la editorial
  //  Debe contener solo letras y tener entre 5-100 caracteres
  validarNombre(): void {
    const soloLetras = this.nombrePattern.test(this.editorial.nombreEditorial);
    const longitudValida = this.editorial.nombreEditorial.length >= 5 &&
      this.editorial.nombreEditorial.length <= 100;
    this.nombreValido = soloLetras && longitudValida;

    if (!this.nombreValido && this.editorial.nombreEditorial) {
      if (!soloLetras) {
        this.mensaje = 'El nombre solo puede contener letras y espacios';
      } else if (this.editorial.nombreEditorial.length < 5) {
        this.mensaje = 'El nombre debe tener al menos 5 caracteres';
      } else if (this.editorial.nombreEditorial.length > 100) {
        this.mensaje = 'El nombre no puede exceder 100 caracteres';
      }
    } else if (this.nombreValido) {
      this.mensaje = '';
    }
  }


  // Valida el nombre del contacto
  // Debe contener solo letras y tener entre 5-50 caracteres
  validarContacto(): void {
    const soloLetras = this.contactoPattern.test(this.editorial.contacto);
    const longitudValida = this.editorial.contacto.length >= 5 &&
      this.editorial.contacto.length <= 50;
    this.contactoValido = soloLetras && longitudValida;

    if (!this.contactoValido && this.editorial.contacto) {
      if (!soloLetras) {
        this.mensaje = 'El contacto solo puede contener letras y espacios';
      } else if (this.editorial.contacto.length < 5) {
        this.mensaje = 'El contacto debe tener al menos 5 caracteres';
      } else if (this.editorial.contacto.length > 50) {
        this.mensaje = 'El contacto no puede exceder 50 caracteres';
      }
    } else if (this.contactoValido) {
      this.mensaje = '';
    }
  }


  // Valida el formato del teléfono
  // Debe seguir el patrón 0000-0000
  validarTelefono(): void {
    this.telefonoValido = this.telefonoPattern.test(this.editorial.telefono);

    if (!this.telefonoValido && this.editorial.telefono) {
      this.mensaje = 'El teléfono debe tener el formato 0000-0000';
    } else if (this.telefonoValido) {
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


  // Restringe la entrada a solo números y guión para el campo teléfono
  // Permite teclas de control
  soloNumerosYGuion(event: KeyboardEvent): boolean {
    const charCode = event.keyCode;
    // Permitir teclas de control
    if (event.ctrlKey || event.altKey || charCode === 8 || charCode === 9 || charCode === 46) {
      return true;
    }
    // Permitir números (0-9) y guión (-)
    return (charCode >= 48 && charCode <= 57) || charCode === 189 || charCode === 109;
  }


  // Auto-formatea el teléfono insertando automáticamente el guión
  // después de los primeros 4 dígitos
  formatearTelefono(): void {
    if (this.editorial.telefono.length === 4 && !this.editorial.telefono.includes('-')) {
      this.editorial.telefono += '-';
    }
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


  // Procesa el envío del formulario para crear una nueva editorial
  // Realiza validaciones finales y llama al servicio
  guardarEditorial(): void {
    if (this.cargando) return; // Evitar múltiples envíos

    // Validaciones finales antes de enviar
    this.validarNombre();
    this.validarContacto();
    this.validarTelefono();

    // Detener si hay campos inválidos
    if (!this.nombreValido || !this.contactoValido || !this.telefonoValido) {
      return;
    }

    this.cargando = true;
    this.mensaje = '';

    // Llamada al servicio para crear la editorial
    this.editorialService.crearEditorial(this.editorial).subscribe({
      next: (response) => {
        // Éxito: mostrar mensaje y navegar al listado
        this.mensajeService.setMensaje('Editorial guardada correctamente.');
        this.formCambiosSinGuardar = false;
        this.router.navigate(['/editorial/listar']);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;

        // Manejo específico de error de duplicado
        if (error.status === 409) {
          this.mensaje = error.error.message || 'El código de editorial ya existe';
        } else {
          this.mensaje = 'Error al guardar la editorial. Por favor, inténtelo nuevamente.';
        }
      },
      complete: () => {
        this.cargando = false; // Finalizar estado de carga
      }
    });
  }
}