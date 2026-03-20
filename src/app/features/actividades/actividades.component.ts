import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActividadService, Actividad, ActividadCreate } from '../../core/services/actividad.service';
import { AuthService } from '../../core/services/auth.service';
import { GymContextService } from '../../core/services/gym-context.service';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-actividades',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    ToggleButtonModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    SkeletonModule,
    TooltipModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './actividades.component.html',
  styleUrl: './actividades.component.scss'
})
export class ActividadesComponent implements OnInit {
  private actividadService = inject(ActividadService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmService = inject(ConfirmationService);
  private auth = inject(AuthService);
  private gymContext = inject(GymContextService);

  loading = signal(true);
  saving = signal(false);
  dialogVisible = signal(false);
  editingId = signal<number | null>(null);
  actividades = signal<Actividad[]>([]);

  form = this.fb.group({
    nombre:      ['', Validators.required],
    descripcion: [''],
    activa:      [true],
  });

  get isEditing(): boolean { return this.editingId() !== null; }

  ngOnInit(): void { this._loadData(); }

  private _loadData(): void {
    this.loading.set(true);
    this.actividadService.getAll().subscribe({
      next: (data) => { this.actividades.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ activa: true });
    this.dialogVisible.set(true);
  }

  openEdit(actividad: Actividad): void {
    this.editingId.set(actividad.id);
    this.form.patchValue({ nombre: actividad.nombre, descripcion: actividad.descripcion, activa: actividad.activa });
    this.dialogVisible.set(true);
  }

  onSave(): void {
    if (this.form.invalid) return;
    this.saving.set(true);

    const payload: ActividadCreate = {
      ...this.form.value as ActividadCreate,
      gym_id: this.auth.isSuperAdmin() ? this.gymContext.gymId! : undefined,
    };

    const request$ = this.isEditing
      ? this.actividadService.update(this.editingId()!, payload)
      : this.actividadService.create(payload);

    request$.subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: this.isEditing ? 'Actividad actualizada' : 'Actividad creada' });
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

  confirmDelete(actividad: Actividad): void {
    this.confirmService.confirm({
      message: `¿Desactivar "${actividad.nombre}"?`,
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.actividadService.delete(actividad.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Desactivada', detail: 'Actividad desactivada' });
            this._loadData();
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail ?? 'Error' });
          }
        });
      }
    });
  }
}