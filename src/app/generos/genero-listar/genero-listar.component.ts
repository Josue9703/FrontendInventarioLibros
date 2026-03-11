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
import { Genero } from '../genero.model';
import { GeneroService } from '../servicio/genero.service';
import { MensajeService } from '../servicio/mensaje.service';

@Component({
  selector: 'app-genero-listar',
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
  templateUrl: './genero-listar.component.html',
  styleUrl: './genero-listar.component.scss'
})
export class GeneroListarComponent implements OnInit {

  // PROPIEDADES DEL COMPONENTE
  // Almacena la lista completa de géneros
  generos: Genero[] = [];

  // Columnas que se mostrarán en la tabla Material
  displayedColumns: string[] = ['idGenero', 'nombreGenero', 'descripcion', 'acciones'];

  // Mensaje temporal para mostrar al usuario
  mensaje: string = '';

  // Tipo de mensaje (éxito, error, info)
  tipoMensaje: 'success' | 'danger' | 'info' = 'info';

  // Término de búsqueda para filtrar géneros
  terminoBusqueda: string = '';

  // Copia original de géneros sin filtrar
  generosOriginal: Genero[] = [];

  // Fuente de datos para la tabla Material (permite filtrado nativo)
  dataSource = new MatTableDataSource<Genero>();

  // CONSTRUCTOR 
  constructor(
    private generoService: GeneroService,      // Servicio para operaciones CRUD de géneros
    private mensajeService: MensajeService     // Servicio para manejar mensajes temporales
  ) { }

  // CICLO DE VIDA ANGULAR
  ngOnInit(): void {
    this.cargarGeneros(); // Carga inicial de datos

    // Verifica si hay mensajes pendientes de mostrar
    this.mensaje = this.mensajeService.getMensaje();
    if (this.mensaje) {
      this.tipoMensaje = 'success';
      setTimeout(() => this.mensaje = '', 3000); // Auto-ocultar después de 3 segundos
    }
    this.mensajeService.clearMensaje(); // Limpia el mensaje en el servicio
  }

  // MÉTODOS PRINCIPALES
  // Carga los géneros desde el backend
  // Actualiza: generosOriginal, dataSource y generos (para compatibilidad)
  cargarGeneros(): void {
    this.generoService.obtenerGeneros().subscribe({
      next: (data) => {
        this.generosOriginal = data; // Guarda copia sin filtrar
        this.dataSource.data = data; // Asigna al DataSource de Material
        this.generos = data; // Mantiene compatibilidad con código existente
      },
      error: () => this.mostrarMensaje('Error al obtener géneros', 'danger')
    });
  }

  // Filtra géneros según el término de búsqueda
  // Busca en: id, nombre y descripción
  filtrarGeneros(): void {
    if (!this.terminoBusqueda) {
      // Si no hay término, muestra todos los géneros
      this.dataSource.data = this.generosOriginal;
      this.generos = this.generosOriginal;
      return;
    }

    const termino = this.terminoBusqueda.toLowerCase();
    const datosFiltrados = this.generosOriginal.filter(genero =>
      genero.nombreGenero.toLowerCase().includes(termino) || // Busca en nombre
      genero.idGenero.toString().includes(termino) ||        // Busca en id (convertido a string)
      genero.descripcion.toLowerCase().includes(termino)     // Busca en descripción
    );

    // Actualiza ambas propiedades para mantener consistencia
    this.dataSource.data = datosFiltrados;
    this.generos = datosFiltrados;
  }

  // Limpia el campo de búsqueda y restablece la lista completa
  limpiarBusqueda(): void {
    this.terminoBusqueda = '';
    this.filtrarGeneros();
  }

  // Elimina un género previa confirmación
  eliminarGenero(id: number): void {
    if (confirm('¿Estás seguro de eliminar este género?')) {
      this.generoService.eliminarGenero(id).subscribe({
        next: (mensaje: string) => {
          this.mostrarMensaje(mensaje || 'Género eliminado correctamente.', 'success');
          this.cargarGeneros(); // Recarga la lista completa
        },
        error: (err) => {
          // Manejo específico para error de conflicto (género con libros asociados)
          if (err.status === 409) {
            this.mostrarMensaje(
              typeof err.error === 'string'
                ? err.error
                : 'No se puede eliminar el género porque está relacionado con libros.',
              'danger'
            );
          } else {
            this.mostrarMensaje('Error al eliminar el género.', 'danger');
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
}