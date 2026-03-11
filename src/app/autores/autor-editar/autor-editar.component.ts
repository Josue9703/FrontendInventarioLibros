import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AutorService } from '../servicio/autor.service';
import { Autor } from '../autor.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MensajeService } from '../servicio/mensaje.service';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-autor-editar',
  templateUrl: './autor-editar.component.html',
  styleUrls: ['./autor-editar.component.scss'],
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
export class AutorEditarComponent implements OnInit {
  autor: Autor = { codigoAutor: '', nombreAutor: '', nacionalidad: '' };
  mensaje: string = '';
  cargando: boolean = false;

  // Estados de validación
  codigoValido: boolean | null = null;
  nombreValido: boolean | null = null;
  nacionalidadValida: boolean | null = null;

  // Patrones de validación
  nombrePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{5,100}$/;
  nacionalidadPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{5,50}$/;

  constructor(
    private route: ActivatedRoute,
    private autorService: AutorService,
    private router: Router,
    private mensajeService: MensajeService
  ) {}

  ngOnInit(): void {
    const codigo = this.route.snapshot.paramMap.get('codigo');
    if (codigo) {
      this.cargando = true;
      this.autorService.obtenerAutorPorCodigo(codigo).subscribe({
        next: (data) => {
          this.autor = data;
          this.cargando = false;
          // Validar campos al cargar
          this.validarNombre();
          this.validarNacionalidad();
        },
        error: () => {
          this.mensaje = 'No se pudo cargar el autor.';
          this.cargando = false;
        }
      });
    }
  }

  // Validar nombre
  validarNombre(): void {
    this.nombreValido = this.nombrePattern.test(this.autor.nombreAutor);
  }

  // Validar nacionalidad
  validarNacionalidad(): void {
    this.nacionalidadValida = this.nacionalidadPattern.test(this.autor.nacionalidad);
  }

  // Solo letras en nombre y nacionalidad
  soloLetras(event: KeyboardEvent): void {
    const pattern = /[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/;
    if (!pattern.test(event.key)) {
      event.preventDefault();
    }
  }

  // Limpiar mensaje de error (MODIFICADO)
  onInputChange(): void {
    // No limpiar mensajes de error importantes
    if (this.mensaje === 'Por favor, complete todos los campos correctamente.' || 
        this.mensaje === 'Error al actualizar el autor.' ||
        this.mensaje === 'No se pudo cargar el autor.') {
      return;
    }
    this.mensaje = '';
  }

  // Actualizar autor (SIMPLIFICADO - sin scroll)
  actualizarAutor(): void {
    // Validar todos los campos antes de enviar
    this.validarNombre();
    this.validarNacionalidad();

    if (!this.nombreValido || !this.nacionalidadValida) {
      this.mensaje = 'Por favor, complete todos los campos correctamente.';
      return;
    }

    this.cargando = true;
    this.autorService.actualizarAutor(this.autor.codigoAutor, this.autor).subscribe({
      next: () => {
        this.mensajeService.setMensaje('Autor actualizado correctamente.');
        setTimeout(() => this.router.navigate(['/autor/listar']), 1500);
      },
      error: () => {
        this.mensaje = 'Error al actualizar el autor.';
        this.cargando = false;
      }
    });
  }
}