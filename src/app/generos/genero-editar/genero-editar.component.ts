import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { GeneroService } from '../servicio/genero.service';
import { Genero } from '../genero.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MensajeService } from '../servicio/mensaje.service';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// Componente para editar géneros existentes
// Permite modificar los datos de un género literario
@Component({
  selector: 'app-genero-editar',
  templateUrl: './genero-editar.component.html',
  styleUrls: ['./genero-editar.component.scss'],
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
  ]
})
export class GeneroEditarComponent implements OnInit {
  // Modelo de datos del género que se está editando
  genero: Genero = {
    idGenero: 0,
    nombreGenero: '',
    descripcion: ''
  };

  mensaje: string = '';          // Mensajes de feedback al usuario
  cargando: boolean = false;     // Estado de carga para operaciones asíncronas

  // Estados de validación para los campos editables
  nombreValido: boolean | null = null;
  descripcionValida: boolean | null = null;

  // Patrones de validación con expresiones regulares
  nombrePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{3,50}$/;     // 3-50 caracteres, solo letras y espacios
  descripcionPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s.,;:!?()-]{10,200}$/; // 10-200 caracteres con signos permitidos

  constructor(
    private route: ActivatedRoute,        // Para obtener parámetros de la ruta
    private generoService: GeneroService, // Servicio para operaciones CRUD de géneros
    private router: Router,               // Navegación entre rutas
    private mensajeService: MensajeService // Servicio para mensajes globales
  ) { }

  // Inicializa el componente cargando los datos del género a editar
  // Obtiene el ID del género desde los parámetros de la ruta
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.cargando = true;
      this.generoService.obtenerGeneroPorId(+id).subscribe({
        next: (data) => {
          this.genero = data;
          this.cargando = false;
          // Validar campos automáticamente al cargar los datos
          this.validarNombre();
          this.validarDescripcion();
        },
        error: () => {
          this.mensaje = 'No se pudo cargar el género.';
          this.cargando = false;
        }
      });
    }
  }

  // Valida el nombre del género
  // Debe contener solo letras y tener entre 3-50 caracteres
  validarNombre(): void {
    this.nombreValido = this.nombrePattern.test(this.genero.nombreGenero);
  }

  // Valida la descripción del género
  // Debe tener entre 10-200 caracteres con caracteres permitidos
  validarDescripcion(): void {
    this.descripcionValida = this.descripcionPattern.test(this.genero.descripcion);
  }

  // Restringe la entrada a solo letras, espacios y caracteres especiales en español
  // Se aplica al campo de nombre
  soloLetras(event: KeyboardEvent): void {
    const pattern = /[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/;
    if (!pattern.test(event.key)) {
      event.preventDefault(); // Bloquea caracteres no permitidos
    }
  }

  // Limpia mensajes de error menores pero preserva los importantes
  // Se ejecuta durante la entrada de datos en los campos del formulario
  onInputChange(): void {
    // Preservar mensajes de error críticos
    if (this.mensaje === 'Por favor, complete todos los campos correctamente.' ||
      this.mensaje === 'Error al actualizar el género.' ||
      this.mensaje === 'No se pudo cargar el género.') {
      return;
    }
    this.mensaje = ''; // Limpiar otros mensajes
  }

  // Procesa la actualización de los datos del género
  // Realiza validaciones finales y llama al servicio de actualización
  actualizarGenero(): void {
    // Validaciones finales antes de enviar
    this.validarNombre();
    this.validarDescripcion();

    // Verificar que todos los campos sean válidos
    if (!this.nombreValido || !this.descripcionValida) {
      this.mensaje = 'Por favor, complete todos los campos correctamente.';
      return;
    }

    this.cargando = true;

    // Llamada al servicio para actualizar el género
    this.generoService.actualizarGenero(this.genero.idGenero, this.genero).subscribe({
      next: () => {
        // Éxito: mostrar mensaje y navegar al listado después de un breve delay
        this.mensajeService.setMensaje('Género actualizado correctamente.');
        setTimeout(() => this.router.navigate(['/genero/listar']), 1500);
      },
      error: () => {
        // Error en la actualización
        this.mensaje = 'Error al actualizar el género.';
        this.cargando = false;
      }
    });
  }
}