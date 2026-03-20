import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MiembroService, Miembro, MiembroCreate } from '../../core/services/miembro.service';
import { AuthService } from '../../core/services/auth.service';
import { GymContextService } from '../../core/services/gym-context.service';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { MessageService, ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-miembros',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    SkeletonModule,
    TooltipModule,
    IconFieldModule,
    InputIconModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './miembros.component.html',
  styleUrl: './miembros.component.scss'
})
export class MiembrosComponent implements OnInit {
  private miembroService = inject(MiembroService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmService = inject(ConfirmationService);
  auth = inject(AuthService);
  gymContext = inject(GymContextService);

  loading = signal(true);
  saving = signal(false);
  dialogVisible = signal(false);
  editingId = signal<number | null>(null);

  miembros = signal<Miembro[]>([]);
  filteredMiembros = signal<Miembro[]>([]);
  searchQuery = '';

  estadoOptions = [
    { label: 'Activo', value: 'activo' },
    { label: 'Inactivo', value: 'inactivo' },
    { label: 'Pendiente', value: 'pendiente' },
  ];

  form = this.fb.group({
    nombre:           ['', Validators.required],
    apellido:         ['', Validators.required],
    email:            ['', [Validators.required, Validators.email]],
    telefono:         ['', Validators.required],
    fecha_nacimiento: [''],
    estado:           ['activo'],
  });

  get isEditing(): boolean { return this.editingId() !== null; }

  ngOnInit(): void { this._loadData(); }

  private _loadData(): void {
    this.loading.set(true);
    this.miembroService.getAll().subscribe({
      next: (data) => {
        this.miembros.set(data);
        this.filteredMiembros.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSearch(event: any): void {
    const q = event.target.value.toLowerCase();
    this.filteredMiembros.set(
      this.miembros().filter(m =>
        m.nombre.toLowerCase().includes(q) ||
        m.apellido.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.telefono.includes(q)
      )
    );
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ estado: 'activo' });
    this.dialogVisible.set(true);
  }

  openEdit(miembro: Miembro): void {
    this.editingId.set(miembro.id);
    this.form.patchValue({
      nombre:           miembro.nombre,
      apellido:         miembro.apellido,
      email:            miembro.email,
      telefono:         miembro.telefono,
      fecha_nacimiento: miembro.fecha_nacimiento ?? '',
      estado:           miembro.estado,
    });
    this.dialogVisible.set(true);
  }

  onSave(): void {
    if (this.form.invalid) return;
    this.saving.set(true);

    const payload: MiembroCreate = {
      ...this.form.value as MiembroCreate,
      gym_id: this.auth.isSuperAdmin() ? this.gymContext.gymId! : undefined,
    };

    const request$ = this.isEditing
      ? this.miembroService.update(this.editingId()!, payload)
      : this.miembroService.create(payload);

    request$.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: this.isEditing ? 'Miembro actualizado' : 'Miembro registrado',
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

  confirmDelete(miembro: Miembro): void {
    this.confirmService.confirm({
      message: `¿Eliminar a ${miembro.nombre} ${miembro.apellido}?`,
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.miembroService.delete(miembro.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Eliminado', detail: 'Miembro eliminado' });
            this._loadData();
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail ?? 'Error al eliminar' });
          }
        });
      }
    });
  }

  getSeverity(estado: string): 'success' | 'warn' | 'danger' | 'info' {
    const map: Record<string, 'success' | 'warn' | 'danger' | 'info'> = {
      activo: 'success', inactivo: 'danger', pendiente: 'warn'
    };
    return map[estado] ?? 'info';
  }
}