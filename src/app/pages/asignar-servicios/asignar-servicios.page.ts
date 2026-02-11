// ============================================
// 📄 asignar-servicios.page.ts
// ============================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton,
  IonButtons, IonBackButton, IonList, IonItem, IonLabel,
  IonSearchbar, IonIcon, IonSpinner, IonBadge, IonFooter,
  IonDatetimeButton, IonModal, IonDatetime,
  ToastController, LoadingController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  searchOutline, addCircleOutline, closeCircleOutline,
  checkmarkCircleOutline, trashOutline
} from 'ionicons/icons';
import { ApiService } from 'src/app/services/api.service';
import { firstValueFrom } from 'rxjs';

interface Caballo {
  CaballoID: number;
  Nombre: string;
}

interface Servicio {
  ServID: number;
  ScType: string;
  Precio: number;
}

interface ServicioAsignado extends Servicio {
  tempId?: string;
}

@Component({
  selector: 'app-asignar-servicios',
  templateUrl: './asignar-servicios.page.html',
  styleUrls: ['./asignar-servicios.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonButton,
    IonDatetimeButton, IonDatetime,
    IonButtons, IonBackButton, IonList, IonItem, IonLabel,
    IonModal, IonSearchbar, IonIcon, IonSpinner, IonBadge, IonFooter,
    CommonModule, FormsModule
  ]
})
export class AsignarServiciosPage implements OnInit {

  caballosSeleccionados: Caballo[] = [];
  clienteId: number = 0;

  // Búsqueda
  searchQuery: string = '';
  isSearching: boolean = false;
  serviciosEncontrados: Servicio[] = [];

  /**
   * IMPORTANTE:
   * Para ion-datetime (presentation="date") usa YYYY-MM-DD
   */
  fechaServicio: string = this.todayYmd();

  // Servicios asignados
  serviciosAsignados: ServicioAsignado[] = [];
  isSaving: boolean = false;

  constructor(
    private api: ApiService,
    private router: Router,
    private toastController: ToastController,
    private loadingController: LoadingController,
  ) {
    addIcons({
      searchOutline,
      addCircleOutline,
      closeCircleOutline,
      checkmarkCircleOutline,
      trashOutline
    });
  }

  ngOnInit() {
    // Inicializa (siempre) la fecha por defecto (hoy).
    this.fechaServicio = this.todayYmd();
  }

  ionViewWillEnter() {
    // Aquí es donde realmente tomamos el state (al entrar a la página)
    this.readNavState();

    console.log('[CABALLOS RECIBIDOS]', this.caballosSeleccionados);
    console.log('[CLIENTE ID]', this.clienteId);
  }

  // ============================================
  // ✅ State navigation
  // ============================================
  private readNavState() {
    // getCurrentNavigation solo sirve al navegar; si refrescas, viene null.
    const nav = this.router.getCurrentNavigation();
    const state = (nav?.extras?.state as any) ?? (history.state as any) ?? {};

    this.caballosSeleccionados = Array.isArray(state.caballosSeleccionados)
      ? state.caballosSeleccionados
      : [];

    this.clienteId = Number(state.clienteId ?? 0) || 0;
  }

  // ============================================
  // 🔍 BÚSQUEDA DE SERVICIOS
  // ============================================
  async buscarServicios(event?: any) {
    const query = (event?.target?.value ?? this.searchQuery ?? '').toString().trim();

    if (query.length < 2) {
      this.serviciosEncontrados = [];
      return;
    }

    this.isSearching = true;

    try {
      const response: any = await firstValueFrom(this.api.buscarServicios(query));

      if (response?.ok) {
        this.serviciosEncontrados = response.data ?? [];
      } else {
        this.serviciosEncontrados = [];
      }
    } catch (error) {
      console.error('Error buscando servicios:', error);
      this.serviciosEncontrados = [];
      await this.mostrarToast('Error al buscar servicios', 'danger');
    } finally {
      this.isSearching = false;
    }
  }

  limpiarBusqueda() {
    this.searchQuery = '';
    this.serviciosEncontrados = [];
  }

  // ============================================
  // ➕ AGREGAR SERVICIO
  // ============================================
  agregarServicio(servicio: Servicio) {
    const yaExiste = this.serviciosAsignados.some(s => s.ServID === servicio.ServID);

    if (yaExiste) {
      this.mostrarToast('Este servicio ya está en la lista', 'warning');
      return;
    }

    const servicioConId: ServicioAsignado = {
      ...servicio,
      tempId: `temp_${Date.now()}_${servicio.ServID}`
    };

    this.serviciosAsignados.push(servicioConId);
    this.mostrarToast(`"${servicio.ScType}" agregado`, 'success');
    this.limpiarBusqueda();
  }

  eliminarServicio(index: number) {
    const servicio = this.serviciosAsignados[index];
    this.serviciosAsignados.splice(index, 1);
    this.mostrarToast(`"${servicio?.ScType ?? 'Servicio'}" eliminado`, 'medium');
  }

  // ============================================
  // 💾 GUARDAR ASIGNACIÓN
  // ============================================
  async guardarAsignacion() {
    if (this.serviciosAsignados.length === 0) {
      await this.mostrarToast('No hay servicios para asignar', 'warning');
      return;
    }

    if (this.caballosSeleccionados.length === 0) {
      await this.mostrarToast('No hay caballos seleccionados', 'warning');
      return;
    }

    // Normaliza fecha al guardar
    const fecha = this.normalizeDate(this.fechaServicio);
    if (!fecha) {
      await this.mostrarToast('Selecciona una fecha válida', 'warning');
      return;
    }

    const totalInserts = this.caballosSeleccionados.length * this.serviciosAsignados.length;

    const loading = await this.loadingController.create({
      message: `Asignando servicios...<br><small>0 de ${totalInserts}</small>`,
      spinner: 'crescent'
    });
    await loading.present();

    this.isSaving = true;

    try {
      const caballoIds = this.caballosSeleccionados.map(c => c.CaballoID);

      let completados = 0;

      for (const caballoId of caballoIds) {
        for (const servicio of this.serviciosAsignados) {
          try {
            const response: any = await firstValueFrom(
              this.api.asignarServicioACaballo(caballoId, {
                servicio_id: servicio.ServID,
                cantidad: 1,
                costo: servicio.Precio,
                fecha_servicio: fecha,
                notas: 'Asignación masiva'
              })
            );

            if (response?.ok) {
              completados++;

              loading.message = `
                <div class="loading-wrapper">
                  <div class="loading-title">Asignando servicios</div>
                  <div class="loading-subtitle">
                    <strong>${completados}</strong> de ${totalInserts}
                  </div>
                </div>
              `;
            }
          } catch (error) {
            console.error(`❌ Error asignando servicio ${servicio.ServID} a caballo ${caballoId}:`, error);
          }
        }
      }

      await loading.dismiss();

      if (completados === totalInserts) {
        await this.mostrarToast(`✅ ${completados} servicios asignados exitosamente`, 'success', 2500);
        this.serviciosAsignados = [];

        // Regresar
        setTimeout(() => {
          this.router.navigate([this.clienteId ? `/clientes-caballos/${this.clienteId}` : '/tabs/tab1']);
        }, 300);

      } else {
        await this.mostrarToast(`⚠️ Se asignaron ${completados} de ${totalInserts} servicios`, 'warning', 3000);
      }

    } catch (error) {
      console.error('❌ Error general:', error);
      await loading.dismiss();
      await this.mostrarToast('Error al guardar asignación', 'danger');
    } finally {
      this.isSaving = false;
    }
  }

  // ============================================
  // 🔧 UTILIDADES
  // ============================================
  estaAsignado(servicioId: number): boolean {
    return this.serviciosAsignados.some(s => s.ServID === servicioId);
  }

  get totalServicios(): number {
    return this.serviciosAsignados.reduce((sum, s) => sum + (Number(s.Precio) || 0), 0);
  }

  get costoTotal(): number {
    return this.totalServicios * this.caballosSeleccionados.length;
  }

  formatearMoneda(valor: number): string {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(valor);
  }

  trackByServId(index: number, item: Servicio): number {
    return item.ServID;
  }

  trackByTempId(index: number, item: ServicioAsignado): string {
    return item.tempId || `${item.ServID}`;
  }

  private todayYmd(): string {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  /**
   * ion-datetime puede devolver ISO completo; nos quedamos con YYYY-MM-DD
   */
  private normalizeDate(value: string | null | undefined): string {
    const v = (value ?? '').toString().trim();
    if (!v) return '';

    // Si ya viene YYYY-MM-DD, perfecto
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;

    // Si viene ISO: 2026-01-11T00:00:00.000Z
    if (v.length >= 10 && /^\d{4}-\d{2}-\d{2}/.test(v)) {
      return v.slice(0, 10);
    }

    return '';
  }

  async mostrarToast(message: string, color: string = 'primary', duration: number = 2000) {
    const toast = await this.toastController.create({
      message,
      duration,
      color,
      position: 'bottom',
      buttons: [{ text: '✕', role: 'cancel' }]
    });
    await toast.present();
  }
}
