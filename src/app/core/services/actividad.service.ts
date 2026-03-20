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

export interface ActividadCreate {
  nombre: string;
  descripcion?: string;
  activa?: boolean;
  gym_id?: number;
}

@Injectable({ providedIn: 'root' })
export class ActividadService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/actividades`;

  getAll(): Observable<Actividad[]> {
    return this.http.get<Actividad[]>(this.apiUrl);
  }

  create(data: ActividadCreate): Observable<Actividad> {
    return this.http.post<Actividad>(this.apiUrl, data);
  }

  update(id: number, data: Partial<ActividadCreate>): Observable<Actividad> {
    return this.http.put<Actividad>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}