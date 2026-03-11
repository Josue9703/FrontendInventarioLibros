import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavContent, MatSidenav, MatSidenavContainer } from "@angular/material/sidenav";
import { MatExpansionPanelHeader, MatExpansionPanelTitle, MatExpansionPanel } from "@angular/material/expansion";
import { MatNavList } from "@angular/material/list";
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet, 
    RouterModule, 
    MatTableModule, 
    MatSnackBarModule, 
    MatToolbarModule, 
    MatMenuModule, 
    MatButtonModule, 
    MatIconModule, 
    MatSidenavContent, 
    MatExpansionPanelHeader, 
    MatExpansionPanelTitle, 
    MatExpansionPanel, 
    MatSidenav, 
    MatNavList, 
    MatSidenavContainer
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'Inventario Libros';
  @ViewChild('sidenav') sidenav!: MatSidenav;
  isMobile = false;

  ngOnInit() {
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.checkScreenSize();
  }

  checkScreenSize() {
    this.isMobile = window.innerWidth <= 768;
    
    if (!this.isMobile && this.sidenav) {
      this.sidenav.open();
    }
  }

  closeIfMobile() {
    if (this.isMobile) {
      this.sidenav.close();
    }
  }
}