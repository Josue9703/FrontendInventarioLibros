import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { LibroService } from '../servicio/libro.service';
import { Libro } from '../libro.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MensajeService } from '../servicio/mensaje.service';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Autor } from '../../autores/autor.model';
import { Editorial } from '../../editoriales/editorial.model';
import { Genero } from '../../generos/genero.model';
import { AutorService } from '../../autores/servicio/autor.service';
import { EditorialService } from '../../editoriales/servicio/editorial.service';
import { GeneroService } from '../../generos/servicio/genero.service';


// Componente para editar libros existentes
// Permite modificar los datos de un libro excepto su código
@Component({
  selector: 'app-libro-editar',
  templateUrl: './libro-editar.component.html',
  styleUrls: ['./libro-editar.component.scss'],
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
  ]
})
export class LibroEditarComponent implements OnInit {
  // Modelo de datos del libro que se está editando
  libro: Libro = {
    codigoLibro: '',  // Código único (no editable)
    nombreLibro: '',
    existencias: 0,
    precio: 0,
    descripcion: '',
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

  // Listas para los selects
  autores: Autor[] = [];
  editoriales: Editorial[] = [];
  generos: Genero[] = [];

  // Estados de validación para los campos editables
  nombreValido: boolean | null = null;
  existenciasValido: boolean | null = null;
  precioValido: boolean | null = null;
  descripcionValido: boolean | null = null;
  autorValido: boolean | null = null;
  editorialValido: boolean | null = null;
  generoValido: boolean | null = null;

  // Patrones de validación con expresiones regulares
  nombrePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s.,!?()\-]{5,100}$/;    // 5-100 caracteres
  descripcionPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s.,!?()\-]{10,500}$/; // 10-500 caracteres

  constructor(
    private route: ActivatedRoute,           // Para obtener parámetros de la ruta
    private libroService: LibroService,      // Servicio para operaciones CRUD de libros
    private autorService: AutorService,      // Servicio para obtener autores
    private editorialService: EditorialService, // Servicio para obtener editoriales
    private generoService: GeneroService,    // Servicio para obtener géneros
    private router: Router,                  // Navegación entre rutas
    private mensajeService: MensajeService   // Servicio para mensajes globales
  ) { }

  // Inicializa el componente cargando los datos del libro a editar
  // Obtiene el código del libro desde los parámetros de la ruta
  ngOnInit(): void {
    const codigo = this.route.snapshot.paramMap.get('codigo');
    if (codigo) {
      this.cargando = true;
      this.cargarDatosSelects();
      this.libroService.obtenerLibroPorCodigo(codigo).subscribe({
        next: (data) => {
          this.libro = data;
          this.cargando = false;
          // Validar campos automáticamente al cargar los datos
          this.validarNombre();
          this.validarExistencias();
          this.validarPrecio();
          this.validarDescripcion();
          this.validarAutor();
          this.validarEditorial();
          this.validarGenero();
        },
        error: () => {
          this.mensaje = 'No se pudo cargar el libro.';
          this.cargando = false;
        }
      });
    }
  }

  // Carga los datos para los selects de autor, editorial y género
  cargarDatosSelects(): void {
    // Cargar autores
    this.autorService.obtenerAutores().subscribe({
      next: (autores) => {
        this.autores = autores;
      },
      error: (error) => {
        console.error('Error al cargar autores:', error);
      }
    });

    // Cargar editoriales
    this.editorialService.obtenerEditoriales().subscribe({
      next: (editoriales) => {
        this.editoriales = editoriales;
      },
      error: (error) => {
        console.error('Error al cargar editoriales:', error);
      }
    });

    // Cargar géneros
    this.generoService.obtenerGeneros().subscribe({
      next: (generos) => {
        this.generos = generos;
      },
      error: (error) => {
        console.error('Error al cargar géneros:', error);
      }
    });
  }

  // Valida el nombre del libro
  // Debe contener caracteres válidos y tener entre 5-100 caracteres
  validarNombre(): void {
    this.nombreValido = this.nombrePattern.test(this.libro.nombreLibro);
  }

  // Valida las existencias
  // Debe ser un número entero no negativo
  validarExistencias(): void {
    this.existenciasValido = Number.isInteger(this.libro.existencias) && 
                            this.libro.existencias >= 0;
  }

  // Valida el precio
  // Debe ser un número positivo con máximo 2 decimales
  validarPrecio(): void {
    this.precioValido = this.libro.precio > 0 && 
                       this.libro.precio <= 10000 &&
                       /^\d+(\.\d{1,2})?$/.test(this.libro.precio.toString());
  }

  // Valida la descripción
  // Debe contener caracteres válidos y tener entre 10-500 caracteres
  validarDescripcion(): void {
    this.descripcionValido = this.descripcionPattern.test(this.libro.descripcion);
  }

  // Valida que se haya seleccionado un autor
  validarAutor(): void {
    this.autorValido = this.libro.autor.codigoAutor !== '';
  }

  // Valida que se haya seleccionado una editorial
  validarEditorial(): void {
    this.editorialValido = this.libro.editorial.codigoEditorial !== '';
  }

  // Valida que se haya seleccionado un género
  validarGenero(): void {
    this.generoValido = this.libro.genero.idGenero !== -1;
  }

  // Restringe la entrada a solo números para existencias y precio
  soloNumeros(event: KeyboardEvent): void {
    const pattern = /[\d]/;
    if (!pattern.test(event.key) && 
        !event.ctrlKey && !event.altKey && 
        event.keyCode !== 8 && event.keyCode !== 9 && event.keyCode !== 46) {
      event.preventDefault(); // Bloquea caracteres no permitidos
    }
  }

  // Limpia mensajes de error menores pero preserva los importantes
  // Se ejecuta durante la entrada de datos en los campos del formulario
  onInputChange(): void {
    // Preservar mensajes de error críticos
    if (this.mensaje === 'Por favor, complete todos los campos correctamente.' ||
      this.mensaje === 'Error al actualizar el libro.' ||
      this.mensaje === 'No se pudo cargar el libro.') {
      return;
    }
    this.mensaje = ''; // Limpiar otros mensajes
  }

  // Procesa la actualización de los datos del libro
  // Realiza validaciones finales y llama al servicio de actualización
  actualizarLibro(): void {
    // Validaciones finales antes de enviar
    this.validarNombre();
    this.validarExistencias();
    this.validarPrecio();
    this.validarDescripcion();
    this.validarAutor();
    this.validarEditorial();
    this.validarGenero();

    // Verificar que todos los campos sean válidos
    if (!this.nombreValido || !this.existenciasValido || !this.precioValido || 
        !this.descripcionValido || !this.autorValido || !this.editorialValido || !this.generoValido) {
      this.mensaje = 'Por favor, complete todos los campos correctamente.';
      return;
    }

    this.cargando = true;

    // Llamada al servicio para actualizar el libro
    this.libroService.actualizarLibro(this.libro.codigoLibro, this.libro).subscribe({
      next: () => {
        // Éxito: mostrar mensaje y navegar al listado después de un breve delay
        this.mensajeService.setMensaje('Libro actualizado correctamente.');
        setTimeout(() => this.router.navigate(['/libro/listar']), 1500);
      },
      error: () => {
        // Error en la actualización
        this.mensaje = 'Error al actualizar el libro.';
        this.cargando = false;
      }
    });
  }
}