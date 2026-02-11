import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonSpinner, IonBadge, IonItem, IonLabel, IonSelect, IonSelectOption
} from '@ionic/angular/standalone';

import { ApiService } from 'src/app/services/api.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-servicio-detalle',
  templateUrl: './servicio-detalle.page.html',
  styleUrls: ['./servicio-detalle.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
    IonSpinner, IonBadge, IonItem, IonLabel, IonSelect, IonSelectOption
  ]
})
export class ServicioDetallePage implements OnInit {

  servId!: number;

  isLoading = true;
  detalle: any = null;

  year: number = new Date().getFullYear();
  month: number = new Date().getMonth() + 1;

  years: number[] = [];
  months = [
    { value: 1, label: 'Enero' }, { value: 2, label: 'Febrero' }, { value: 3, label: 'Marzo' },
    { value: 4, label: 'Abril' }, { value: 5, label: 'Mayo' }, { value: 6, label: 'Junio' },
    { value: 7, label: 'Julio' }, { value: 8, label: 'Agosto' }, { value: 9, label: 'Septiembre' },
    { value: 10, label: 'Octubre' }, { value: 11, label: 'Noviembre' }, { value: 12, label: 'Diciembre' },
  ];

  constructor(
    private route: ActivatedRoute,
    private api: ApiService
  ) {}

  get monthLabel(): string {
    return this.months.find(m => m.value === this.month)?.label ?? `Mes ${this.month}`;
  }

  ngOnInit() {
    this.servId = Number(this.route.snapshot.paramMap.get('id'));

    // últimos 5 años (ajusta si quieres)
    const current = new Date().getFullYear();
    this.years = Array.from({ length: 6 }, (_, i) => current - i);

    this.cargarDetalle();
  }

  async cargarDetalle() {
    this.isLoading = true;
    try {
      const res = await firstValueFrom(
        this.api.get<any>(`servicios/${this.servId}/detalle?year=${this.year}&month=${this.month}`)
      );
      // res.data trae: { servicio, stats }
      this.detalle = res.data;
    } finally {
      this.isLoading = false;
    }
  }
}
