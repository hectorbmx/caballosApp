import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar,IonBadge,IonItemOption,
  IonList, IonItem, IonLabel, IonSpinner, IonIcon,IonItemSliding,IonItemOptions,
  IonRefresher, IonRefresherContent,ToastController,LoadingController,
} from '@ionic/angular/standalone';
import { ApiService } from '../services/api.service';
import { addIcons } from 'ionicons';
import { searchOutline, pricetagOutline,pencilSharp, closeCircleOutline, createOutline, addCircleOutline } from 'ionicons/icons';
import { firstValueFrom } from 'rxjs';
import { ModalController } from '@ionic/angular/standalone';

import { EditarServicioComponent } from '../modals/editar-servicio/editar-servicio.component';


import { Router } from '@angular/router';
interface Servicio {
  ServID: number;
  ScType: string;
  estatus?: 1 | 2;
  Precio: number | string;
  // Otros campos del backend pueden existir; los dejamos opcionales.
  // [key: string]: any;
}

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar,IonItemOption,
    IonList, IonItem, IonLabel, IonSpinner, IonIcon,IonBadge,
    IonRefresher, IonRefresherContent,IonItemSliding,IonItemOptions,
    CommonModule, FormsModule,EditarServicioComponent
  ],
   
})
export class Tab3Page implements OnInit, OnDestroy {

  @ViewChild(IonSearchbar) searchbar!: IonSearchbar;

  servicios: Servicio[] = [];
  searchQuery: string = '';

  // Estados
  isLoading: boolean = false;
  isSearching: boolean = false;
  
  // Meta para header de resultados
  totalCatalogo: number = 0;
  countMostrado: number = 0;
  modo: 'catalogo' | 'busqueda' = 'catalogo';

  private searchTimer: any = null;

  constructor(
    private api: ApiService,
    private toastController: ToastController,
    private loadingController: LoadingController ,
    private router: Router,
    private modalCtrl: ModalController
    
  ) {
    
    addIcons({pricetagOutline,createOutline,closeCircleOutline,addCircleOutline,searchOutline,pencilSharp});
  }

  ngOnInit() {
    this.cargarCatalogo();
  }

  ngOnDestroy() {
    if (this.searchTimer) clearTimeout(this.searchTimer);
  }

  // ============================================
  // 📋 CARGAR CATÁLOGO
  // ============================================
  cargarCatalogo() {
    if (this.isLoading) return;

    this.isLoading = true;
    this.modo = 'catalogo';

    this.api.getServicios().subscribe({
      next: (resp) => {
        if (resp?.ok) {
          this.servicios = resp.data || [];
          this.totalCatalogo = Number(resp.count ?? this.servicios.length) || this.servicios.length;
          this.countMostrado = this.servicios.length;
        } else {
          this.servicios = [];
          this.totalCatalogo = 0;
          this.countMostrado = 0;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('[ERROR SERVICIOS]', err);
        this.servicios = [];
        this.totalCatalogo = 0;
        this.countMostrado = 0;
        this.isLoading = false;
      }
    });
  }
irDetalleServicio(s: any) {
  this.router.navigate(['/tabs/tab3/servicio-detalle', s.ServID]);
}
  // ============================================
  // 🔍 BÚSQUEDA (debounce)
  // ============================================
  onSearch(event: any) {
    const q = (event?.target?.value ?? '').toString();
    this.searchQuery = q;

    if (this.searchTimer) clearTimeout(this.searchTimer);

    // Si borra búsqueda → vuelve a catálogo
    if (!q.trim()) {
      this.isSearching = false;
      this.cargarCatalogo();
      return;
    }

    this.isSearching = true;

    this.searchTimer = setTimeout(() => {
      this.buscarServicios(q.trim());
    }, 450);
  }

  clearSearch() {
    this.searchQuery = '';
    this.isSearching = false;
    this.cargarCatalogo();
  }

  private buscarServicios(q: string) {
    this.modo = 'busqueda';
    this.isLoading = true;

    // Si aún no tienes este método, dime y lo agregamos (igual que getServicios)
    this.api.buscarServicios(q).subscribe({
      next: (resp) => {
        if (resp?.ok) {
          this.servicios = resp.data || [];
          this.countMostrado = this.servicios.length;
          // totalCatalogo se mantiene como referencia del catálogo
          if (!this.totalCatalogo) {
            this.totalCatalogo = this.countMostrado;
          }
        } else {
          this.servicios = [];
          this.countMostrado = 0;
        }
        this.isLoading = false;
        this.isSearching = false;
      },
      error: (err) => {
        console.error('[ERROR BUSCAR SERVICIOS]', err);
        this.servicios = [];
        this.countMostrado = 0;
        this.isLoading = false;
        this.isSearching = false;
      }
    });
  }

  // ============================================
  // 🔄 REFRESH
  // ============================================
  doRefresh(event: any) {
    this.searchQuery = '';
    this.isSearching = false;

    this.api.getServicios().subscribe({
      next: (resp) => {
        if (resp?.ok) {
          this.servicios = resp.data || [];
          this.totalCatalogo = Number(resp.count ?? this.servicios.length) || this.servicios.length;
          this.countMostrado = this.servicios.length;
          this.modo = 'catalogo';
        } else {
          this.servicios = [];
          this.totalCatalogo = 0;
          this.countMostrado = 0;
        }
        event?.target?.complete();
      },
      error: (err) => {
        console.error('[ERROR REFRESH SERVICIOS]', err);
        this.servicios = [];
        this.totalCatalogo = 0;
        this.countMostrado = 0;
        event?.target?.complete();
      }
    });
  }

  // ============================================
  // 🔧 UTILIDADES
  // ============================================
  trackByServId(index: number, item: Servicio): number {
    return Number(item.ServID) || index;
  }

  get tituloHeaderResultados(): string {
    // Ejemplo: "20 DE 556 SERVICIOS" cuando estás buscando
    const total = this.totalCatalogo || this.countMostrado || 0;
    const shown = this.countMostrado || 0;
    return `${shown} DE ${total} SERVICIOS`;
  }

  get paginaHeaderResultados(): string {
    // No hay paginación real aquí; usamos un texto útil
    return this.modo === 'busqueda' ? 'BÚSQUEDA' : 'CATÁLOGO';
  }

  async cambiarEstatusServicio(servicio: any, nuevoEstatus: 1 | 2, sliding?: IonItemSliding) {
  if (sliding) await sliding.close();

  const loading = await this.loadingController.create({
    message: nuevoEstatus === 1 ? 'Activando servicio...' : 'Inactivando servicio...',
    spinner: 'crescent',
    cssClass: 'custom-loading'
  });
  await loading.present();

  try {
    await firstValueFrom(
      this.api.patch<any>(`servicios/${servicio.ServID}/estatus`, { estatus: nuevoEstatus })
    );

    // Update UI local
    servicio.estatus = nuevoEstatus;

    const toast = await this.toastController.create({
      message: nuevoEstatus === 1 ? 'Servicio activado' : 'Servicio inactivado',
      duration: 1400,
      position: 'bottom'
    });
    await toast.present();

  } catch (e) {
    const toast = await this.toastController.create({
      message: 'No se pudo actualizar el estatus del servicio',
      duration: 1600,
      position: 'bottom'
    });
    await toast.present();
  } finally {
    loading.dismiss();
  }
}


async abrirEditarServicio(servicio: any) {

  const payload = {
    id: Number(servicio?.ServID ?? 0),
    nombre: String(servicio?.ScType ?? ''),
    costo: Number(servicio?.Precio ?? 0),
  };

  console.log('[EDITAR SERVICIO] payload ->', payload);

  const modal = await this.modalCtrl.create({
    component: EditarServicioComponent,
    componentProps: payload,
    breakpoints: [0, 0.5, 0.9],
    initialBreakpoint: 0.5
  });

  await modal.present();
  modal.onDidDismiss().then(({ data }) => {
  if (data) {
    // Reemplazar el servicio editado en el array
    const idx = this.servicios.findIndex(s => s.ServID === data.ServID);
    if (idx !== -1) {
      this.servicios[idx] = data;
    }
  }
});
}


}
