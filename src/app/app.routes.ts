import { Routes } from '@angular/router';
import { AutorListarComponent } from './autores/autor-listar/autor-listar.component';
import { AutorCrearComponent } from './autores/autor-crear/autor-crear.component';
import { AutorEditarComponent } from './autores/autor-editar/autor-editar.component';
import { EditorialesListarComponent } from './editoriales/editorial-listar/editorial-listar.component';
import { EditorialCrearComponent } from './editoriales/editorial-crear/editorial-crear.component';
import { EditorialEditarComponent } from './editoriales/editorial-editar/editorial-editar.component';
import { GeneroListarComponent } from './generos/genero-listar/genero-listar.component';
import { GeneroCrearComponent } from './generos/genero-crear/genero-crear.component';
import { GeneroEditarComponent } from './generos/genero-editar/genero-editar.component';
import { LibroListarComponent } from './libros/libro-listar/libro-listar.component';
import { LibroCrearComponent } from './libros/libro-crear/libro-crear.component';
import { LibroEditarComponent } from './libros/libro-editar/libro-editar.component';





export const routes: Routes = [
  //ruta por defecto
  {path: '', redirectTo: 'autor/listar', pathMatch: 'full',},
  //rutas de autor
  {path: 'autor/listar',component: AutorListarComponent,},
  {path: 'autor/crear', component: AutorCrearComponent,},
  {path: 'autor/editar/:codigo', component: AutorEditarComponent},

  //rutas de editorial
  {path: 'editorial/listar',component: EditorialesListarComponent,},
  {path: 'editorial/crear', component: EditorialCrearComponent,},
  {path: 'editorial/editar/:codigo', component: EditorialEditarComponent},

  //rutas de genero
  {path: 'genero/listar',component: GeneroListarComponent,},
  {path: 'genero/crear', component: GeneroCrearComponent,},
  {path: 'genero/editar/:id', component: GeneroEditarComponent},

  //rutas de libro
  {path: 'libro/listar',component: LibroListarComponent,},
  {path: 'libro/crear',component: LibroCrearComponent,},
  {path: 'libro/editar/:codigo', component: LibroEditarComponent}
];
