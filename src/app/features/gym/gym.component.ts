import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { GymService, Gym } from '../../core/services/gym.service';
import { AuthService } from '../../core/services/auth.service';
import { GymContextService } from '../../core/services/gym-context.service';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { SkeletonModule } from 'primeng/skeleton';
import { DividerModule } from 'primeng/divider';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-gym',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    ToggleButtonModule,
    TagModule,
    ToastModule,
    SkeletonModule,
    DividerModule,
    TableModule,
    DialogModule,
  ],
  providers: [MessageService],
  templateUrl: './gym.component.html',
  styleUrl: './gym.component.scss'
})
export class GymComponent implements OnInit {
  private gymService     = inject(GymService);
  private fb             = inject(FormBuilder);
  private messageService = inject(MessageService);
  auth                   = inject(AuthService);
  gymContext             = inject(GymContextService);

  loading       = signal(true);
  saving        = signal(false);
  dialogVisible = signal(false);
  editingId     = signal<number | null>(null);

  // Superadmin ve todos los gyms, admin ve solo el suyo
  gyms = signal<Gym[]>([]);
  gymActual = signal<Gym | null>(null);

  form = this.fb.group({
    nombre:    ['', Validators.required],
    direccion: [''],
    telefono:  [''],
    activo:    [true],
  });

  ngOnInit(): void {
    this.loading.set(true);

    if (this.auth.isSuperAdmin()) {
      // Superadmin ve todos los gyms
      this.gymService.getAll().subscribe({
        next: (data) => { this.gyms.set(data); this.loading.set(false); },
        error: () => this.loading.set(false)
      });
    } else {
      // Admin ve solo su gym
      const gymId = this.auth.usuario()?.gym_id;
      if (gymId) {
        this.gymService.getById(gymId).subscribe({
          next: (gym) => { this.gymActual.set(gym); this.loading.set(false); },
          error: () => this.loading.set(false)
        });
      }
    }
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ activo: true });
    this.dialogVisible.set(true);
  }

  openEdit(gym: Gym): void {
    this.editingId.set(gym.id);
    this.form.patchValue({
      nombre:    gym.nombre,
      direccion: gym.direccion,
      telefono:  gym.telefono,
      activo:    gym.activo,
    });
    this.dialogVisible.set(true);
  }

  onSave(): void {
    if (this.form.invalid) return;
    this.saving.set(true);

    const payload = this.form.value as Partial<Gym>;

    const request$ = this.editingId()
      ? this.gymService.update(this.editingId()!, payload)
      : this.gymService.create(payload);

    request$.subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: this.editingId() ? 'Gym actualizado' : 'Gym creado' });
        this.dialogVisible.set(false);
        this.saving.set(false);
        this.ngOnInit();
      },
      error: (err) => {
        this.saving.set(false);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail ?? 'Ocurrió un error' });
      }
    });
  }
}