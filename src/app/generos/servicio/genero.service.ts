import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Genero } from '../genero.model';
 // Asegúrate de que la ruta sea correcta

@Injectable({
  providedIn: 'root'
})
export class GeneroService {
  private apiUrl = 'http://localhost:8080/genero'; // Ajusta la URL si es diferente

  constructor(private http: HttpClient) {}

  obtenerGeneros(): Observable<Genero[]> {
    return this.http.get<Genero[]>(this.apiUrl);
  }

  eliminarGenero(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/id/${id}`, { responseType: 'text' });
  }

  crearGenero(genero: Genero): Observable<any> {
    return this.http.post(this.apiUrl, genero, { observe: 'response' });
  }

  obtenerGeneroPorId(id: number): Observable<Genero> {
    return this.http.get<Genero>(`${this.apiUrl}/id/${id}`);
  }

  actualizarGenero(id: number, genero: Genero): Observable<any> {
    return this.http.put(`${this.apiUrl}/id/${id}`, genero);
  }
}
