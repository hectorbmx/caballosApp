import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ModalController  } from '@ionic/angular/standalone';

import { ModalCuentaNuevaComponent } from 'src/app/modals/modal-cuenta-nueva/modal-cuenta-nueva.component';


import {
  IonContent, IonHeader, IonTitle, IonToolbar,IonBackButton,IonButtons,
  IonCard, IonCardContent, IonButton, IonIcon,
  IonList, IonItem, IonLabel, IonSpinner,IonFooter
} from '@ionic/angular/standalone';
import { ApiService,CuentaCliente,CuentasCliente } from 'src/app/services/api.service';

@Component({
  selector: 'app-clientes-cuentas',
  templateUrl: './clientes-cuentas.page.html',
  styleUrls: ['./clientes-cuentas.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent, IonHeader, IonTitle, IonToolbar,IonBackButton,IonButtons,
    IonCard, IonCardContent, IonButton, IonIcon,IonFooter,
    IonList, IonItem, IonLabel, IonSpinner,ModalCuentaNuevaComponent
  ],
  providers: [ModalController]
})
export class ClientesCuentasPage implements OnInit {

  private modalCtrl = inject(ModalController);
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);

  clienteId!: number;
  clienteNombre = '';

  loadingSaldo = true;
  loadingCuentas = true;

  saldo: number = 0;
  cuentas: CuentasCliente[] = [];

  errorSaldo = '';
  errorCuentas = '';

  ngOnInit() {
    this.route.queryParamMap.subscribe(params => {
      const idParam = params.get('clienteId');
      this.clienteId = idParam ? Number(idParam) : 0;
      this.clienteNombre = params.get('clienteNombre') ?? '';

      if (!this.clienteId) {
        this.loadingSaldo = false;
        this.loadingCuentas = false;
        this.errorCuentas = 'clienteId inválido o no enviado.';
        return;
      }

      this.cargarSaldo();
      this.cargarCuentas();
    });
  }

  cargarSaldo() {
    this.loadingSaldo = true;
    this.errorSaldo = '';

    // endpoint existente: /clientes/{id}/cuenta
    
    this.api.getCuentaCliente(this.clienteId).subscribe({
      next: (res: any) => {
        if (!res?.ok) {
          this.saldo = 0;
          this.errorSaldo = res?.message ?? 'No se pudo cargar el saldo.';
          this.loadingSaldo = false;
          return;
        }

        // Ajusta aquí el campo real que te regresa el backend
        // Ej: res.data.saldo / res.data.Saldo / res.data.SALDO, etc.
        const raw = res.data?.saldo ?? res.data?.Saldo ?? res.data?.SALDO ?? 0;
        this.saldo = Number(raw) || 0;

        this.loadingSaldo = false;
      },
      error: (err) => {
        this.saldo = 0;
        this.loadingSaldo = false;
        this.errorSaldo = err?.error?.message ?? 'Error al cargar saldo.';
      }
    });
  }

  cargarCuentas() {
    this.loadingCuentas = true;
    this.errorCuentas = '';

    this.api.getCuentasClientes(this.clienteId).subscribe({
      next: (res: any) => {
        if (!res?.ok) {
          this.cuentas = [];
          this.errorCuentas = res?.message ?? 'No se pudieron cargar las cuentas.';
          this.loadingCuentas = false;
          return;
        }

        this.cuentas = res.data ?? [];
        this.loadingCuentas = false;
      },
      error: (err) => {
        this.cuentas = [];
        this.loadingCuentas = false;

        if (err?.status === 404) {
          this.errorCuentas = err?.error?.message ?? 'No hay cuentas para este cliente.';
          return;
        }

        this.errorCuentas = 'Error de red o servidor al cargar cuentas.';
      }
    });
  }

  get saldoClass() {
    if (this.saldo > 0) return 'saldo-deuda';
    if (this.saldo < 0) return 'saldo-favor';
    return 'saldo-cero';
  }

async onAgregarCuenta() {
  const modal = await this.modalCtrl.create({
    component: ModalCuentaNuevaComponent,
    componentProps: {
      clienteId: this.clienteId,
      clienteNombre: this.clienteNombre,
    },
    breakpoints: [0, 0.6, 0.9],
    initialBreakpoint: 0.9,
    backdropDismiss: true,
  });

  await modal.present();

  const { data, role } = await modal.onWillDismiss();
  if (role === 'created') {
    // cuando creemos la cuenta, recargamos:
    this.cargarSaldo();
    this.cargarCuentas();
  }
}

  // Helpers opcionales si tus campos vienen como string con comas, etc.
  toNumber(val: any): number {
    return Number(String(val).replace(/,/g, '')) || 0;
  }
}
