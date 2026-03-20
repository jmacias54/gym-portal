import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Actividad {
  id: number;
  gym_id: number;
  nombre: string;
  descripcion: string;
  activa: boolean;
}

export interface Membresia {
  id: number;
  gym_id: number;
  nombre: string;
  duracion_dias: number;
  precio_base: number;
  activa: boolean;
  actividades: Actividad[];
}

export interface MembresiaCreate {
  nombre: string;
  duracion_dias: number;
  precio_base: number;
  activa?: boolean;
  actividad_ids?: number[];
}

export interface MembresiaUpdate {
  nombre?: string;
  duracion_dias?: number;
  precio_base?: number;
  activa?: boolean;
  actividad_ids?: number[];
}

@Injectable({ providedIn: 'root' })
export class MembresiaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/membresias`;

  getAll(): Observable<Membresia[]> {
    return this.http.get<Membresia[]>(`${this.apiUrl}`);
  }

  getById(id: number): Observable<Membresia> {
    return this.http.get<Membresia>(`${this.apiUrl}/${id}`);
  }

  create(data: MembresiaCreate): Observable<Membresia> {
    return this.http.post<Membresia>(this.apiUrl, data);
  }

  update(id: number, data: MembresiaUpdate): Observable<Membresia> {
    return this.http.put<Membresia>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}