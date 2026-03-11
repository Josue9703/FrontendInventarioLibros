import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Editorial } from '../editorial.model';

@Injectable({
  providedIn: 'root'
})
export class EditorialService {
  private apiUrl = 'http://localhost:8080/editorial'; // Ajusta la URL si es diferente

  constructor(private http: HttpClient) {}

  obtenerEditoriales(): Observable<Editorial[]> {
    return this.http.get<Editorial[]>(this.apiUrl);
  }

  eliminarEditorial(codigo: string): Observable<string> {
    return this.http.delete(`${this.apiUrl}/codigo/${codigo}`, { responseType: 'text' });
  }

  crearEditorial(editorial: Editorial): Observable<any> {
    return this.http.post(this.apiUrl, editorial, { observe: 'response' });
  }

  obtenerEditorialPorCodigo(codigo: string): Observable<Editorial> {
    return this.http.get<Editorial>(`${this.apiUrl}/codigo/${codigo}`);
  }

  actualizarEditorial(codigo: string, editorial: Editorial): Observable<any> {
    return this.http.put(`${this.apiUrl}/codigo/${codigo}`, editorial);
  }
}
