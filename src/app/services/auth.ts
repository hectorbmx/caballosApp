import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom,timeout } from 'rxjs';
import { environment } from 'src/environments/environment';
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // Ajusta si tu API corre en otro host/puerto
  // private baseUrl = 'http://127.0.0.1:8000/api';
  private baseUrl = environment.apiUrl;
  
  private tokenKey = 'auth_token';
  private userKey = 'auth_user';

  constructor(private http: HttpClient) {}

  async login(email: string, password: string): Promise<{ token: string; user: any }> {
  console.log('[AUTH] baseUrl:', this.baseUrl);

    const url = `${this.baseUrl}/login`;

    const res: any = await firstValueFrom(
      this.http.post(url, { email, password }).pipe(timeout(5000))
    );

    if (!res?.ok || !res?.token) {
      throw new Error(res?.message || 'Login inválido');
    }

    localStorage.setItem(this.tokenKey, res.token);
    if (res.user) localStorage.setItem(this.userKey, JSON.stringify(res.user));

    return { token: res.token, user: res.user };
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getUser(): any | null {
    const raw = localStorage.getItem(this.userKey);
    return raw ? JSON.parse(raw) : null;
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }
}
