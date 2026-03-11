// Importaciones de Angular y Angular Material
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule, MatLabel } from "@angular/material/form-field";
import { MatInputModule } from '@angular/material/input';

// Importaciones de modelos y servicios locales
import { Autor } from '../autor.model';
import { AutorService } from '../servicio/autor.service';
import { MensajeService } from '../servicio/mensaje.service';

@Component({
  selector: 'app-autor-listar',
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
  templateUrl: './autor-listar.component.html',
  styleUrl: './autor-listar.component.scss'
})
export class AutorListarComponent implements OnInit {

  //  PROPIEDADES DEL COMPONENTE
  // Almacena la lista completa de autores
  autores: Autor[] = [];

  // Columnas que se mostrarán en la tabla Material
  displayedColumns: string[] = ['codigoAutor', 'nombreAutor', 'nacionalidad', 'acciones'];

  // Mensaje temporal para mostrar al usuario
  mensaje: string = '';

  // Tipo de mensaje (éxito, error, info)
  tipoMensaje: 'success' | 'danger' | 'info' = 'info';

  // Término de búsqueda para filtrar autores
  terminoBusqueda: string = '';

  // Copia original de autores sin filtrar
  autoresOriginal: Autor[] = [];

  // Fuente de datos para la tabla Material (permite filtrado nativo)
  dataSource = new MatTableDataSource<Autor>();

  //CONSTRUCTOR 
  constructor(
    private autorService: AutorService,      // Servicio para operaciones CRUD de autores
    private mensajeService: MensajeService   // Servicio para manejar mensajes temporales
  ) { }

  // CICLO DE VIDA ANGULAR
  ngOnInit(): void {
    this.cargarAutores(); // Carga inicial de datos

    // Verifica si hay mensajes pendientes de mostrar
    this.mensaje = this.mensajeService.getMensaje();
    if (this.mensaje) {
      this.tipoMensaje = 'success';
      setTimeout(() => this.mensaje = '', 3000); // Auto-ocultar después de 3 segundos
    }
    this.mensajeService.clearMensaje(); // Limpia el mensaje en el servicio
  }

  // MÉTODOS PRINCIPALES
  // Carga los autores desde el backend
  // Actualiza: autoresOriginal, dataSource y autores (para compatibilidad)
  cargarAutores(): void {
    this.autorService.obtenerAutores().subscribe({
      next: (data) => {
        this.autoresOriginal = data; // Guarda copia sin filtrar
        this.dataSource.data = data; // Asigna al DataSource de Material
        this.autores = data; // Mantiene compatibilidad con código existente
      },
      error: () => this.mostrarMensaje('Error al obtener autores', 'danger')
    });
  }

  // Filtra autores según el término de búsqueda
  // Busca en: nombre, código y nacionalidad
  filtrarAutores(): void {
    if (!this.terminoBusqueda) {
      // Si no hay término, muestra todos los autores
      this.dataSource.data = this.autoresOriginal;
      this.autores = this.autoresOriginal;
      return;
    }

    const termino = this.terminoBusqueda.toLowerCase();
    const datosFiltrados = this.autoresOriginal.filter(autor =>
      autor.nombreAutor.toLowerCase().includes(termino) || // Busca en nombre
      autor.codigoAutor.toLowerCase().includes(termino) || // Busca en código
      autor.nacionalidad.toLowerCase().includes(termino)   // Busca en nacionalidad
    );

    // Actualiza ambas propiedades para mantener consistencia
    this.dataSource.data = datosFiltrados;
    this.autores = datosFiltrados;
  }

  //Limpia el campo de búsqueda y restablece la lista completa
  limpiarBusqueda(): void {
    this.terminoBusqueda = '';
    this.filtrarAutores();
  }

  //Elimina un autor previa confirmación
  eliminarAutor(codigo: string): void {
    if (confirm('¿Estás seguro de eliminar este autor?')) {
      this.autorService.eliminarAutor(codigo).subscribe({
        next: (mensaje: string) => {
          this.mostrarMensaje(mensaje || 'Autor eliminado correctamente.', 'success');
          this.cargarAutores(); // Recarga la lista completa
        },
        error: (err) => {
          // Manejo específico para error de conflicto (autor con libros asociados)
          if (err.status === 409) {
            this.mostrarMensaje(
              typeof err.error === 'string'
                ? err.error
                : 'No se puede eliminar el autor porque está relacionado con libros.',
              'danger'
            );
          } else {
            this.mostrarMensaje('Error al eliminar el autor.', 'danger');
          }
        }
      });
    }
  }

  // MÉTODOS AUXILIARES
  //Cierra manualmente el mensaje temporal
  cerrarMensaje(): void {
    this.mensaje = '';
  }

  //Muestra un mensaje temporal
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
}