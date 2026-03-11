import { Autor } from "../autores/autor.model";
import { Editorial } from "../editoriales/editorial.model";
import { Genero } from "../generos/genero.model";

export interface Libro {
  codigoLibro: string;
  nombreLibro: string;
  existencias: number;
  precio: number; 
  descripcion: string;
  autor: Autor;
  editorial: Editorial;
  genero: Genero;
}