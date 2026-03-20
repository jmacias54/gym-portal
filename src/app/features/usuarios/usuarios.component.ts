import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { UsuarioService, Usuario, UsuarioCreate } from '../../core/services/usuario.service';
import { AuthService } from '../../core/services/auth.service';
import { GymContextService } from '../../core/services/gym-context.service';
import { GymService, Gym } from '../../core/services/gym.service';
import { forkJoin } from 'rxjs';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    PasswordModule,
    SelectModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    SkeletonModule,
    TooltipModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.scss'
})
export class UsuariosComponent implements OnInit {
  private usuarioService = inject(UsuarioService);
  private gymService     = inject(GymService);
  private fb             = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmService = inject(ConfirmationService);
  auth                   = inject(AuthService);
  gymContext             = inject(GymContextService);

  loading   = signal(true);
  saving    = signal(false);
  dialogVisible = signal(false);
  editingId = signal<number | null>(null);

  usuarios = signal<Usuario[]>([]);
  gyms     = signal<Gym[]>([]);

  rolOptions = [
    { label: 'Administrador', value: 'admin' },
    { label: 'Recepción',     value: 'recepcion' },
  ];

  // Superadmin puede crear superadmins también
  get rolOptionsFull() {
    if (this.auth.isSuperAdmin()) {
      return [{ label: 'Super Admin', value: 'superadmin' }, ...this.rolOptions];
    }
    return this.rolOptions;
  }

  form = this.fb.group({
    nombre:   ['', Validators.required],
    email:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.minLength(8)],
    rol:      ['recepcion', Validators.required],
    gym_id:   [null as number | null],
  });

  get isEditing(): boolean { return this.editingId() !== null; }

  ngOnInit(): void {
    const requests: any = { usuarios: this.usuarioService.getAll() };
    if (this.auth.isSuperAdmin()) {
      requests.gyms = this.gymService.getAll();
    }

    forkJoin(requests).subscribe({
      next: (res: any) => {
        this.usuarios.set(res.usuarios);
        if (res.gyms) this.gyms.set(res.gyms);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ rol: 'recepcion' });
    this.form.get('password')?.setValidators([Validators.required, Validators.minLength(8)]);
    this.form.get('password')?.updateValueAndValidity();
    this.dialogVisible.set(true);
  }

  openEdit(usuario: Usuario): void {
    this.editingId.set(usuario.id);
    this.form.patchValue({
      nombre: usuario.nombre,
      email:  usuario.email,
      rol:    usuario.rol,
      gym_id: usuario.gym_id,
    });
    // Password opcional al editar
    this.form.get('password')?.setValidators(Validators.minLength(8));
    this.form.get('password')?.updateValueAndValidity();
    this.dialogVisible.set(true);
  }

  onSave(): void {
    if (this.form.invalid) return;
    this.saving.set(true);

    const payload: UsuarioCreate = {
      nombre:   this.form.value.nombre!,
      email:    this.form.value.email!,
      password: this.form.value.password!,
      rol:      this.form.value.rol!,
      gym_id:   this.auth.isSuperAdmin()
        ? (this.form.value.gym_id ?? this.gymContext.gymId ?? undefined)
        : undefined,
    };

    const request$ = this.isEditing
      ? this.usuarioService.update(this.editingId()!, payload)
      : this.usuarioService.create(payload);

    request$.subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: this.isEditing ? 'Usuario actualizado' : 'Usuario creado' });
        this.dialogVisible.set(false);
        this.saving.set(false);
        this.usuarioService.getAll().subscribe(u => this.usuarios.set(u));
      },
      error: (err) => {
        this.saving.set(false);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail ?? 'Ocurrió un error' });
      }
    });
  }

  confirmDelete(usuario: Usuario): void {
    this.confirmService.confirm({
      message: `¿Desactivar al usuario "${usuario.nombre}"?`,
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.usuarioService.delete(usuario.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Desactivado', detail: 'Usuario desactivado' });
            this.usuarioService.getAll().subscribe(u => this.usuarios.set(u));
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail ?? 'Error' });
          }
        });
      }
    });
  }

  getRolSeverity(rol: string): 'success' | 'warn' | 'danger' | 'info' {
    const map: Record<string, 'success' | 'warn' | 'danger' | 'info'> = {
      superadmin: 'danger', admin: 'warn', recepcion: 'info'
    };
    return map[rol] ?? 'info';
  }
}