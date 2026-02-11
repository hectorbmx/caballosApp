import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
  IonBackButton, IonCard, IonCardHeader, IonCardTitle,
  IonCardSubtitle, IonCardContent, IonList, IonItem,
  IonLabel, IonSpinner, IonIcon, IonBadge
} from '@ionic/angular/standalone';
import { ApiService } from '../../services/api.service';
import { addIcons } from 'ionicons';
import { 
  calendarOutline, cashOutline, documentTextOutline,
  medkitOutline, pawOutline, keyOutline, timeOutline, chevronForward, searchOutline } from 'ionicons/icons';

interface Caballo {
  CaballoID: number;
  Nombre: string;
  Color?: string;
  Raza?: string;
  Sexo?: string;
  FNacimiento?: string;
  ClienteID?: number;
}

interface ServicioRealizado {
  realizado_id: number;
  caballo_id: number;
  servicio_id: number;
  servicio_nombre: string;
  cantidad: number;
  costo: number;
  fecha_servicio: string;
  fecha_registro: string;
  notas?: string;
}

@Component({
  selector: 'app-caballo-detalle',
  templateUrl: './caballo-detalle.page.html',
  styleUrls: ['./caballo-detalle.page.scss'],
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
    IonBackButton, IonCard, IonCardHeader, IonCardTitle,
    IonCardSubtitle, IonCardContent, IonList, IonItem,
    IonLabel, IonSpinner, IonIcon, IonBadge,
    CommonModule, FormsModule
  ]
})
export class CaballoDetallePage implements OnInit {

  caballo: Caballo | null = null;
  caballoId: number = 0;
  servicios: ServicioRealizado[] = [];
  
  isLoading: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService
  ) {
    addIcons({keyOutline,chevronForward,searchOutline,calendarOutline,documentTextOutline,timeOutline,medkitOutline,cashOutline,pawOutline});
  }

  ngOnInit() {
  }

  ionViewWillEnter() {
    // Obtener ID del caballo de la ruta
    this.caballoId = Number(this.route.snapshot.paramMap.get('id'));
    
    // Obtener datos del caballo del state
    const nav = window.history.state;
    this.caballo = nav?.caballo || null;
    
    console.log('[CABALLO DETALLE]', {
      id: this.caballoId,
      caballo: this.caballo
    });

    // Cargar servicios
    this.cargarServicios();
  }

  // ============================================
  // 📋 CARGAR SERVICIOS DEL CABALLO
  // ============================================
  
  cargarServicios() {
    this.isLoading = true;

    this.api.getServiciosCaballo(this.caballoId).subscribe({
      next: (resp) => {
        if (resp.ok) {
          this.servicios = resp.data || [];
          console.log('[SERVICIOS CARGADOS]', this.servicios);
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('[ERROR SERVICIOS]', err);
        this.isLoading = false;
      }
    });
  }

  // ============================================
  // 💰 CALCULAR TOTALES
  // ============================================
  
  get totalServicios(): number {
    return this.servicios.length;
  }

  get costoTotal(): number {
    return this.servicios.reduce((total, servicio) => {
      const costo = Number(servicio.costo) || 0;
      return total + costo;
    }, 0);
  }

  // ============================================
  // 🔧 UTILIDADES
  // ============================================
  
  formatearMoneda(valor: number): string {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(valor);
  }

  formatearFecha(fecha: string): string {
    if (!fecha) return '-';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  trackByRealizadoId(index: number, item: ServicioRealizado): number {
    return item.realizado_id;
  }
}