import { Component, HostListener } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Libro } from '../libro.model';
import { LibroService } from '../servicio/libro.service';
import { MensajeService } from '../servicio/mensaje.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Autor } from '../../autores/autor.model';
import { Editorial } from '../../editoriales/editorial.model';
import { Genero } from '../../generos/genero.model';
import { AutorService } from '../../autores/servicio/autor.service';
import { EditorialService } from '../../editoriales/servicio/editorial.service';
import { GeneroService } from '../../generos/servicio/genero.service';


// Componente para crear nuevos libros
// Maneja validación, formulario y envío de datos
@Component({
  selector: 'app-libro-crear',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './libro-crear.component.html',
  styleUrl: './libro-crear.component.scss'
})
export class LibroCrearComponent {
  // Modelo de datos para un nuevo libro
  libro: Libro = {
    codigoLibro: '',
    descripcion: '',
    existencias: 0,
    nombreLibro: '',
    precio: 0,
    autor: {
      codigoAutor: '',
      nombreAutor: '',
      nacionalidad: ''
    },
    editorial: {
      codigoEditorial: '',
      contacto: '',
      nombreEditorial: '',
      telefono: '',
    },
    genero: {
      idGenero: -1,
      descripcion: '',
      nombreGenero: ''
    }
  };

  mensaje: string = '';          // Mensajes de feedback al usuario
  cargando: boolean = false;     // Estado de carga para operaciones asíncronas
  formCambiosSinGuardar: boolean = false; // Control de cambios no guardados

  // Listas para los selects
  autores: Autor[] = [];
  editoriales: Editorial[] = [];
  generos: Genero[] = [];

  // Estados de validación para cada campo del formulario
  codigoValido: boolean | null = null;
  nombreValido: boolean | null = null;
  existenciasValido: boolean | null = null;
  precioValido: boolean | null = null;
  descripcionValido: boolean | null = null;
  autorValido: boolean | null = null;
  editorialValido: boolean | null = null;
  generoValido: boolean | null = null;

  // Patrones de validación con expresiones regulares
  codigoPattern = /^LIB\d{3}$/;                    // Formato: LIB + 3 dígitos
  nombrePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s.,!?()\-]+$/; // Letras, números y caracteres básicos
  descripcionPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s.,!?()\-]+$/; // Letras, números y caracteres básicos

  constructor(
    private libroService: LibroService,         // Servicio para operaciones CRUD de libros
    private autorService: AutorService,         // Servicio para obtener autores
    private editorialService: EditorialService, // Servicio para obtener editoriales
    private generoService: GeneroService,       // Servicio para obtener géneros
    private router: Router,                     // Navegación entre rutas
    private mensajeService: MensajeService      // Servicio para mensajes globales
  ) { }

  ngOnInit(): void {
    this.cargarDatosSelects();
  }

  // Carga los datos para los selects de autor, editorial y género
  cargarDatosSelects(): void {
    this.cargando = true;

    // Cargar autores
    this.autorService.obtenerAutores().subscribe({
      next: (autores) => {
        this.autores = autores;
      },
      error: (error) => {
        this.mensaje = 'Error al cargar los autores';
        console.error('Error al cargar autores:', error);
      }
    });

    // Cargar editoriales
    this.editorialService.obtenerEditoriales().subscribe({
      next: (editoriales) => {
        this.editoriales = editoriales;
      },
      error: (error) => {
        this.mensaje = 'Error al cargar las editoriales';
        console.error('Error al cargar editoriales:', error);
      }
    });

    // Cargar géneros
    this.generoService.obtenerGeneros().subscribe({
      next: (generos) => {
        this.generos = generos;
        this.cargando = false;
      },
      error: (error) => {
        this.mensaje = 'Error al cargar los géneros';
        console.error('Error al cargar géneros:', error);
        this.cargando = false;
      }
    });
  }

  // Valida el formato del código del libro
  // Debe comenzar con LIB seguido de 3 números
  validarCodigo(): void {
    this.codigoValido = this.codigoPattern.test(this.libro.codigoLibro);

    if (!this.codigoValido && this.libro.codigoLibro) {
      this.mensaje = 'El código debe comenzar con LIB seguido de 3 números (ej: LIB123)';
    } else if (this.codigoValido) {
      this.mensaje = ''; // Limpiar mensaje si es válido
    }
  }

  // Valida el nombre del libro
  // Debe tener entre 5-100 caracteres
  validarNombre(): void {
    const longitudValida = this.libro.nombreLibro.length >= 5 &&
      this.libro.nombreLibro.length <= 100;
    const formatoValido = this.nombrePattern.test(this.libro.nombreLibro);
    this.nombreValido = longitudValida && formatoValido;

    if (!this.nombreValido && this.libro.nombreLibro) {
      if (!formatoValido) {
        this.mensaje = 'El nombre contiene caracteres no válidos';
      } else if (this.libro.nombreLibro.length < 5) {
        this.mensaje = 'El nombre debe tener al menos 5 caracteres';
      } else if (this.libro.nombreLibro.length > 100) {
        this.mensaje = 'El nombre no puede exceder 100 caracteres';
      }
    } else if (this.nombreValido) {
      this.mensaje = '';
    }
  }

  // Valida las existencias
  // Debe ser un número entero no negativo
  validarExistencias(): void {
    this.existenciasValido = Number.isInteger(this.libro.existencias) && this.libro.existencias >= 0;

    if (!this.existenciasValido && this.libro.existencias !== undefined) {
      this.mensaje = 'Las existencias deben ser un número entero no negativo';
    } else if (this.existenciasValido) {
      this.mensaje = '';
    }
  }

  // Valida el precio
  // Debe ser un número positivo con máximo 2 decimales
  validarPrecio(): void {
    this.precioValido = this.libro.precio > 0 &&
      this.libro.precio <= 10000 && // Precio máximo de 10,000
      /^\d+(\.\d{1,2})?$/.test(this.libro.precio.toString());

    if (!this.precioValido && this.libro.precio !== undefined) {
      this.mensaje = 'El precio debe ser un número positivo con máximo 2 decimales (máx: 10,000)';
    } else if (this.precioValido) {
      this.mensaje = '';
    }
  }

  // Valida la descripción
  // Debe tener entre 10-500 caracteres
  validarDescripcion(): void {
    const longitudValida = this.libro.descripcion.length >= 10 &&
      this.libro.descripcion.length <= 500;
    const formatoValido = this.descripcionPattern.test(this.libro.descripcion);
    this.descripcionValido = longitudValida && formatoValido;

    if (!this.descripcionValido && this.libro.descripcion) {
      if (!formatoValido) {
        this.mensaje = 'La descripción contiene caracteres no válidos';
      } else if (this.libro.descripcion.length < 10) {
        this.mensaje = 'La descripción debe tener al menos 10 caracteres';
      } else if (this.libro.descripcion.length > 500) {
        this.mensaje = 'La descripción no puede exceder 500 caracteres';
      }
    } else if (this.descripcionValido) {
      this.mensaje = '';
    }
  }

  // Valida que se haya seleccionado un autor
  validarAutor(): void {
    this.autorValido = this.libro.autor.codigoAutor !== '';

    if (!this.autorValido) {
      this.mensaje = 'Debe seleccionar un autor';
    } else {
      this.mensaje = '';
    }
  }

  // Valida que se haya seleccionado una editorial
  validarEditorial(): void {
    this.editorialValido = this.libro.editorial.codigoEditorial !== '';

    if (!this.editorialValido) {
      this.mensaje = 'Debe seleccionar una editorial';
    } else {
      this.mensaje = '';
    }
  }

  // Valida que se haya seleccionado un género
  validarGenero(): void {
    this.generoValido = this.libro.genero.idGenero !== -1;

    if (!this.generoValido) {
      this.mensaje = 'Debe seleccionar un género';
    } else {
      this.mensaje = '';
    }
  }

  // Restringe la entrada a solo números para existencias y precio
  soloNumeros(event: KeyboardEvent): boolean {
    const charCode = event.keyCode;
    // Permitir teclas de control (backspace, delete, tab, etc.)
    if (event.ctrlKey || event.altKey || charCode === 8 || charCode === 9 || charCode === 46) {
      return true;
    }
    // Solo permitir números (0-9)
    return charCode >= 48 && charCode <= 57;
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

  // Procesa el envío del formulario para crear un nuevo libro
  // Realiza validaciones finales y llama al servicio
  guardarLibro(): void {
    if (this.cargando) return; // Evitar múltiples envíos

    // Validaciones finales antes de enviar
    this.validarCodigo();
    this.validarNombre();
    this.validarExistencias();
    this.validarPrecio();
    this.validarDescripcion();
    this.validarAutor();
    this.validarEditorial();
    this.validarGenero();

    // Detener si hay campos inválidos
    if (!this.codigoValido || !this.nombreValido || !this.existenciasValido ||
      !this.precioValido || !this.descripcionValido || !this.autorValido ||
      !this.editorialValido || !this.generoValido) {
      return;
    }

    this.cargando = true;
    this.mensaje = '';

    // Llamada al servicio para crear el libro
    this.libroService.crearLibro(this.libro).subscribe({
      next: (response) => {
        // Éxito: mostrar mensaje y navegar al listado
        this.mensajeService.setMensaje('Libro guardado correctamente.');
        this.formCambiosSinGuardar = false;
        this.router.navigate(['/libro/listar']);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;

        // Manejo específico de error de duplicado
        if (error.status === 409) {
          this.mensaje = error.error.message || 'El código de libro ya existe';
        } else {
          this.mensaje = 'Error al guardar el libro. Por favor, inténtelo nuevamente.';
        }
      },
      complete: () => {
        this.cargando = false; // Finalizar estado de carga
      }
    });
  }
}