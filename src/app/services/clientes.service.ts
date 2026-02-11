import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ClientesService {
  constructor(private api: ApiService) {}

  buscarClientes(params: { q: string; page?: number; per_page?: number }): Observable<any> {
    // AJUSTA 'clientes' al path real que ya usas en Tab1
    return this.api.get<any>('clientes', {
      q: params.q,
      page: params.page ?? 1,
      per_page: params.per_page ?? 20,
    });
  }
}
