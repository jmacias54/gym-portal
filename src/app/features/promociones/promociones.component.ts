import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { PromocionService, Promocion, PromocionCreate } from '../../core/services/promocion.service';
import { AuthService } from '../../core/services/auth.service';
import { GymContextService } from '../../core/services/gym-context.service';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-promociones',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    ToggleButtonModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    SkeletonModule,
    TooltipModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './promociones.component.html',
  styleUrl: './promociones.component.scss'
})
export class PromocionesComponent implements OnInit {
  private promocionService = inject(PromocionService);
  private fb               = inject(FormBuilder);
  private messageService   = inject(MessageService);
  private confirmService   = inject(ConfirmationService);
  auth                     = inject(AuthService);
  gymContext               = inject(GymContextService);

  loading       = signal(true);
  saving        = signal(false);
  dialogVisible = signal(false);
  editingId     = signal<number | null>(null);
  promociones   = signal<Promocion[]>([]);

  tipoOptions = [
    { label: 'Porcentaje (%)', value: 'porcentaje' },
    { label: 'Monto fijo ($)', value: 'monto_fijo' },
  ];

  form = this.fb.group({
    nombre:          ['', Validators.required],
    descripcion:     [''],
    tipo_descuento:  ['porcentaje', Validators.required],
    valor_descuento: [0, [Validators.required, Validators.min(0)]],
    fecha_inicio:    ['', Validators.required],
    fecha_fin:       ['', Validators.required],
    activa:          [true],
  });

  get isEditing(): boolean { return this.editingId() !== null; }

  ngOnInit(): void { this._loadData(); }

  private _loadData(): void {
    this.loading.set(true);
    this.promocionService.getAll().subscribe({
      next: (data) => { this.promociones.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ tipo_descuento: 'porcentaje', activa: true, valor_descuento: 0 });
    this.dialogVisible.set(true);
  }

  openEdit(p: Promocion): void {
    this.editingId.set(p.id);
    this.form.patchValue({
      nombre:          p.nombre,
      descripcion:     p.descripcion,
      tipo_descuento:  p.tipo_descuento,
      valor_descuento: p.valor_descuento,
      fecha_inicio:    p.fecha_inicio?.split('T')[0],
      fecha_fin:       p.fecha_fin?.split('T')[0],
      activa:          p.activa,
    });
    this.dialogVisible.set(true);
  }

  onSave(): void {
    if (this.form.invalid) return;
    this.saving.set(true);

    const payload: PromocionCreate = {
      ...this.form.value as PromocionCreate,
      gym_id: this.auth.isSuperAdmin() ? this.gymContext.gymId! : undefined,
    };

    const request$ = this.isEditing
      ? this.promocionService.update(this.editingId()!, payload)
      : this.promocionService.create(payload);

    request$.subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: this.isEditing ? 'Promoción actualizada' : 'Promoción creada' });
        this.dialogVisible.set(false);
        this.saving.set(false);
        this._loadData();
      },
      error: (err) => {
        this.saving.set(false);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail ?? 'Ocurrió un error' });
      }
    });
  }

  confirmDelete(p: Promocion): void {
    this.confirmService.confirm({
      message: `¿Desactivar la promoción "${p.nombre}"?`,
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.promocionService.delete(p.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Desactivada', detail: 'Promoción desactivada' });
            this._loadData();
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail ?? 'Error' });
          }
        });
      }
    });
  }

  getDescuento(p: Promocion): string {
    return p.tipo_descuento === 'porcentaje'
      ? `${p.valor_descuento}%`
      : `$${p.valor_descuento.toLocaleString('es-MX')}`;
  }

  isVigente(p: Promocion): boolean {
    const hoy = new Date();
    return new Date(p.fecha_inicio) <= hoy && hoy <= new Date(p.fecha_fin);
  }
}