import { Component, OnInit,Input } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar,IonBadge,IonItemOption,
  IonList, IonItem, IonLabel, IonSpinner, IonIcon,IonItemSliding,IonItemOptions,IonInput,
  IonRefresher, IonRefresherContent,ToastController,LoadingController,IonButtons,IonButton,IonFooter
} from '@ionic/angular/standalone';
import { ApiService } from 'src/app/services/api.service';


@Component({
  selector: 'app-editar-servicio',
  templateUrl: './editar-servicio.component.html',
  styleUrls: ['./editar-servicio.component.scss'],
    imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar,IonItemOption,
    IonList, IonItem, IonLabel, IonSpinner, IonIcon,IonBadge,FormsModule,CommonModule,
    IonRefresher, IonRefresherContent,IonItemSliding,IonItemOptions,
     EditarServicioComponent,IonButtons,IonButton,IonInput,IonFooter
  ],
})
export class EditarServicioComponent  implements OnInit {
 @Input() servicio!: any;
   @Input() id!: number;
  @Input() nombre!: string;
  @Input() costo!: number;

  constructor(
    private modalCtrl: ModalController,
    private api: ApiService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) { }

  ngOnInit() {
    console.log('[EDITAR SERVICIO MODAL] recibido ->',{
      id:this.id,
      nombre: this.nombre,
      costo: this.costo,
    })
  }
  cerrar(){
    this.modalCtrl.dismiss();
  }

  async guardar() {
  const payload = {
    ScType: this.nombre,
    Precio: this.costo
  };

  console.log('[EDITAR SERVICIO] enviando ->', payload);

  const loading = await this.loadingCtrl.create({
    message: 'Guardando cambios...'
  });
  await loading.present();

  this.api.patch<any>(`servicios/${this.id}`, payload).subscribe({
    next: async (res) => {
      await loading.dismiss();

      if (res?.ok) {
        const toast = await this.toastCtrl.create({
          message: 'Servicio actualizado',
          duration: 2000,
          color: 'success'
        });
        await toast.present();

        // Cerramos modal y regresamos el servicio actualizado
        this.modalCtrl.dismiss(res.data);
      }
    },
    error: async (err) => {
      await loading.dismiss();
      console.error('[EDITAR SERVICIO] error', err);

      const toast = await this.toastCtrl.create({
        message: 'Error al guardar el servicio',
        duration: 2500,
        color: 'danger'
      });
      await toast.present();
    }
  });
}


}
