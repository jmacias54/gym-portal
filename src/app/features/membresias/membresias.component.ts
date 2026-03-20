import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MembresiaService, Membresia, MembresiaCreate } from '../../core/services/membresia.service';
import { ActividadService, Actividad } from '../../core/services/actividad.service';
import { GymContextService } from '../../core/services/gym-context.service';
import { AuthService } from '../../core/services/auth.service';
import { forkJoin,catchError, of } from 'rxjs';


// PrimeNG
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MultiSelectModule } from 'primeng/multiselect';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-membresias',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    ToggleButtonModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    MultiSelectModule,
    SkeletonModule,
    TooltipModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './membresias.component.html',
  styleUrl: './membresias.component.scss'
})
export class MembresiasComponent implements OnInit {
  private membresiaService = inject(MembresiaService);
  private actividadService = inject(ActividadService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmService = inject(ConfirmationService);
  private gymContext = inject(GymContextService);
  private  auth = inject(AuthService);
  
  loading = signal(true);
  saving = signal(false);
  dialogVisible = signal(false);
  editingId = signal<number | null>(null);

  membresias = signal<Membresia[]>([]);
  actividades = signal<Actividad[]>([]);

  form = this.fb.group({
    nombre:        ['', Validators.required],
    duracion_dias: [30, [Validators.required, Validators.min(1)]],
    precio_base:   [0, [Validators.required, Validators.min(0)]],
    activa:        [true],
    actividad_ids: [[] as number[]],
  });

  get isEditing(): boolean {
    return this.editingId() !== null;
  }

  ngOnInit(): void {
    this._loadData();
  }

  private _loadData(): void {
    this.loading.set(true);
    forkJoin({
      membresias: this.membresiaService.getAll().pipe(catchError(() => of([]))),
      actividades: this.actividadService.getAll(),
    }).subscribe({
      next: ({ membresias, actividades }) => {
        this.membresias.set(membresias);
        this.actividades.set(actividades);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ duracion_dias: 30, precio_base: 0, activa: true, actividad_ids: [] });
    this.dialogVisible.set(true);
  }

  openEdit(membresia: Membresia): void {
    this.editingId.set(membresia.id);
    this.form.patchValue({
      nombre:        membresia.nombre,
      duracion_dias: membresia.duracion_dias,
      precio_base:   membresia.precio_base,
      activa:        membresia.activa,
      actividad_ids: membresia.actividades.map(a => a.id),
    });
    this.dialogVisible.set(true);
  }

  onSave(): void {
    if (this.form.invalid) return;

    this.saving.set(true);
      const payload = {
    ...this.form.value,
    gym_id: this.auth.isSuperAdmin() ? this.gymContext.gymId : undefined
  } as MembresiaCreate;

    const request$ = this.isEditing
      ? this.membresiaService.update(this.editingId()!, payload)
      : this.membresiaService.create(payload);

    request$.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: this.isEditing ? 'Membresía actualizada' : 'Membresía creada',
        });
        this.dialogVisible.set(false);
        this.saving.set(false);
        this._loadData();
      },
      error: (err) => {
        this.saving.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.detail ?? 'Ocurrió un error',
        });
      }
    });
  }

  confirmDelete(membresia: Membresia): void {
    this.confirmService.confirm({
      message: `¿Desactivar la membresía "${membresia.nombre}"?`,
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.membresiaService.delete(membresia.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Desactivada', detail: 'Membresía desactivada' });
            this._loadData();
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail ?? 'Error al desactivar' });
          }
        });
      }
    });
  }

  getSeverity(activa: boolean): 'success' | 'danger' {
    return activa ? 'success' : 'danger';
  }
}