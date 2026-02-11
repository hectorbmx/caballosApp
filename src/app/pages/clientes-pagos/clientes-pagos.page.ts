import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {  LoadingController,IonHeader,IonToolbar,IonButtons,IonBackButton,IonTitle,IonContent,IonRefresher,IonRefresherContent } from '@ionic/angular/standalone';
import { firstValueFrom } from 'rxjs';

// import { ApiService } from 'src/app/core/services/api';
import { ApiService } from 'src/app/services/api.service';

// Ajusta si ya lo tienes en otro archivo
export interface Pago {
  id: number;
  ClienteID: number;
  cantidad: number | string;
  notas: string | null;
  fecha_registro: string;
}

@Component({
  selector: 'app-clientes-pagos',
  standalone: true,
  imports: [ CommonModule,IonHeader,IonToolbar,IonButtons,IonBackButton,IonTitle,IonContent,IonRefresher,IonRefresherContent],
  templateUrl: './clientes-pagos.page.html',
  styleUrls: ['./clientes-pagos.page.scss'],
})
export class ClientesPagosPage {

  clienteId = 0;
  clienteNombre = 'Cliente';

  pagos: Pago[] = [];
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private loadingCtrl: LoadingController,
  ) {}

  ionViewWillEnter() {
    const nav = window.history.state;
    this.clienteNombre = nav?.clienteNombre || 'Cliente';

    this.clienteId = Number(this.route.snapshot.paramMap.get('clienteId')) || 0;

    this.cargarPagos();
  }

  async cargarPagos() {
    if (!this.clienteId) return;

    this.loading = true;

    const loading = await this.loadingCtrl.create({
      message: 'Cargando pagos...',
      spinner: 'crescent',
    });
    await loading.present();

    try {
      const resp = await firstValueFrom(this.api.getPagosCliente(this.clienteId));

      if (resp?.ok) {
        this.pagos = (resp.data ?? []) as Pago[];
      } else {
        this.pagos = [];
      }
    } catch (error) {
      console.error('❌ Error cargando pagos:', error);
      this.pagos = [];
    } finally {
      this.loading = false;
      await loading.dismiss();
    }
  }

  // opcional: si quieres refresco manual
  async refrescar(ev: any) {
    await this.cargarPagos();
    ev.target.complete();
  }

  // helper: convertir "5500.00" => 5500 para el pipe number
  toNumber(val: any): number {
    const n = Number(val);
    return Number.isFinite(n) ? n : 0;
  }
}
