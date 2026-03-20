import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StorageService } from './storage.service';
import { LoginRequest, TokenResponse, Usuario } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  // 👇 inject() se resuelve antes que los campos de clase
  private storage = inject(StorageService);
  private router = inject(Router);
  private http = inject(HttpClient);

  private _usuario = signal<Usuario | null>(this.storage.getUser());

  usuario = this._usuario.asReadonly();
  isAuthenticated = computed(() => !!this._usuario());
  isAdmin = computed(() => ['admin', 'superadmin'].includes(this._usuario()?.rol ?? ''));
  isSuperAdmin = computed(() => this._usuario()?.rol === 'superadmin');

  login(data: LoginRequest): Observable<TokenResponse> {
  return this.http.post<TokenResponse>(`${this.apiUrl}/login`, data).pipe(
    tap(res => {
      this.storage.setTokens(res.access_token, res.refresh_token);
      this.loadMe();
    })
  );
}

  loadMe(): void {
    this.http.get<Usuario>(`${this.apiUrl}/me`).subscribe(user => {
      this._usuario.set(user);
      this.storage.setUser(user);
    });
  }

  refresh(): Observable<TokenResponse> {
    const refresh_token = this.storage.getRefreshToken();
    return this.http.post<TokenResponse>(`${this.apiUrl}/refresh`, { refresh_token }).pipe(
      tap(res => this.storage.setTokens(res.access_token, res.refresh_token))
    );
  }

  logout(): void {
    this.storage.clear();
    this._usuario.set(null);
    localStorage.removeItem('gym_activo');  
    this.router.navigate(['/auth/login']);
  }
}