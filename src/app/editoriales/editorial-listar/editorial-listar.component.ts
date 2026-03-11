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
import { MensajeService } from '../servicio/mensaje.service';
import { Editorial } from '../editorial.model';
import { EditorialService } from '../servicio/editorial.service';

@Component({
  selector: 'app-editoriales-listar',
  templateUrl: './editorial-listar.component.html',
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
  styleUrl: './editorial-listar.component.scss'
})
export class EditorialesListarComponent implements OnInit {

  //  PROPIEDADES DEL COMPONENTE
  // Almacena la lista completa de autores
  editoriales: Editorial[] = [];

  //Columnas que se mostraran en la tabla Material
  displayedColumns: string[] = ['codigoEditorial', 'nombreEditorial', 'contacto', 'telefono', 'acciones'];

  //Mensaje temporal para mostrar al usuario
  mensaje: string = '';

  //Tipo de mensaje(exito, error, info)
  tipoMensaje: 'success' | 'danger' | 'info' = 'info';

  // Término de búsqueda para filtrar editoriales
  terminoBusqueda: string = '';

  //Copia original de editoriales sin filtrar
  editorialesOriginal: Editorial[] = [];

  //Fuente de datos para la tabla Material (permite filtrar nativo)
  dataSource = new MatTableDataSource<Editorial>();

  //CONSTRUCTOR 
  constructor(
    private editorialService: EditorialService, // Servicio para operaciones CRUD de editoriales
    private mensajeService: MensajeService      // Servicio para manejar mensajes temporales
  ) { }

  // CICLO DE VIDA ANGULAR
  ngOnInit(): void {
    this.cargarEditoriales();

    //Verifica si hay mensajes pendientes de msotrar
    this.mensaje = this.mensajeService.getMensaje();
    if (this.mensaje) {
      this.tipoMensaje = 'success';
      setTimeout(() => this.mensaje = '', 3000); //Auto-ocultar despues de 3 segundos
    }
    this.mensajeService.clearMensaje(); // Limpia el mensaje en el servicio
  }

  // MÉTODOS PRINCIPALES
  // Carga las editoriales desde el backend
  // Actualiza: aeditorialesOriginal, dataSource y editoriales (para compatibilidad)
  cargarEditoriales(): void {
    this.editorialService.obtenerEditoriales().subscribe({
      next: (data) => {
        this.editorialesOriginal = data; //Guarda copia sin filtrar
        this.dataSource.data = data;     //Asigna al DataSource de Material
        this.editoriales = data;         //Mantiene compatibilidad con codigo existente
      },
      error: () => this.mostrarMensaje('Error al obtener editoriales', 'danger')
    });
  }

  // Filtra editoriales segun el termino de busqueda
  // Busca en: nombre, codigo y contacto
  filtrarEditoriales(): void {
    if (!this.terminoBusqueda) {
      // Si no hay termino, muestra todos los autores
      this.dataSource.data = this.editorialesOriginal;
      this.editoriales = this.editorialesOriginal;
      return;
    }

    const termino = this.terminoBusqueda.toLowerCase();
    const datosFiltrados = this.editorialesOriginal.filter(editorial =>
      editorial.nombreEditorial.toLowerCase().includes(termino) || //Busca en nombre
      editorial.codigoEditorial.toLowerCase().includes(termino) || //Busc en codigo
      editorial.contacto.toLowerCase().includes(termino)           //Busca en contacto
    );

    //Actualiza ambas propiedades para mantener consistencia
    this.dataSource.data = datosFiltrados;
    this.editoriales = datosFiltrados;
  }

  //Limpia el campo de búsqueda y restablece la lista completa
  limpiarBusqueda(): void {
    this.terminoBusqueda = '';
    this.filtrarEditoriales();
  }

  //Eliminar un editorial previa confirmacion
  eliminarEditorial(codigo: string): void {
    if (confirm('¿Estás seguro de eliminar esta editorial?')) {
      this.editorialService.eliminarEditorial(codigo).subscribe({
        next: (mensaje: string) => {
          this.mostrarMensaje(mensaje || 'Editorial eliminada correctamente.', 'success');
          this.cargarEditoriales(); //Recarga la lista completa
        },
        error: (err) => {
          //Manejo especifico para error de conflicto (editorial con libros asociados)
          if (err.status === 409) {
            this.mostrarMensaje(
              typeof err.error === 'string'
                ? err.error
                : 'No se puede eliminar la editorial porque esta relacionada con uno o mas libros',
              'danger'
            );
          } else {
            this.mostrarMensaje('Error al eliminar la editorial.', 'danger');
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