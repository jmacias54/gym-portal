import { Routes } from '@angular/router';

export const LAYOUT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout.component').then((c) => c.LayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('../dashboard/dashboard.component').then(
            (c) => c.DashboardComponent,
          ),
      },
      {
        path: 'miembros',
        loadComponent: () =>
          import('../miembros/miembros.component').then(
            (c) => c.MiembrosComponent,
          ),
      },
      {
        path: 'membresias',
        loadComponent: () =>
          import('../membresias/membresias.component').then(
            (c) => c.MembresiasComponent,
          ),
      },
      {
        path: 'actividades',
        loadComponent: () =>
          import('../actividades/actividades.component').then(
            (c) => c.ActividadesComponent,
          ),
      },
      {
        path: 'pagos',
        loadComponent: () =>
          import('../pagos/pagos.component').then((c) => c.PagosComponent),
      },
      {
        path: 'promociones',
        loadComponent: () =>
          import('../promociones/promociones.component').then(
            (c) => c.PromocionesComponent,
          ),
      },
      {
        path: 'pagos',
        loadComponent: () =>
          import('../pagos/pagos.component').then((c) => c.PagosComponent),
      },
      {
        path: 'usuarios',
        loadComponent: () =>
          import('../usuarios/usuarios.component').then(
            (c) => c.UsuariosComponent,
          ),
      },
      {
        path: 'promociones',
        loadComponent: () =>
          import('../promociones/promociones.component').then(
            (c) => c.PromocionesComponent,
          ),
      },
      {
        path: 'gym',
        loadComponent: () =>
          import('../gym/gym.component').then((c) => c.GymComponent),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
];
