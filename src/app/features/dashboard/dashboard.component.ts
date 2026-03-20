import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { MiembroService, Miembro } from '../../core/services/miembro.service';
import { PagoService, Pago, PagoResumen } from '../../core/services/pago.service';
import { forkJoin } from 'rxjs';

// PrimeNG
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';
import { ChartModule } from 'primeng/chart';
import { GymContextService } from '../../core/services/gym-context.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    DatePipe,
    CardModule,
    TableModule,
    TagModule,
    SkeletonModule,
    ChartModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private miembroService = inject(MiembroService);
  private pagoService = inject(PagoService);
  gymContext = inject(GymContextService);

  loading = signal(true);

  // Data
  miembros = signal<Miembro[]>([]);
  pagosRecientes = signal<Pago[]>([]);
  resumen = signal<PagoResumen | null>(null);
  membresiasPorVencer = signal<Pago[]>([]);

  // Chart
  chartData = signal<any>(null);
  chartOptions = signal<any>(null);

  get totalActivos(): number {
    return this.miembros().filter(m => m.estado === 'activo').length;
  }

  ngOnInit(): void {
    forkJoin({
      miembros: this.miembroService.getAll(),
      pagos: this.pagoService.getAll(),
      resumen: this.pagoService.getResumen(),
    }).subscribe({
      next: ({ miembros, pagos, resumen }) => {
        this.miembros.set(miembros);
        this.resumen.set(resumen);

        // Últimos 5 pagos
        this.pagosRecientes.set(pagos.slice(0, 5));

        // Membresías por vencer en los próximos 7 días
        const hoy = new Date();
        const en7dias = new Date();
        en7dias.setDate(hoy.getDate() + 7);

        this.membresiasPorVencer.set(
          pagos.filter(p => {
            const vence = new Date(p.fecha_vencimiento);
            return vence >= hoy && vence <= en7dias;
          })
        );

        this._buildChart(pagos);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  private _buildChart(pagos: Pago[]): void {
    // Agrupar ingresos por mes (últimos 6 meses)
    const meses: Record<string, number> = {};
    const ahora = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
      const key = d.toLocaleDateString('es-MX', { month: 'short', year: '2-digit' });
      meses[key] = 0;
    }

    pagos.forEach(p => {
      const fecha = new Date(p.fecha_pago);
      const key = fecha.toLocaleDateString('es-MX', { month: 'short', year: '2-digit' });
      if (meses[key] !== undefined) {
        meses[key] += Number(p.precio_final);
      }
    });

    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#f1f5f9' : '#0f172a';
    const gridColor = isDark ? '#334155' : '#e2e8f0';

    this.chartData.set({
      labels: Object.keys(meses),
      datasets: [
        {
          label: 'Ingresos',
          data: Object.values(meses),
          fill: true,
          backgroundColor: 'rgba(99, 102, 241, 0.15)',
          borderColor: '#6366f1',
          borderWidth: 2.5,
          pointBackgroundColor: '#6366f1',
          pointRadius: 4,
          tension: 0.4,
        }
      ]
    });

    this.chartOptions.set({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) => ` $${ctx.raw.toLocaleString('es-MX')}`
          }
        }
      },
      scales: {
        x: {
          ticks: { color: textColor },
          grid: { color: gridColor }
        },
        y: {
          ticks: {
            color: textColor,
            callback: (v: any) => `$${v.toLocaleString('es-MX')}`
          },
          grid: { color: gridColor }
        }
      }
    });
  }

  getSeverity(estado: string): 'success' | 'warn' | 'danger' | 'info' {
    const map: Record<string, 'success' | 'warn' | 'danger' | 'info'> = {
      activo: 'success',
      inactivo: 'danger',
      pendiente: 'warn',
    };
    return map[estado] ?? 'info';
  }

  getDiasRestantes(fechaVencimiento: string): number {
    const hoy = new Date();
    const vence = new Date(fechaVencimiento);
    const diff = vence.getTime() - hoy.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
}