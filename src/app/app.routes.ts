import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { LayoutComponent } from './features/layout/layout.component';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(r => r.AUTH_ROUTES)
  },
   {
    path: '403',
    loadComponent: () => import('./features/forbidden/forbidden.component').then(c => c.ForbiddenComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadChildren: () => import('./features/layout/layout.routes').then(r => r.LAYOUT_ROUTES)
  },
  { path: '**', redirectTo: '' }
];