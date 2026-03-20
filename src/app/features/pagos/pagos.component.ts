import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import {
  PagoService,
  Pago,
  PagoCreate,
} from '../../core/services/pago.service';
import { MiembroService, Miembro } from '../../core/services/miembro.service';
import {
  MembresiaService,
  Membresia,
} from '../../core/services/membresia.service';
import {
  PromocionService,
  Promocion,
} from '../../core/services/promocion.service';
import { AuthService } from '../../core/services/auth.service';
import { GymContextService } from '../../core/services/gym-context.service';
import { forkJoin,catchError, of } from 'rxjs';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    CurrencyPipe,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    TagModule,
    ToastModule,
    SkeletonModule,
    TooltipModule,
    IconFieldModule,
    InputIconModule,
    CardModule,
    DividerModule,
  ],
  providers: [MessageService],
  templateUrl: './pagos.component.html',
  styleUrl: './pagos.component.scss',
})
export class PagosComponent implements OnInit {
  private pagoService = inject(PagoService);
  private miembroService = inject(MiembroService);
  private membresiaService = inject(MembresiaService);
  private promocionService = inject(PromocionService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  auth = inject(AuthService);
  gymContext = inject(GymContextService);

  loading = signal(true);
  saving = signal(false);
  dialogVisible = signal(false);

  pagos = signal<Pago[]>([]);
  miembros = signal<Miembro[]>([]);
  membresias = signal<Membresia[]>([]);
  promociones = signal<Promocion[]>([]);

  // Miembro seleccionado y su membresía activa
  miembroSeleccionado = signal<Miembro | null>(null);
  membresiaActiva = signal<Pago | null>(null);
  loadingMembresiaActiva = signal(false);

  // Preview del precio
  precioPreview = computed(() => {
    const membresiaId = this.form?.get('membresia_id')?.value;
    const promocionId = this.form?.get('promocion_id')?.value;

    const membresia = this.membresias().find((m) => m.id === membresiaId);
    if (!membresia) return null;

    const promocion = this.promociones().find((p) => p.id === promocionId);
    let descuento = 0;

    if (promocion) {
      descuento =
        promocion.tipo_descuento === 'porcentaje'
          ? (membresia.precio_base * promocion.valor_descuento) / 100
          : promocion.valor_descuento;
    }

    return {
      original: membresia.precio_base,
      descuento,
      final: membresia.precio_base - descuento,
      duracion: membresia.duracion_dias,
    };
  });

  metodoPagoOptions = [
    { label: 'Efectivo', value: 'efectivo' },
    { label: 'Tarjeta débito', value: 'tarjeta_debito' },
    { label: 'Tarjeta crédito', value: 'tarjeta_credito' },
    { label: 'Transferencia', value: 'transferencia' },
  ];

  form = this.fb.group({
    miembro_id: [null as number | null, Validators.required],
    membresia_id: [null as number | null, Validators.required],
    promocion_id: [null as number | null],
    metodo_pago: ['efectivo', Validators.required],
  });

  ngOnInit(): void {
    this.loading.set(true);
    forkJoin({
      pagos: this.pagoService.getAll().pipe(catchError(() => of([]))),
      miembros: this.miembroService.getAll().pipe(catchError(() => of([]))),
      membresias: this.membresiaService.getAll().pipe(catchError(() => of([]))),
      promociones: this.promocionService
        .getActivas()
        .pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ pagos, miembros, membresias, promociones }) => {
        this.pagos.set(pagos);
        this.miembros.set(miembros);
        this.membresias.set(membresias.filter((m) => m.activa));
        this.promociones.set(promociones);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openNuevoPago(): void {
    this.form.reset({ metodo_pago: 'efectivo' });
    this.miembroSeleccionado.set(null);
    this.membresiaActiva.set(null);
    this.dialogVisible.set(true);
  }

  onMiembroChange(miembroId: number): void {
    const miembro = this.miembros().find((m) => m.id === miembroId);
    this.miembroSeleccionado.set(miembro ?? null);

    // Buscar membresía activa
    this.loadingMembresiaActiva.set(true);
    this.pagoService.getMembresiaActiva(miembroId).subscribe({
      next: (pago) => {
        this.membresiaActiva.set(pago);
        this.loadingMembresiaActiva.set(false);
      },
      error: () => {
        this.membresiaActiva.set(null);
        this.loadingMembresiaActiva.set(false);
      },
    });
  }

  onSave(): void {
    if (this.form.invalid) return;
    this.saving.set(true);

    const payload: PagoCreate = {
      miembro_id: this.form.value.miembro_id!,
      membresia_id: this.form.value.membresia_id!,
      promocion_id: this.form.value.promocion_id ?? undefined,
      metodo_pago: this.form.value.metodo_pago!,
      gym_id: this.auth.isSuperAdmin() ? this.gymContext.gymId! : undefined,
    };

    this.pagoService.create(payload).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: '¡Pago registrado!',
          detail: 'Membresía renovada exitosamente',
        });
        this.dialogVisible.set(false);
        this.saving.set(false);
        // Recargar pagos
        this.pagoService.getAll().subscribe((p) => this.pagos.set(p));
      },
      error: (err) => {
        this.saving.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.detail ?? 'Ocurrió un error',
        });
      },
    });
  }

  getMiembroNombre(id: number): string {
    const m = this.miembros().find((m) => m.id === id);
    return m ? `${m.nombre} ${m.apellido}` : `#${id}`;
  }

  getMembresiaNombre(id: number): string {
    return this.membresias().find((m) => m.id === id)?.nombre ?? `#${id}`;
  }
}
