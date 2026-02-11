import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from './auth';

export interface PagoCreatePayload {
  ClienteID: number;
  cantidad: number;
  notas?: string | null;
}

export interface ApiResponse<T> {
  ok: boolean;
  message?: string;
  data?: T;
  count?: number;
  meta?: ApiMeta;     // ✅ necesario
  errors?: any;
}
export interface ApiMeta {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  q?: string;
}
export interface Caballo {
  CaballoID: number;
  ClienteID: number;
  Nombre: string;
  Color?: string | null;
  Raza?: string | null;
  estatus: number ;
  // campos extra del legacy
  // [key: string]: any;

  // campos del join
  cliente_id?: number;
  cliente_nombre?: string;
  cliente_apellido?: string;
}


export interface PagoRow {
  id: number;
  ClienteID: number;
  cantidad: string; // legacy viene como string "5500.00"
  notas: string | null;
  fecha_registro: string; // "YYYY-MM-DD HH:mm:ss"
}
export interface CuentaCliente {
  ClienteID: number;
  total_cargos: number;
  total_pagos: number;
  saldo: number;
  ultimo_pago: string | null;
}
export interface CuentasCliente{
  ClienteID: number;
  Costo: number | string;
  serviciosCantidad: number;
  fechaInicio: string;
  fechaFin: string;
  fechaCreacion: string;

}
export interface Pago {
  id: number;
  ClienteID: number;
  cantidad: number | string; // legacy viene como string
  notas: string | null;
  fecha_registro: string;
}
export interface CuentaCortePreviewRow {
  CaballoID: number;
  CaballoNombre: string;
  serviciosCantidad: number; // si backend lo manda como string, cámbialo a: number | string
  total: number;             // idem: number | string
}

export interface CuentaCortePreviewTotales {
  serviciosCantidad: number;
  total: number;
}

export interface CuentaCortePreviewData {
  clienteId: number;
  fechaInicio: string; // YYYY-MM-DD
  fechaFin: string;    // YYYY-MM-DD
  rows: CuentaCortePreviewRow[];
  totales: CuentaCortePreviewTotales;
}

export interface CrearCuentaCortePayload {
  fechaInicio: string; // YYYY-MM-DD
  fechaFin: string;    // YYYY-MM-DD
}

export interface Clubes{
  ClubID: number,
  Nombre: string,

}

@Injectable({ providedIn: 'root' })
export class ApiService {
    
  private baseUrl = environment.apiUrl; 

  constructor(
    private http: HttpClient,
    private auth: AuthService
  ) {}



  private buildHeaders(extra?: Record<string, string>): HttpHeaders {
    const token = this.auth.getToken(); // lo implementamos/confirmamos en AuthService
    let headers = new HttpHeaders({
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    });

    if (token) headers = headers.set('Authorization', `Bearer ${token}`);

    if (extra) {
      Object.entries(extra).forEach(([k, v]) => headers = headers.set(k, v));
    }

    return headers;
  }

  get<T>(path: string, params?: Record<string, any>): Observable<T> {
    const url = `${this.baseUrl}/${path}`.replace(/([^:]\/)\/+/g, '$1');

    // const url = `${this.baseUrl}/${path}`.replace(/\/+$/, '').replace(/([^:]\/)\/+/g, '$1');
    let httpParams = new HttpParams();

    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== null && v !== undefined && v !== '') {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }

    return this.http.get<T>(url, { headers: this.buildHeaders(), params: httpParams });
  }

  

post<T>(path: string, body: any): Observable<T> {
  const url = `${this.baseUrl}/${path}`.replace(/\/+$/, '').replace(/([^:]\/)\/+/g, '$1');

  const isFormData = body instanceof FormData;

  // Si es FormData, NO forzamos Content-Type
  // pero sí conservamos Authorization y Accept si los pones en buildHeaders()
  let headers = this.buildHeaders();

  if (isFormData) {
    // 🔥 clave: eliminar Content-Type para que el browser ponga boundary
    if (headers.has('Content-Type')) {
      headers = headers.delete('Content-Type');
    }
    if (headers.has('content-type')) {
      headers = headers.delete('content-type');
    }
  }

  return this.http.post<T>(url, body, { headers });
}


  put<T>(path: string, body: any): Observable<T> {
    const url = `${this.baseUrl}/${path}`.replace(/\/+$/, '').replace(/([^:]\/)\/+/g, '$1');
    return this.http.put<T>(url, body, { headers: this.buildHeaders() });
  }
  patch<T>(endpoint: string, body: any): Observable<T> {
    const url = `${this.baseUrl}/${endpoint}`.replace(/([^:]\/)\/+/g, '$1'); // evita doble //
    return this.http.patch<T>(url, body, { headers: this.buildHeaders() });
  }

  delete<T>(path: string): Observable<T> {
    const url = `${this.baseUrl}/${path}`.replace(/\/+$/, '').replace(/([^:]\/)\/+/g, '$1');
    return this.http.delete<T>(url, { headers: this.buildHeaders() });
  }
//   getClientes(params?: { page?: number; q?: string }) {
//   return this.get<any>('clientes', params);
// }
getClientes(page: number = 1, q: string = '') {
  const params: any = { page };
  if (q && q.trim().length) params.q = q.trim();

  return this.http.get<ApiResponse<any[]>>(
    `${this.baseUrl}/clientes`,
    { headers: this.buildHeaders(), params }
  );
}


 // Buscar servicios
  buscarServicios(query: string) {
    return this.get<any>('servicios/buscar', { q: query });
  }

asignarServicioACaballo(caballoId: number, payload: {
  servicio_id: number;
  cantidad?: number;
  costo?: number;
  fecha_servicio?: string;
  notas?: string;
}) {
  return this.post<any>(`caballos/${caballoId}/servicios`, payload);
}

// Método auxiliar para asignar múltiples servicios a múltiples caballos
async asignarServiciosMultiple(
  caballoIds: number[], 
  servicioIds: number[],
   fechaServicio: string 
): Promise<{ ok: boolean; total: number; errores: any[] }> {
  
  const resultados: any[] = [];
  const errores: any[] = [];
  let exitosos = 0;

  // Por cada caballo
  for (const caballoId of caballoIds) {
    // Por cada servicio
    for (const servicioId of servicioIds) {
      try {
        const response = await this.asignarServicioACaballo(caballoId, {
          servicio_id: servicioId,
          cantidad: 1,
          costo: 0,
          fecha_servicio: fechaServicio,// Fecha actual YYYY-MM-DD
          notas: 'Asignación masiva'
        }).toPromise();

        if (response.ok) {
          exitosos++;
          resultados.push(response.data);
        } else {
          errores.push({ caballoId, servicioId, error: 'Respuesta no exitosa' });
        }
      } catch (error) {
        console.error(`Error asignando servicio ${servicioId} a caballo ${caballoId}:`, error);
        errores.push({ caballoId, servicioId, error });
      }
    }
  }

  return {
    ok: errores.length === 0,
    total: exitosos,
    errores
  };
}

 getCaballos(page: number = 1, q: string = '', per_page: number = 50) {
  const params: any = { page, per_page };
  if (q && q.trim().length) params.q = q.trim();

  return this.http.get<ApiResponse<Caballo[]>>(
    `${this.baseUrl}/caballos`,
    { headers: this.buildHeaders(), params }
  );
}

  // Obtener servicios/historial de un caballo
  getServiciosCaballo(caballoId: number) {
    return this.get<any>(`caballos/${caballoId}/servicios`);
  }

  getServicios(): Observable<any> {
    return this.http.get(`${this.baseUrl}/servicios`, {
      headers: this.buildHeaders()
    });
  }


  
getClubes(): Observable<any>{
  return this.http.get(`${this.baseUrl}/clubes`,{
    headers: this.buildHeaders()
  });
}

registrarPagoCliente(payload: { ClienteID: number; cantidad: number; notas?: string | null }) {
  return this.http.post<any>(`${this.baseUrl}/pagos`, payload, {
    headers: this.buildHeaders(),
  });
}
//para obtener el saldo del cliente
getCuentaCliente(clienteId: number) {
  return this.http.get<ApiResponse<CuentaCliente>>(
    `${this.baseUrl}/clientes/${clienteId}/cuenta`,
    { headers: this.buildHeaders() }
  );
}

getPagosCliente(ClienteId: number){
  return this.http.get<ApiResponse<Pago[]>>(
  `${this.baseUrl}/clientes/${ClienteId}/pagos`,
  { headers: this.buildHeaders() }
  );
}
//para traer la lista de cuentas registradaas del clienete
getCuentasClientes(clienteId: number){
  return this.http.get<ApiResponse<CuentasCliente[]>>(
  `${this.baseUrl}/clientes/${clienteId}/cuentas`,
  { headers: this.buildHeaders() }
  )
}

getCuentasClientePreview(clienteId: number, fechaInicio: string, fechaFin: string) {
  return this.http.get<ApiResponse<CuentaCortePreviewData>>(
    `${this.baseUrl}/clientes/${clienteId}/cuentas/preview`,
    {
      headers: this.buildHeaders(),
      params: { fechaInicio, fechaFin }
    }
  );
}
crearCuentaCliente(clienteId: number, payload: CrearCuentaCortePayload) {
  return this.http.post<ApiResponse<CuentasCliente>>(
    `${this.baseUrl}/clientes/${clienteId}/cuentas`,
    payload,
    { headers: this.buildHeaders() }
  );
}

}
