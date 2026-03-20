import { Component, inject, signal,OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme/theme.service';
import { GymContextService } from '../../core/services/gym-context.service';
import { Gym } from '../../core/services/gym.service';

import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    SelectModule,
    FormsModule,
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    ButtonModule,
    AvatarModule,
    ToastModule,
    TooltipModule,
  ],
  providers: [MessageService],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent implements OnInit{
  auth = inject(AuthService);
  theme = inject(ThemeService);
  gymContext = inject(GymContextService);
  sidebarCollapsed = signal(false);

  menuItems = [
    { label: 'Dashboard',   icon: 'pi pi-home',        route: '/dashboard' },
    { label: 'Miembros',    icon: 'pi pi-users',        route: '/miembros' },
    { label: 'Membresías',  icon: 'pi pi-id-card',      route: '/membresias' },
    { label: 'Actividades', icon: 'pi pi-bolt',         route: '/actividades' },
    { label: 'Pagos',       icon: 'pi pi-credit-card',  route: '/pagos' },
    { label: 'Promociones', icon: 'pi pi-tag',          route: '/promociones' },
  ];

  adminItems = [
    { label: 'Usuarios', icon: 'pi pi-user-edit', route: '/usuarios' },
    { label: 'Gym',      icon: 'pi pi-building',  route: '/gym' },
  ];

   ngOnInit(): void {
   if (!this.auth.usuario()) {
      this.auth.loadMe();
    }
    if (this.auth.isSuperAdmin()) {
      this.gymContext.cargarGyms();
    }
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  onGymChange(gym: Gym): void {
    this.gymContext.seleccionar(gym);
  }


  logout(): void {
    this.auth.logout();
  }
}