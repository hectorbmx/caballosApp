import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle,IonIcon, IonContent,IonList,IonItemSliding,IonItemOption,
  IonItem,IonLabel,IonInfiniteScrollContent,IonInfiniteScroll,IonSearchbar,IonItemOptions,
  IonSegmentButton    
} from '@ionic/angular/standalone';
import { ExploreContainerComponent } from '../explore-container/explore-container.component';
import { ApiService } from '../services/api.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { addIcons } from 'ionicons';
import { chevronForward, closeCircle, listCircleOutline, personCircleOutline, searchOutline, walletOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [CommonModule,FormsModule,IonHeader,IonIcon, IonToolbar,IonItemSliding,
             IonTitle, IonContent, ExploreContainerComponent,IonList,IonItemOptions,
             IonItem,IonLabel,IonInfiniteScrollContent,IonInfiniteScroll,IonItemOption,
             IonSearchbar,IonSegmentButton],
})

export class Tab1Page {
  
  clientes: any[] = [];
  page = 1;
  totalPages =1 ;
  lastPage =1;
  loadign=false;
  searchText = '';
  clientesOriginales: any[] = [];
  sortMode: 'caballos' | 'deuda' | 'az' = 'caballos';
  clientesBase: any[] = [];
  currentPage: number = 1;
  // totalPages: number = 1;
  totalClientes: number = 0;
  totalCaballos: number = 0;
  private searchTimer: any = null;

  constructor(
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,    
    
  ) {
        addIcons({ personCircleOutline,listCircleOutline,chevronForward,closeCircle,searchOutline,walletOutline  });

  }
getInitials(nombre: string, apellido: string): string {
  const n = nombre?.charAt(0) || '';
  const a = apellido?.charAt(0) || '';
  return (n + a).toUpperCase() || '?';
}
  ionViewWillEnter() {
this.searchText = '';
  this.cargarClientes(true);
}
  
cargarClientes(reset: boolean = true) {
  if (reset) {
    this.page = 1;
    this.clientes = [];
  }

  this.api.getClientes(this.page, this.searchText).subscribe({
    next: (resp) => {
      this.page = resp.meta?.page ?? this.page;
      this.totalPages = resp.meta?.total_pages ?? 1;
      this.totalClientes = resp.meta?.total ?? 0;

      const data = resp.data ?? [];

      // page 1 -> reemplaza, page > 1 -> agrega
      this.clientes = (this.page === 1) ? data : [...this.clientes, ...data];

      console.log('[CLIENTES]', resp);
    },
    error: (err) => {
      console.error('[CLIENTES ERROR]', err);
    }
  });
}

aplicarOrden() {
  const arr = [...this.clientesBase];

  if (this.sortMode === 'caballos') {
    arr.sort((a, b) => (Number(b.caballos_count) || 0) - (Number(a.caballos_count) || 0));
  }

  if (this.sortMode === 'deuda') {
    // “deuda” = saldo positivo; los saldos negativos (a favor) se van al final como 0
    const deuda = (x: any) => {
      const s = Number(x.saldo) || 0;
      return s > 0 ? s : 0;
    };
    arr.sort((a, b) => deuda(b) - deuda(a));
  }

  if (this.sortMode === 'az') {
    const nombre = (x: any) => `${x.Nombre ?? ''} ${x.AP ?? ''} ${x.AM ?? ''}`.trim().toLowerCase();
    arr.sort((a, b) => nombre(a).localeCompare(nombre(b), 'es'));
  }

  this.clientes = arr;
}

loadMore(event: any) {
  if (this.page >= this.totalPages) {
    event.target.disabled = true;
    event.target.complete();
    return;
  }

  this.page += 1;
  this.api.getClientes(this.page, this.searchText).subscribe({
    next: (resp) => {
      const nuevos = resp.data ?? [];
      this.totalPages = resp.meta?.total_pages ?? this.totalPages;

      this.clientes = [...this.clientes, ...nuevos];

      event.target.complete();

      if (this.page >= this.totalPages) {
        event.target.disabled = true;
      }
    },
    error: () => {
      event.target.complete();
    }
  });
}
abrirCaballos(cliente: any) {
  const nombreCompleto = `${cliente.Nombre ?? ''} ${cliente.AP ?? ''} ${cliente.AM ?? ''}`.trim();

  this.router.navigate(
    ['/clientes-caballos', cliente.ClienteID],
    { state: { clienteNombre: nombreCompleto } }
  );
}
onClearSearch() {
  this.searchText = '';
  this.cargarClientes(true);
}


onSearch(event: any) {
  const value = (event?.target?.value ?? '').toString().trim();
  this.searchText = value;

  // debounce para no hacer muchos requests
  if (this.searchTimer) clearTimeout(this.searchTimer);

  this.searchTimer = setTimeout(() => {
    // cada cambio de búsqueda reinicia a página 1 y recarga desde backend
    this.cargarClientes(true);

    // si usas infinite scroll y ya estaba deshabilitado, aquí lo re-habilitamos después
    // (en el siguiente paso lo amarramos con @ViewChild)
  }, 350);
}

verCuentas(cliente: any) {
  const clienteId = cliente.ClienteID;
  
  // 🔍 DEBUG: Ver qué datos tiene el objeto cliente
  console.log('📋 Cliente completo:', cliente);
  console.log('🔍 Nombre:', cliente.Nombre);
  console.log('🔍 AP:', cliente.AP);
  console.log('🔍 AM:', cliente.AM);
  
  // Construir el nombre con fallback
  const nombre = cliente.Nombre || '';
  const ap = cliente.AP || '';
  const am = cliente.AM || '';
  const nombreCompleto = `${nombre} ${ap} ${am}`.trim();
  
  console.log('✅ Nombre completo construido:', nombreCompleto);
  console.log('✅ Cliente ID:', clienteId);

  // Si no hay nombre, usar un fallback
  const nombreFinal = nombreCompleto || 'Cliente sin nombre';

  this.router.navigate(['/clientes-cuentas'], {
    queryParams: {
      clienteId: clienteId,
      clienteNombre: nombreFinal
    }
  });
  
  console.log('🚀 Navegando con params:', {
    clienteId: clienteId,
    clienteNombre: nombreFinal
  });
}
}
