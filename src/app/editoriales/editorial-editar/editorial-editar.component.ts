import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { EditorialService } from '../servicio/editorial.service';
import { Editorial } from '../editorial.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MensajeService } from '../servicio/mensaje.service';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';


// Componente para editar editoriales existentes
// Permite modificar los datos de una editorial excepto su código
@Component({
  selector: 'app-editorial-editar',
  templateUrl: './editorial-editar.component.html',
  styleUrls: ['./editorial-editar.component.scss'],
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
export class EditorialEditarComponent implements OnInit {
  // Modelo de datos de la editorial que se está editando
  editorial: Editorial = {
    codigoEditorial: '',  // Código único (no editable)
    nombreEditorial: '',
    contacto: '',
    telefono: ''
  };

  mensaje: string = '';          // Mensajes de feedback al usuario
  cargando: boolean = false;     // Estado de carga para operaciones asíncronas

  // Estados de validación para los campos editables
  nombreValido: boolean | null = null;
  contactoValido: boolean | null = null;
  telefonoValido: boolean | null = null;

  // Patrones de validación con expresiones regulares
  nombrePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{5,100}$/;    // 5-100 caracteres, solo letras y espacios
  contactoPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{5,50}$/;   // 5-50 caracteres, solo letras y espacios
  telefonoPattern = /^\d{4}-\d{4}$/;                    // Formato: 0000-0000

  constructor(
    private route: ActivatedRoute,           // Para obtener parámetros de la ruta
    private editorialService: EditorialService, // Servicio para operaciones CRUD
    private router: Router,                  // Navegación entre rutas
    private mensajeService: MensajeService   // Servicio para mensajes globales
  ) { }


  // Inicializa el componente cargando los datos de la editorial a editar
  // Obtiene el código de la editorial desde los parámetros de la ruta
  ngOnInit(): void {
    const codigo = this.route.snapshot.paramMap.get('codigo');
    if (codigo) {
      this.cargando = true;
      this.editorialService.obtenerEditorialPorCodigo(codigo).subscribe({
        next: (data) => {
          this.editorial = data;
          this.cargando = false;
          // Validar campos automáticamente al cargar los datos
          this.validarNombre();
          this.validarContacto();
          this.validarTelefono();
        },
        error: () => {
          this.mensaje = 'No se pudo cargar la editorial.';
          this.cargando = false;
        }
      });
    }
  }


  // Valida el nombre de la editorial
  // Debe contener solo letras y tener entre 5-100 caracteres
  validarNombre(): void {
    this.nombreValido = this.nombrePattern.test(this.editorial.nombreEditorial);
  }


  // Valida el nombre del contacto
  // Debe contener solo letras y tener entre 5-50 caracteres
  validarContacto(): void {
    this.contactoValido = this.contactoPattern.test(this.editorial.contacto);
  }


  // Valida el formato del teléfono
  // Debe seguir el patrón 0000-0000
  validarTelefono(): void {
    this.telefonoValido = this.telefonoPattern.test(this.editorial.telefono);
  }


  // Restringe la entrada a solo letras, espacios y caracteres especiales en español
  // Se aplica a los campos de nombre y contacto
  soloLetras(event: KeyboardEvent): void {
    const pattern = /[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/;
    if (!pattern.test(event.key)) {
      event.preventDefault(); // Bloquea caracteres no permitidos
    }
  }


  // Restringe la entrada a solo números y guión para el campo teléfono
  soloNumerosYGuion(event: KeyboardEvent): void {
    const pattern = /[\d-]/;
    if (!pattern.test(event.key)) {
      event.preventDefault(); // Bloquea caracteres no permitidos
    }
  }


  // Auto-formatea el teléfono insertando automáticamente el guión
  // después de los primeros 4 dígitos
  formatearTelefono(): void {
    if (this.editorial.telefono.length === 4 && !this.editorial.telefono.includes('-')) {
      this.editorial.telefono += '-';
    }
  }


  // Limpia mensajes de error menores pero preserva los importantes
  // Se ejecuta durante la entrada de datos en los campos del formulario
  onInputChange(): void {
    // Preservar mensajes de error críticos
    if (this.mensaje === 'Por favor, complete todos los campos correctamente.' ||
      this.mensaje === 'Error al actualizar la editorial.' ||
      this.mensaje === 'No se pudo cargar la editorial.') {
      return;
    }
    this.mensaje = ''; // Limpiar otros mensajes
  }


  // Procesa la actualización de los datos de la editorial
  // Realiza validaciones finales y llama al servicio de actualización
  actualizarEditorial(): void {
    // Validaciones finales antes de enviar
    this.validarNombre();
    this.validarContacto();
    this.validarTelefono();

    // Verificar que todos los campos sean válidos
    if (!this.nombreValido || !this.contactoValido || !this.telefonoValido) {
      this.mensaje = 'Por favor, complete todos los campos correctamente.';
      return;
    }

    this.cargando = true;

    // Llamada al servicio para actualizar la editorial
    this.editorialService.actualizarEditorial(this.editorial.codigoEditorial, this.editorial).subscribe({
      next: () => {
        // Éxito: mostrar mensaje y navegar al listado después de un breve delay
        this.mensajeService.setMensaje('Editorial actualizada correctamente.');
        setTimeout(() => this.router.navigate(['/editorial/listar']), 1500);
      },
      error: () => {
        // Error en la actualización
        this.mensaje = 'Error al actualizar la editorial.';
        this.cargando = false;
      }
    });
  }
}