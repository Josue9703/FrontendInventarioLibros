// Importaciones de Angular y Angular Material
import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule, MatLabel } from "@angular/material/form-field";
import { MatInputModule } from '@angular/material/input';

// Importaciones de modelos y servicios locales
import { Libro } from '../libro.model';
import { LibroService } from '../servicio/libro.service';
import { MensajeService } from '../servicio/mensaje.service';

@Component({
  selector: 'app-libro-listar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatLabel,
    MatInputModule
  ],
  templateUrl: './libro-listar.component.html',
  styleUrl: './libro-listar.component.scss'
})
export class LibroListarComponent implements OnInit {

  // PROPIEDADES DEL COMPONENTE
  // Almacena la lista completa de libros
  libros: Libro[] = [];

  // Columnas que se mostrarán en la tabla Material
  displayedColumns: string[] = ['codigoLibro', 'nombreLibro','descripcion', 'existencias', 'precio', 'autor', 'editorial', 'genero', 'acciones'];

  // Mensaje temporal para mostrar al usuario
  mensaje: string = '';

  // Tipo de mensaje (éxito, error, info)
  tipoMensaje: 'success' | 'danger' | 'info' = 'info';

  // Término de búsqueda para filtrar libros
  terminoBusqueda: string = '';

  // Copia original de libros sin filtrar
  librosOriginal: Libro[] = [];

  // Fuente de datos para la tabla Material (permite filtrado nativo)
  dataSource = new MatTableDataSource<Libro>();

  // CONSTRUCTOR 
  constructor(
    private libroService: LibroService,      // Servicio para operaciones CRUD de libros
    private mensajeService: MensajeService,   // Servicio para manejar mensajes temporales
    private cdRef: ChangeDetectorRef
  ) { }

  // CICLO DE VIDA ANGULAR
  ngOnInit(): void {
    this.cargarLibros(); // Carga inicial de datos

    // Verifica si hay mensajes pendientes de mostrar
    this.mensaje = this.mensajeService.getMensaje();
    if (this.mensaje) {
      this.tipoMensaje = 'success';
      setTimeout(() => this.mensaje = '', 3000); // Auto-ocultar después de 3 segundos
    }
    this.mensajeService.clearMensaje(); // Limpia el mensaje en el servicio
  }

  // MÉTODOS PRINCIPALES
  // Carga los libros desde el backend
  // Actualiza: librosOriginal, dataSource y libros (para compatibilidad)
  cargarLibros(): void {
    this.libroService.obtenerLibros().subscribe({
      next: (data) => {
        this.librosOriginal = data; // Guarda copia sin filtrar
        this.dataSource.data = data; // Asigna al DataSource de Material
        this.libros = data; // Mantiene compatibilidad con código existente
      },
      error: () => this.mostrarMensaje('Error al obtener libros', 'danger')
    });
  }

  // Filtra libros según el término de búsqueda
  // Busca en: nombre, código, autor, editorial y género
  filtrarLibros(): void {
    if (!this.terminoBusqueda) {
      // Si no hay término, muestra todos los libros
      this.dataSource.data = this.librosOriginal;
      this.libros = this.librosOriginal;
      return;
    }

    const termino = this.terminoBusqueda.toLowerCase();
    const datosFiltrados = this.librosOriginal.filter(libro =>
      libro.nombreLibro.toLowerCase().includes(termino) || // Busca en nombre
      libro.codigoLibro.toLowerCase().includes(termino) || // Busca en código
      libro.autor.nombreAutor.toLowerCase().includes(termino) || // Busca en autor
      libro.editorial.nombreEditorial.toLowerCase().includes(termino) || // Busca en editorial
      libro.genero.nombreGenero.toLowerCase().includes(termino) // Busca en género
    );

    // Actualiza ambas propiedades para mantener consistencia
    this.dataSource.data = datosFiltrados;
    this.libros = datosFiltrados;
  }

  // Limpia el campo de búsqueda y restablece la lista completa
  limpiarBusqueda(): void {
    this.terminoBusqueda = '';
    this.filtrarLibros();
  }

  // Elimina un libro previa confirmación
  eliminarLibro(codigo: string): void {
    if (confirm('¿Estás seguro de eliminar este libro?')) {
      this.libroService.eliminarLibro(codigo).subscribe({
        next: (mensaje: string) => {
          this.mostrarMensaje(mensaje || 'Libro eliminado correctamente.', 'success');
          this.cargarLibros(); // Recarga la lista completa
        },
        error: (err) => {
          // Manejo específico para error de conflicto (libro con préstamos asociados)
          if (err.status === 409) {
            this.mostrarMensaje(
              typeof err.error === 'string'
                ? err.error
                : 'No se puede eliminar el libro porque está relacionado con préstamos.',
              'danger'
            );
          } else {
            this.mostrarMensaje('Error al eliminar el libro.', 'danger');
          }
        }
      });
    }
  }

  // MÉTODOS AUXILIARES
  // Cierra manualmente el mensaje temporal
  cerrarMensaje(): void {
    this.mensaje = '';
  }

  // Muestra un mensaje temporal
  private mostrarMensaje(msg: string, tipo: 'success' | 'danger' | 'info'): void {
    this.mensaje = msg;
    this.tipoMensaje = tipo;
    setTimeout(() => this.mensaje = '', 3000); // Auto-ocultar después de 3 segundos
  }

  // Método para detectar dispositivos móviles y iPad
  esVistaMovil(): boolean {
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Dispositivos móviles (hasta 768px)
    if (width <= 768) return true;

    // iPad Air en portrait (768x1024) - considerar como vista móvil
    if (width === 768 && height === 1024) return true;

    // iPad Air en landscape (1024x768) - considerar como vista de escritorio
    if (width === 1024 && height === 768) return false;

    // iPad Air genérico (820x1180) - considerar como vista de escritorio
    if (width <= 820) {
      // Para iPads más pequeños, podríamos considerar vista móvil
      return width < 768;
    }

    // Por defecto, vista de escritorio
    return false;
  }

  mostrarIndicadorScroll(): boolean {
  const width = window.innerWidth;
  // Mostrar indicador solo en tablets (entre móvil y escritorio grande)
  return width > 768 && width < 1200;
}

// También agrega este listener para redimensionamiento
@HostListener('window:resize', ['$event'])
onResize(event: any) {
  // Forzar actualización de la UI
  this.cdRef.detectChanges();
}

}