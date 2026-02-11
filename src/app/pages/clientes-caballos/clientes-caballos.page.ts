// ============================================
// 📄 clientes-caballos.page.ts - VERSIÓN COMPLETA CORREGIDA
// ============================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar,IonLabel,IonList,IonIcon ,IonItem,IonButtons,IonBackButton,IonCheckbox,IonFooter,IonButton} from '@ionic/angular/standalone';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Router } from '@angular/router';
import { ModalController,ToastController,LoadingController  } from '@ionic/angular/standalone';
import { AbonarModalComponent,AbonarModalResult } from 'src/app/modals/abonar-modal/abonar-modal.component';
import { firstValueFrom } from 'rxjs';

interface CaballoSeleccionado {
  CaballoID: number;
  Nombre: string;
  
}

@Component({
  selector: 'app-clientes-caballos',
  templateUrl: './clientes-caballos.page.html',
  styleUrls: ['./clientes-caballos.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule,IonIcon,IonList,IonItem,IonLabel,IonButtons,IonBackButton,IonCheckbox,IonFooter,IonButton]
})
export class ClientesCaballosPage implements OnInit {

  deudaMock = 12450;
  ultimoPagoMock = 5500;

  clienteNombre = 'Cliente';
  clienteId: number = 0; // 👈 AGREGAR ESTA PROPIEDAD
  caballos: any[] = [];
  caballosSeleccionados: CaballoSeleccionado[] = [];
  cuentaLoading = false;

  saldo: number = 0;  
  totalCargos: number = 0;
  totalPagos: number = 0;
  ultimoPago: string | null = null;


  irPagosCliente() {
  if (!this.clienteId) return;

  this.router.navigate([`/clientes-pagos/${this.clienteId}`], {
    state: {
      clienteNombre: this.clienteNombre,
    },
  });
}
  constructor(
    private modalCtrl: ModalController,
    private route: ActivatedRoute,
    private api: ApiService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,


  ) { }

  ngOnInit() {
  }
  

ionViewWillEnter() {
  const nav = window.history.state;
  this.clienteNombre = nav.clienteNombre || 'Cliente';
  console.log('[NAVEGACION]', nav);

  // 1) Primero clienteId
  this.clienteId = Number(this.route.snapshot.paramMap.get('clienteId'));
  console.log('[CLIENTE_ID]', this.clienteId);

  // 2) Luego ya puedes cargar cuenta
  this.cargarCuentaCliente();

  // 3) Y luego caballos
  this.api.get<any>(`clientes/${this.clienteId}/caballos`).subscribe({
    next: (resp) => {
      this.caballos = resp.data ?? [];
      console.log('[CABALLOS]', resp);
    },
  });
}


  toggleCaballo(caballo: any, checked: boolean) {
    const caballoId = caballo.CaballoID;
    const nombreCaballo = caballo.Nombre ?? `Caballo #${caballoId}`;

    if (checked) {
      const yaExiste = this.caballosSeleccionados.some(
        (caballoSeleccionado) => caballoSeleccionado.CaballoID === caballoId
      );

      if (!yaExiste) {
        this.caballosSeleccionados.push({
          CaballoID: caballoId,
          Nombre: nombreCaballo,
        });
      }
    } else {
      this.caballosSeleccionados = this.caballosSeleccionados.filter(
        (caballoSeleccionado) => caballoSeleccionado.CaballoID !== caballoId
      );
    }

    console.log('[SELECCIONADOS]', this.caballosSeleccionados);
  }

  irAsignarServicios() {
    console.log('[NAVEGANDO CON]', {
      caballos: this.caballosSeleccionados,
      clienteId: this.clienteId // 👈 VERIFICAR QUE SE ENVÍE
    });
    
    this.router.navigate(
      ['/asignar-servicios'],
      { 
        state: { 
          caballosSeleccionados: this.caballosSeleccionados,
          clienteId: this.clienteId // 👈 PASAR EL clienteId
        } 
      }
    );
  }

  
verDetalleCaballo(caballo: any) {
  this.router.navigate(['/caballo-detalle', caballo.CaballoID], {
    state: { caballo }
  });
}

async mostrarToast(
  mensaje: string,
  color: 'success' | 'warning' | 'danger' | 'primary' = 'primary',
  duration: number = 2000
) {
  const toast = await this.toastCtrl.create({
    message: mensaje,
    color,
    duration,
    position: 'bottom',
  });

  await toast.present();
}

async abrirModalAbonar() {
  const modal = await this.modalCtrl.create({
    component: AbonarModalComponent,
     mode: 'md',
    breakpoints: [0, 0.5, 0.9],
    initialBreakpoint: 0.5,
    componentProps: {
      clienteNombre: this.clienteNombre,
      deudaActual: this.deudaMock,
    },
  });

  await modal.present();

  const { data, role } = await modal.onWillDismiss<AbonarModalResult>();
  if (role !== 'confirm' || !data) return;

  // 1) construir payload
  const payload = {
    ClienteID: this.clienteId,
    cantidad: data.cantidad,
    notas: data.notas ?? null,
  };

  // 2) loading
  const loading = await this.loadingCtrl.create({ message: 'Registrando pago...' });
  await loading.present();

  try {
    // 3) POST /pagos
    const res = await firstValueFrom(this.api.registrarPagoCliente(payload));

    if (!res?.ok) {
      const t = await this.toastCtrl.create({
        message: res?.message || 'No se pudo registrar el pago.',
        duration: 1800,
        position: 'bottom',
      });
      await t.present();
      return;
    }

    // 4) UI feedback
    const toast = await this.toastCtrl.create({
      message: res?.message || 'Pago registrado.',
      duration: 1500,
      position: 'bottom',
      color: 'success',
    });
    await toast.present();

    // 5) (por ahora mock) refrescar card
    this.deudaMock = Math.max(0, (this.deudaMock || 0) - data.cantidad);
    this.ultimoPagoMock = data.cantidad;

    // 6) si luego quieres, aquí puedes recargar cuenta/pagos reales:
    // await this.cargarResumenCuenta();

  } catch (err: any) {
    const msg = err?.error?.message || 'Error de red o servidor.';
    const t = await this.toastCtrl.create({
      message: msg,
      duration: 2000,
      position: 'bottom',
    });
    await t.present();
  } finally {
    await loading.dismiss();
  }
}
async confirmarAbonoDesdeModal(cantidad: number, notas?: string | null) {
  const loading = await this.loadingCtrl.create({
    message: 'Registrando pago...',
    spinner: 'crescent'
  });
  await loading.present();

  try {
    const response = await this.api.registrarPagoCliente({
      ClienteID: this.clienteId,      // este ya lo tienes por ruta
      cantidad: cantidad,
      notas: notas ?? null,
    }).toPromise();

    await loading.dismiss();

    if (response?.ok) {
      await this.mostrarToast('✅ Pago registrado', 'success', 2000);

      // Por ahora mock update del card (luego lo haremos real)
      this.deudaMock = Math.max(0, (this.deudaMock || 0) - cantidad);
      this.ultimoPagoMock = cantidad;

      return;
    }

    await this.mostrarToast(response?.message || 'No se pudo registrar el pago', 'danger', 2500);

  } catch (error) {
    console.error('❌ Error registrando pago:', error);
    await loading.dismiss();
    await this.mostrarToast('Error al registrar pago', 'danger', 2500);
  }
}
async cargarCuentaCliente() {
  console.log('[CUENTA] clienteId:', this.clienteId);

  if (!this.clienteId) return;

  this.cuentaLoading = true;

  try {
    const resp = await firstValueFrom(this.api.getCuentaCliente(this.clienteId));
    console.log('[CUENTA] resp:', resp);

    if (resp?.ok && resp.data) {
      this.saldo = Number(resp.data.saldo) || 0;
      this.totalCargos = Number(resp.data.total_cargos) || 0;
      this.totalPagos = Number(resp.data.total_pagos) || 0;
      this.ultimoPago = resp.data.ultimo_pago ?? null;
      return;
    }

    this.saldo = 0;
    this.ultimoPago = null;

  } catch (error) {
    console.error('❌ Error cargando cuenta cliente:', error);
    this.saldo = 0;
    this.ultimoPago = null;
  } finally {
    this.cuentaLoading = false;
  }
}
}