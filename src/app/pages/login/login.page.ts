import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';

import {
  IonContent,IonIcon,
  IonItem,IonCard,IonCardContent,IonLabel,
  IonInput,
  IonButton,
  IonSpinner,
} from '@ionic/angular/standalone';

import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,IonCard,IonCardContent,IonLabel,
    FormsModule,IonIcon,
    IonContent,
    IonItem,
    IonInput,
    IonButton,
    IonSpinner,
  ],
})
export class LoginPage {
  email = '';
  password = '';
  loading = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    console.log('[LOGIN] init (standalone ion-input)');
  }

  async onLogin() {
    console.log('[LOGIN] onLogin', { email: this.email });

    if (!this.email || !this.password) {
      const t = await this.toastCtrl.create({
        message: 'Ingresa email y contraseña',
        duration: 1800,
        position: 'top',
      });
      await t.present();
      return;
    }

    try {
      this.loading = true;

      console.log('[LOGIN] calling auth.login...');
      await this.auth.login(this.email.trim(), this.password);
      console.log('[LOGIN] auth.login OK');

      await this.router.navigateByUrl('/tabs/tab1', { replaceUrl: true });
      console.log('[LOGIN] navigate OK');

    } catch (e: any) {
      console.log('[LOGIN] ERROR', e);

      const t = await this.toastCtrl.create({
        message: e?.message || 'Error de login',
        duration: 2200,
        position: 'top',
      });
      await t.present();
    } finally {
      this.loading = false;
      console.log('[LOGIN] loading false');
    }
  }
}
