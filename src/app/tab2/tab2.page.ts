import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar,IonBadge,IonItemOption,IonButton,
  IonList, IonItem, IonLabel, IonInfiniteScroll, IonInfiniteScrollContent,LoadingController,
  IonSpinner, IonIcon, IonRefresher, IonRefresherContent,IonItemSliding,ToastController,IonItemOptions
} from '@ionic/angular/standalone';
import { ApiService,Caballo } from '../services/api.service';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { searchOutline, pawOutline, addCircleOutline } from 'ionicons/icons';



// interface Caballo {
//   CaballoID: number;
//   Nombre: string;
//   Color?: string;
//   Raza?: string;
//   ClienteID?: number;
//   estatus?: 1 | 2;
//   cliente_id?: number;
//   cliente_nombre?: string;
//   cliente_apellido?: string;
// }

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: true,
  imports: [CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar,IonItemSliding,IonBadge,IonItemOption,
    IonList, IonItem, IonLabel, IonInfiniteScroll, IonInfiniteScrollContent,IonButton,
    IonSpinner, IonIcon, IonRefresher, IonRefresherContent,IonItemSliding,
    FormsModule,IonItemOptions
  ]
})
export class Tab2Page implements OnInit {

  @ViewChild(IonInfiniteScroll) infiniteScroll!: IonInfiniteScroll;

  caballos: Caballo[] = [];
  searchQuery: string = '';
  
  // Paginación
  currentPage: number = 1;
  totalPages: number = 1;
  perPage: number = 20;
  total: number = 0;
  private searchTimer: any = null;

  // Estados
  isLoading: boolean = false;
  isSearching: boolean = false;
  
  constructor(
    private api: ApiService,
    private router: Router,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {
    addIcons({addCircleOutline,pawOutline,searchOutline});
  }

  ngOnInit() {
    this.cargarCaballos();
  }

  // ============================================
  // 📋 CARGAR CABALLOS
  // ============================================
  
  cargarCaballos(reset: boolean = false) {
    if (reset) {
      this.currentPage = 1;
      this.caballos = [];
    }

    if (this.isLoading) return;

    this.isLoading = true;

 this.api.getCaballos(this.currentPage, this.searchQuery, this.perPage).subscribe({
  next: (resp) => {
    if (resp.ok) {
      const nuevosCaballos = resp.data || [];

      if (reset) {
        this.caballos = nuevosCaballos;
      } else {
        this.caballos = [...this.caballos, ...nuevosCaballos];
      }

      this.total = resp.meta?.total ?? 0;
      this.totalPages = resp.meta?.total_pages ?? 1;
      this.currentPage = resp.meta?.page ?? this.currentPage;

      console.log('[CABALLOS]', {
        page: this.currentPage,
        total: this.total,
        loaded: this.caballos.length
      });
    }
    this.isLoading = false;
  },
  error: (err) => {
    console.error('[ERROR CABALLOS]', err);
    this.isLoading = false;
  }
});

  }

  // ============================================
  // 🔍 BÚSQUEDA
  // ============================================
  
onSearch(event: any) {
  const value = (event?.target?.value ?? event?.detail?.value ?? '').toString().trim();
  this.searchQuery = value;

  if (this.searchTimer) clearTimeout(this.searchTimer);

  this.searchTimer = setTimeout(() => {
    // Re-habilitar infinite scroll porque cambia el dataset
    if (this.infiniteScroll) this.infiniteScroll.disabled = false;

    // Reset = true para page 1 + reemplazar resultados
    this.cargarCaballos(true);
  }, 350);
}
onClearSearch() {
  this.searchQuery = '';
  if (this.infiniteScroll) this.infiniteScroll.disabled = false;
  this.cargarCaballos(true);
}

  clearSearch() {
    this.searchQuery = '';
    this.cargarCaballos(true);
  }

  // ============================================
  // ♾️ INFINITE SCROLL
  // ============================================
  
  loadMore(event: any) {
    if (this.currentPage >= this.totalPages) {
      event.target.complete();
      event.target.disabled = true;
      return;
    }

    this.currentPage++;
    
   this.api.getCaballos(this.currentPage, this.searchQuery, this.perPage).subscribe({
  next: (resp) => {
    if (resp.ok) {
      const nuevosCaballos = resp.data || [];
      this.caballos = [...this.caballos, ...nuevosCaballos];
      
    }
    event.target.complete();

    if (this.currentPage >= this.totalPages) {
      event.target.disabled = true;
    }
  },
  error: (err) => {
    console.error('[ERROR LOAD MORE]', err);
    event.target.complete();
  }
});

  }

  // ============================================
  // 🔄 REFRESH
  // ============================================
  
  doRefresh(event: any) {
    this.searchQuery = '';
    this.currentPage = 1;
    
this.api.getCaballos(1, '', this.perPage).subscribe({
  next: (resp) => {
    if (resp.ok) {
      this.caballos = resp.data || [];
      this.total = resp.meta?.total ?? 0;
      this.totalPages = resp.meta?.total_pages ?? 1;

      if (this.infiniteScroll) {
        this.infiniteScroll.disabled = false;
      }
    }
    event.target.complete();
  },
  error: (err) => {
    console.error('[ERROR REFRESH]', err);
    event.target.complete();
  }
});

  }

  // ============================================
  // 🐴 NAVEGAR A DETALLE DEL CABALLO
  // ============================================
  
  verDetalleCaballo(caballo: Caballo) {
    console.log('[VER CABALLO]', caballo);
    
    // Navegar pasando los datos del caballo
    this.router.navigate(['caballo-detalle', caballo.CaballoID], {
      state: { caballo }
    });
  }

  // ============================================
  // 🔧 UTILIDADES
  // ============================================
  
  trackByCaballoId(index: number, item: Caballo): number {
    return item.CaballoID;
  }
  async cambiarEstatusCaballo(caballo: any, nuevoEstatus: 1 | 2, sliding?: IonItemSliding) {
  // Cierra el sliding al tocar opción (para que no se quede abierto)
  if (sliding) await sliding.close();

  const texto = nuevoEstatus === 1 ? 'Activando...' : 'Inactivando...';

  const loading = await this.loadingController.create({
    message: texto,
    spinner: 'crescent',
    cssClass: 'custom-loading'
  });
  await loading.present();

  try {
    // Ajusta a tu ApiService real:
    // PATCH /caballos/{id}/estatus  body: { estatus: nuevoEstatus }
    const res = await this.api.patch(`caballos/${caballo.CaballoID}/estatus`, {
      estatus: nuevoEstatus
    }).toPromise();

    // Actualiza localmente sin recargar lista
    caballo.estatus = nuevoEstatus;

    const toast = await this.toastController.create({
      message: nuevoEstatus === 1 ? 'Caballo activado' : 'Caballo inactivado',
      duration: 1400,
      position: 'bottom'
    });
    await toast.present();
  } catch (e) {
    const toast = await this.toastController.create({
      message: 'No se pudo actualizar el estatus',
      duration: 1600,
      position: 'bottom'
    });
    await toast.present();
  } finally {
    loading.dismiss();
  }
}
//NUEVO CABALLO
irNuevoCaballo() {
  this.router.navigate(['/caballo-nuevo']);
}

}
