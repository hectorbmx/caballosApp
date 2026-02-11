import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, IonItem,IonLabel,
  IonTitle, 
  IonToolbar,IonList,
  IonButton,
  IonIcon
} from '@ionic/angular/standalone';
import { ApiService,Clubes } from '../services/api.service';
import { AuthService } from '../services/auth';
import { Router } from '@angular/router';
@Component({
  selector: 'app-tab5',
  templateUrl: './tab5.page.html',
  styleUrls: ['./tab5.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule,IonList,IonItem,IonLabel]
})

export class Tab5Page implements OnInit {
  isLoading: boolean = false;
    // Meta para header de resultados
  totalCatalogo: number = 0;
  countMostrado: number = 0;
  modo: 'catalogo' | 'busqueda' = 'catalogo';
  clubes: Clubes[] =[];
  

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
     this.cargarCatalogo();
  }
// ============================================
  // 📋 CARGAR CATÁLOGO
  // ============================================
  cargarCatalogo() {
    if (this.isLoading) return;

    this.isLoading = true;
    this.modo = 'catalogo';

    this.api.getClubes().subscribe({
      next: (resp) => {
        if (resp?.ok) {
          this.clubes = resp.data || [];
          this.totalCatalogo = Number(resp.count ?? this.clubes.length) || this.clubes.length;
          this.countMostrado = this.clubes.length;
        } else {
          this.clubes = [];
          this.totalCatalogo = 0;
          this.countMostrado = 0;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('[ERROR SERVICIOS]', err);
        this.clubes = [];
        this.totalCatalogo = 0;
        this.countMostrado = 0;
        this.isLoading = false;
      }
    });
  }
}
