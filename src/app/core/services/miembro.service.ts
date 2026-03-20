import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Miembro {
  id: number;
  gym_id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  fecha_nacimiento?: string;
  estado: string;
  fecha_registro: string;
}

export interface MiembroCreate {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  fecha_nacimiento?: string;
  estado?: string;
  gym_id?: number;
}

@Injectable({ providedIn: 'root' })
export class MiembroService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/miembros`;

  getAll(): Observable<Miembro[]> {
    console.log('Fetching miembros from', this.apiUrl);
    return this.http.get<Miembro[]>(`${this.apiUrl}`);
  }

  getById(id: number): Observable<Miembro> {
    console.log('Fetching miembro with ID', id, 'from', this.apiUrl);
    return this.http.get<Miembro>(`${this.apiUrl}/${id}`);
  }

  buscar(q: string): Observable<Miembro[]> {
    return this.http.get<Miembro[]>(`${this.apiUrl}/buscar?q=${q}`);
  }

  create(data: MiembroCreate): Observable<Miembro> {
    return this.http.post<Miembro>(this.apiUrl, data);
  }

  update(id: number, data: Partial<MiembroCreate>): Observable<Miembro> {
    return this.http.put<Miembro>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}