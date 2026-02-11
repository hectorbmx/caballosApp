import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonHeader, IonToolbar, IonTitle, IonButtons,
  IonButton, IonIcon, IonContent, IonItem,
  IonLabel, IonInput, IonSpinner, IonList,
  ModalController
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import { closeCircleOutline, searchOutline, addCircleOutline } from 'ionicons/icons';

import { ApiService } from 'src/app/services/api.service';
import type {
  CuentaCortePreviewData,
  CuentaCortePreviewRow
} from 'src/app/services/api.service';

@Component({
  selector: 'app-modal-cuenta-nueva',
  templateUrl: './modal-cuenta-nueva.component.html',
  styleUrls: ['./modal-cuenta-nueva.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons,
    IonButton, IonIcon, IonContent, IonItem,
    IonLabel, IonInput, IonSpinner, IonList
  ],
})
export class ModalCuentaNuevaComponent {

  @Input() clienteId!: number;
  @Input() clienteNombre: string = '';

  fechaInicio = ''; // YYYY-MM-DD
  fechaFin = '';    // YYYY-MM-DD

  loadingPreview = false;
  loadingCrear = false;

  preview: CuentaCortePreviewData | null = null;
  errorMsg = '';

  constructor(
    private modalCtrl: ModalController,
    private api: ApiService
  ) {
    addIcons({ closeCircleOutline, searchOutline, addCircleOutline });
  }

  cerrar() {
    this.modalCtrl.dismiss(null, 'cancel');
  }

  get puedeBuscar(): boolean {
    return !!this.fechaInicio && !!this.fechaFin && this.fechaInicio <= this.fechaFin && !this.loadingPreview;
  }

  get puedeCrear(): boolean {
    return this.puedeBuscar && !!this.preview && (this.preview.totales?.serviciosCantidad ?? 0) > 0 && !this.loadingCrear;
  }

  // Botón Buscar (preview)
  buscar() {
    if (!this.puedeBuscar) return;

    this.loadingPreview = true;
    this.errorMsg = '';
    this.preview = null;

    this.api.getCuentasClientePreview(this.clienteId, this.fechaInicio, this.fechaFin).subscribe({
      next: (res: any) => {
        if (!res?.ok) {
          this.errorMsg = res?.message ?? 'No se pudo obtener el resumen.';
          this.loadingPreview = false;
          return;
        }

        // Si el backend manda strings en rows, normalizamos aquí por seguridad
        const data: CuentaCortePreviewData = res.data;
        data.rows = (data.rows ?? []).map((r: any) => ({
          ...r,
          serviciosCantidad: Number(r.serviciosCantidad) || 0,
          total: Number(r.total) || 0,
        })) as CuentaCortePreviewRow[];

        data.totales = {
          serviciosCantidad: Number(data.totales?.serviciosCantidad) || 0,
          total: Number(data.totales?.total) || 0,
        };

        this.preview = data;
        this.loadingPreview = false;
      },
      error: (err) => {
        this.loadingPreview = false;
        this.errorMsg = err?.error?.message ?? 'Error de red al buscar servicios.';
      }
    });
  }

  // Crear corte (POST)
  crearCorte() {
    if (!this.puedeCrear) return;

    this.loadingCrear = true;
    this.errorMsg = '';

    this.api.crearCuentaCliente(this.clienteId, {
      fechaInicio: this.fechaInicio,
      fechaFin: this.fechaFin
    }).subscribe({
      next: (res: any) => {
        if (!res?.ok) {
          this.errorMsg = res?.message ?? 'No se pudo crear la cuenta.';
          this.loadingCrear = false;
          return;
        }

        this.loadingCrear = false;
        // Cerramos y avisamos a la pantalla padre para recargar
        this.modalCtrl.dismiss(res.data ?? null, 'created');
      },
      error: (err) => {
        this.loadingCrear = false;
        this.errorMsg = err?.error?.message ?? 'Error al crear la cuenta.';
      }
    });
  }
}
