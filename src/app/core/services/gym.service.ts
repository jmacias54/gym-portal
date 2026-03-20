import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Gym {
  id: number;
  nombre: string;
  direccion?: string;
  telefono?: string;
  activo: boolean;
}

@Injectable({ providedIn: 'root' })
export class GymService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/gyms`;

  getAll(): Observable<Gym[]> {
    return this.http.get<Gym[]>(this.apiUrl);
  }

  getById(id: number): Observable<Gym> {
    return this.http.get<Gym>(`${this.apiUrl}/${id}`);
  }

  create(data: Partial<Gym>): Observable<Gym> {
    return this.http.post<Gym>(this.apiUrl, data);
  }

  update(id: number, data: Partial<Gym>): Observable<Gym> {
    return this.http.put<Gym>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}