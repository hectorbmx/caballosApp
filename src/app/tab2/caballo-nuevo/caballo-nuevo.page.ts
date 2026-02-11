import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientesService } from 'src/app/services/clientes.service';
import { ApiService } from 'src/app/services/api.service';
import { LoadingController, ToastController } from '@ionic/angular';
import { IonInput, IonDatetime } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { calendarOutline, saveOutline, checkmarkCircle, checkmarkCircleOutline, cameraOutline, closeCircle } from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { ViewChild, ElementRef } from '@angular/core';

import { IonContent, IonHeader, IonTitle, IonToolbar,IonButton,IonButtons,IonItem,IonLabel,IonDatetimeButton,
  IonBackButton,IonCard,IonCardContent,IonCardHeader,IonCardTitle,IonCardSubtitle,IonIcon,IonModal,
  IonList,IonSelectOption,IonSelect,IonFooter
 } from '@ionic/angular/standalone';
import { IonSearchbar, IonSpinner } from '@ionic/angular/standalone';
import { Router } from '@angular/router';

interface CaballoForm {
  Nombre: string | null;
  FNacimiento: string | null;
  Color: string | null;
  Sexo: string | null;
  Raza: string | null;
  Microchip: number | null;
  fotoChip: string | null;
  fechaRegistro: string | null;
}

@Component({
  selector: 'app-caballo-nuevo',
  templateUrl: './caballo-nuevo.page.html',
  styleUrls: ['./caballo-nuevo.page.scss'],
  standalone: true,
  imports: [IonContent,IonInput,IonDatetime, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule,IonItem,IonIcon,
    IonButton,IonButtons,IonBackButton,IonCard,IonCardContent,IonCardHeader,IonCardTitle,IonLabel,IonDatetimeButton,IonModal,
    IonCardSubtitle,IonList,IonSelectOption,IonSelect,IonFooter,IonSearchbar,IonSpinner ]
    
})

export class CaballoNuevoPage implements OnInit {
@ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

clientes: any[] = [];
clienteSeleccionado: any = null;
searchText = '';
searchTimer: any = null;
isSearching = false;
imagenPreview: string | null = null;
chipBlob: Blob | null = null;

form: CaballoForm = {
  Nombre: null,
  FNacimiento: null,
  Color: null,
  Sexo: null,
  Raza: null,
  Microchip: null,
  fotoChip: null,
  fechaRegistro: null
};

  constructor(
   private clientesService:ClientesService,
    private api: ApiService,
  private loadingCtrl: LoadingController,
  private toastCtrl: ToastController,
  private router: Router,
  
  ) {
      addIcons({closeCircle,checkmarkCircle,calendarOutline,cameraOutline,saveOutline,checkmarkCircleOutline});

   }

  ngOnInit(
    
  ) {
  }
async seleccionarImagen() {
  const isNative = Capacitor.isNativePlatform();

  if (!isNative) {
    this.fileInput?.nativeElement.click();
    return;
  }

  try {
    const image = await Camera.getPhoto({
      quality: 80,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt
    });

    const dataUrl = image.dataUrl ?? null;

    this.imagenPreview = dataUrl;
    this.form.fotoChip = null; // ya no guardamos base64 en DB
    this.chipBlob = dataUrl ? await fetch(dataUrl).then(r => r.blob()) : null;

  } catch (error) {
    console.error('Error seleccionando imagen', error);
  }
}

onClearSearch() {
  this.searchText = '';
  this.clientes = [];
  // opcional: si quieres mostrar “recientes” aquí llamas cargarClientes(true)
}

onSearch(event: any) {
  const value = (event?.target?.value ?? '').toString().trim();
  this.searchText = value;

  if (this.searchTimer) clearTimeout(this.searchTimer);

  this.searchTimer = setTimeout(() => {
    this.cargarClientes(true);
  }, 350);
}

cargarClientes(reset = false) {
  if (!this.searchText) {
    this.clientes = [];
    return;
  }

  this.isSearching = true;

  // reutiliza el MISMO endpoint que ya funciona
  this.clientesService.buscarClientes({ q: this.searchText, page: 1, per_page: 20 })
    .subscribe({
      next: (res) => {
        this.isSearching = false;
        this.clientes = res?.data ?? res ?? [];
      },
      error: (err) => {
        this.isSearching = false;
        console.error(err);
        this.clientes = [];
      }
    });
}

seleccionarCliente(c: any) {
  this.clienteSeleccionado = c;
  this.clientes = [];         // opcional: esconder resultados
  this.searchText = `${c.Nombre} ${c.AP ?? ''}`.trim();
}
async guardarCaballo() {

  if (!this.clienteSeleccionado?.ClienteID) {
    const t = await this.toastCtrl.create({
      message: 'Selecciona un cliente primero',
      duration: 2000,
      color: 'warning',
    });
    await t.present();
    return;
  }

  const fd = new FormData();

  // Obligatorio
  fd.append('ClienteID', String(this.clienteSeleccionado.ClienteID));

  // Opcionales (solo si vienen)
  if (this.form.Nombre) fd.append('Nombre', this.form.Nombre);
  if (this.form.FNacimiento) fd.append('FNacimiento', this.form.FNacimiento);

  if (this.form.Color) fd.append('Color', this.form.Color);
  if (this.form.Sexo) fd.append('Sexo', this.form.Sexo);
  if (this.form.Raza) fd.append('Raza', this.form.Raza);

if (this.form.Microchip !== null && this.form.Microchip !== undefined) {
  fd.append('Microchip', String(this.form.Microchip));
}

  if (this.form.fechaRegistro) fd.append('fechaRegistro', this.form.fechaRegistro);

  // Imagen: NO mandamos base64 en fotoChip (porque es VARCHAR 255)
  // Mandamos archivo como 'fotoChip'
  if (this.chipBlob) {
    fd.append('fotoChip', this.chipBlob, 'chip.jpg');
  }

  console.log('[CABALLO NUEVO] FormData ->', {
    ClienteID: this.clienteSeleccionado.ClienteID,
    Nombre: this.form.Nombre,
    FNacimiento: this.form.FNacimiento,
    Color: this.form.Color,
    Sexo: this.form.Sexo,
    Raza: this.form.Raza,
    Microchip: this.form.Microchip,
    fechaRegistro: this.form.fechaRegistro,
    fotoChip: this.chipBlob ? 'archivo adjunto' : null,
  });

  const loading = await this.loadingCtrl.create({ message: 'Guardando caballo...' });
  await loading.present();

  this.api.post<any>('caballos', fd).subscribe({
    next: async (res) => {
      await loading.dismiss();

      if (res?.ok) {
        const t = await this.toastCtrl.create({
          message: 'Caballo creado',
          duration: 2000,
          color: 'success',
        });
        await t.present();

        this.router.navigate(['/tabs/tab2']);
        return;
      }

      const t = await this.toastCtrl.create({
        message: res?.message || 'No se pudo crear el caballo',
        duration: 2500,
        color: 'danger',
      });
      await t.present();
    },
    error: async (err) => {
      await loading.dismiss();
      console.error('[CABALLO NUEVO] error', err);

      const t = await this.toastCtrl.create({
        message: err?.error?.message || 'Error al guardar',
        duration: 2500,
        color: 'danger',
      });
      await t.present();
    }
  });
}
limpiarCliente() {
  this.clienteSeleccionado = null;
  this.searchText = '';
  this.clientes = [];
}

onFileSelected(event: any) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    this.imagenPreview = reader.result as string;
    this.form.fotoChip = reader.result as string;
  };

  reader.readAsDataURL(file);
}

resetForm() {
  this.form = {
    Nombre: null,
    FNacimiento: null,
    Color: null,
    Sexo: null,
    Raza: null,
    Microchip: null,
    fotoChip: null,
    fechaRegistro: null
  };

  this.clienteSeleccionado = null;
  this.searchText = '';
  this.clientes = [];

  this.imagenPreview = null;
  this.chipBlob = null;
}

}
