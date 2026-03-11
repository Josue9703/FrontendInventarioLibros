import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Libro } from '../libro.model';

@Injectable({
  providedIn: 'root'
})
export class LibroService {
  private apiUrl = 'http://localhost:8080/libro'; // Asegúrate de que tu backend tenga esta ruta

  constructor(private http: HttpClient) { }

  // Obtener todos los libros
  obtenerLibros(): Observable<Libro[]> {
    return this.http.get<Libro[]>(this.apiUrl);
  }

  // Eliminar un libro por código
  eliminarLibro(codigo: string): Observable<string> {
    return this.http.delete(`${this.apiUrl}/codigo/${codigo}`, { responseType: 'text' });
  }

  // Crear un nuevo libro
  crearLibro(libro: Libro): Observable<any> {
    return this.http.post(this.apiUrl, libro, { observe: 'response' });
  }

  // Obtener un libro por su código
  obtenerLibroPorCodigo(codigo: string): Observable<Libro> {
    return this.http.get<Libro>(`${this.apiUrl}/codigo/${codigo}`);
  }

  // Actualizar un libro por su código
  actualizarLibro(codigo: string, libro: Libro): Observable<any> {
    return this.http.put(`${this.apiUrl}/codigo/${codigo}`, libro);
  }
}
