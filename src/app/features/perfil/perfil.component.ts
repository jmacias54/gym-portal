import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { PasswordModule } from 'primeng/password';
import { AvatarModule } from 'primeng/avatar';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { MessageService } from 'primeng/api';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('nueva_password');
  const confirm  = control.get('confirmar_password');
  if (password && confirm && password.value !== confirm.value) {
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    PasswordModule,
    AvatarModule,
    TagModule,
    ToastModule,
    DividerModule,
  ],
  providers: [MessageService],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.scss'
})
export class PerfilComponent {
  auth           = inject(AuthService);
  private http   = inject(HttpClient);
  private fb     = inject(FormBuilder);
  private messageService = inject(MessageService);

  saving = signal(false);

  form = this.fb.group({
    password_actual:    ['', Validators.required],
    nueva_password:     ['', [Validators.required, Validators.minLength(8)]],
    confirmar_password: ['', Validators.required],
  }, { validators: passwordMatchValidator });

  get passwordMismatch(): boolean {
    return this.form.hasError('passwordMismatch') && !!this.form.get('confirmar_password')?.touched;
  }

  getRolSeverity(rol: string): 'success' | 'warn' | 'danger' | 'info' {
    const map: Record<string, 'success' | 'warn' | 'danger' | 'info'> = {
      superadmin: 'danger', admin: 'warn', recepcion: 'info'
    };
    return map[rol] ?? 'info';
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.saving.set(true);

    const payload = {
      password_actual:  this.form.value.password_actual,
      nueva_password:   this.form.value.nueva_password,
    };

    this.http.put(`${environment.apiUrl}/auth/me/password`, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Contraseña actualizada correctamente' });
        this.form.reset();
        this.saving.set(false);
      },
      error: (err) => {
        this.saving.set(false);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail ?? 'Error al cambiar contraseña' });
      }
    });
  }
}