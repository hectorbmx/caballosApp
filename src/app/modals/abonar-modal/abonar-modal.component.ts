import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  ModalController,
  IonHeader, IonToolbar, IonButtons, IonButton, IonIcon, IonTitle,
  IonContent, IonItem, IonLabel, IonInput, IonTextarea
} from '@ionic/angular/standalone';

export type AbonarModalResult = {
  cantidad: number;
  notas: string | null;
};

@Component({
  selector: 'app-abonar-modal',
  standalone: true,
  templateUrl: './abonar-modal.component.html',
  styleUrls: ['./abonar-modal.component.scss'],
  imports: [
    CommonModule,
    FormsModule,

    IonHeader, IonToolbar, IonButtons, IonButton, IonIcon, IonTitle,
    IonContent, IonItem, IonLabel, IonInput, IonTextarea,
  ],
})
export class AbonarModalComponent {
  @ViewChild('cantidadInput', { read: IonInput }) cantidadInput!: IonInput;

  @Input() clienteNombre: string = '';
  @Input() deudaActual: number | null = null; // mock por ahora, pero útil para UI

  cantidad: string = '';
  notas: string = '';

  constructor(private modalCtrl: ModalController) {}

  get cantidadNum(): number {
    const n = Number(this.cantidad);
    return Number.isFinite(n) ? n : 0;
  }

  get puedeConfirmar(): boolean {
    return this.cantidadNum > 0;
  }

  cerrar() {
    this.modalCtrl.dismiss(null, 'cancel');
  }

  confirmar() {
    if (!this.puedeConfirmar) return;

    const result: AbonarModalResult = {
      cantidad: this.cantidadNum,
      notas: this.notas?.trim() ? this.notas.trim() : null,
    };

    this.modalCtrl.dismiss(result, 'confirm');
  }
   ionViewDidEnter() {
    // pequeño delay para Android / sheet modal
    setTimeout(() => {
      this.cantidadInput?.setFocus();
    }, 250);
  }
}
