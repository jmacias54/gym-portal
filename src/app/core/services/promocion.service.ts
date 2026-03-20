import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Promocion {
  id: number;
  gym_id: number;
  nombre: string;
  descripcion?: string;
  tipo_descuento: string;
  valor_descuento: number;
  fecha_inicio: string;
  fecha_fin: string;
  activa: boolean;
}

export interface PromocionCreate {
  nombre: string;
  descripcion?: string;
  tipo_descuento: string;
  valor_descuento: number;
  fecha_inicio: string;
  fecha_fin: string;
  activa?: boolean;
  gym_id?: number;
}

@Injectable({ providedIn: 'root' })
export class PromocionService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/promociones`;

  getAll(): Observable<Promocion[]> {
    return this.http.get<Promocion[]>(this.apiUrl);
  }

  getActivas(): Observable<Promocion[]> {
    return this.http.get<Promocion[]>(`${this.apiUrl}/activas`);
  }

  create(data: PromocionCreate): Observable<Promocion> {
    return this.http.post<Promocion>(this.apiUrl, data);
  }

  update(id: number, data: Partial<PromocionCreate>): Observable<Promocion> {
    return this.http.put<Promocion>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}