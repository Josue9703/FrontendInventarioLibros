import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Autor } from '../autor.model';

@Injectable({
  providedIn: 'root'
})
export class AutorService {
  private apiUrl = 'http://localhost:8080/autor'; // Ajusta según tu backend

  constructor(private http: HttpClient) { }

  // Listar todos los autores
  obtenerAutores(): Observable<Autor[]> {
    return this.http.get<Autor[]>(this.apiUrl);
  }

  // Obtener un autor por código
  obtenerAutorPorCodigo(codigo: string): Observable<Autor> {
    return this.http.get<Autor>(`${this.apiUrl}/codigo/${codigo}`);
  }

  // Crear un autor (con HttpResponse completo)
  crearAutor(autor: Autor): Observable<HttpResponse<Autor>> {
    return this.http.post<Autor>(this.apiUrl, autor, { observe: 'response' });
  }

  // Actualizar un autor
  actualizarAutor(codigo: string, autor: Autor): Observable<Autor> {
    return this.http.put<Autor>(`${this.apiUrl}/codigo/${codigo}`, autor);
  }

  // Eliminar un autor (respuesta en texto)
  eliminarAutor(codigo: string): Observable<string> {
    return this.http.delete(`${this.apiUrl}/codigo/${codigo}`, { responseType: 'text' });
  }

  // Buscar autores por nacionalidad
  buscarPorNacionalidad(nacionalidad: string): Observable<Autor[]> {
    return this.http.get<Autor[]>(`${this.apiUrl}/buscar?nacionalidad=${encodeURIComponent(nacionalidad)}`);
  }
}
