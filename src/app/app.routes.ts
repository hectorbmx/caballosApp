import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'tabs',
    loadChildren: () =>
      import('./tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'clientes-caballos/:clienteId',
    loadComponent: () => 
      import('./pages/clientes-caballos/clientes-caballos.page')
        .then( m => m.ClientesCaballosPage)
  },
  {
    path: 'asignar-servicios',
    loadComponent: () => import('./pages/asignar-servicios/asignar-servicios.page').then( m => m.AsignarServiciosPage)
  },
  {
    path: 'caballo-detalle/:id',
    loadComponent: () => import('./tab2/caballo-detalle/caballo-detalle.page').then( m => m.CaballoDetallePage)
  },
  {
    path: 'tab4',
    loadComponent: () => import('./tab4/tab4.page').then( m => m.Tab4Page)
  },
  {
    path: 'servicio-detalle',
    loadComponent: () => import('./tab3/servicio-detalle/servicio-detalle.page').then( m => m.ServicioDetallePage)
  },
  {
    path: 'clientes-pagos/:clienteId',
    loadComponent: () => import('./pages/clientes-pagos/clientes-pagos.page').then( m => m.ClientesPagosPage)
  },
  {
    path: 'clientes-cuentas',
    loadComponent: () => import('./pages/clientes-cuentas/clientes-cuentas.page').then( m => m.ClientesCuentasPage)
  },
  {
    path: 'tab5',
    loadComponent: () => import('./tab5/tab5.page').then( m => m.Tab5Page)
  },
  {
    path: 'caballo-nuevo',
    loadComponent: () => import('./tab2/caballo-nuevo/caballo-nuevo.page').then( m => m.CaballoNuevoPage)
  },
];
