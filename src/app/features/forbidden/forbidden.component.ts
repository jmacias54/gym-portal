import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [RouterLink, ButtonModule],
  template: `
    <div class="forbidden-page">
      <div class="forbidden-content">
        <span class="forbidden-code">403</span>
        <h1>Acceso denegado</h1>
        <p>No tienes permisos para ver esta página.</p>
        <p-button label="Volver al inicio" icon="pi pi-home" routerLink="/dashboard" />
      </div>
    </div>
  `,
  styles: [`
    .forbidden-page {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--surface-ground);
    }
    .forbidden-content {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }
    .forbidden-code {
      font-size: 6rem;
      font-weight: 900;
      color: #6366f1;
      line-height: 1;
      letter-spacing: -4px;
    }
    h1 {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-color);
      margin: 0;
    }
    p {
      color: var(--text-color-secondary);
      margin: 0;
    }
  `]
})
export class ForbiddenComponent {}