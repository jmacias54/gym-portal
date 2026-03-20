import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Pago {
  id: number;
  gym_id: number;
  miembro_id: number;
  membresia_id: number;
  promocion_id?: number;
  precio_original: number;
  descuento_aplicado: number;
  precio_final: number;
  metodo_pago: string;
  fecha_pago: string;
  fecha_inicio: string;
  fecha_vencimiento: string;
}

export interface PagoCreate {
  miembro_id: number;
  membresia_id: number;
  promocion_id?: number;
  metodo_pago: string;
  gym_id?: number;
}

export interface PagoResumen {
  total_pagos: number;
  total_ingresos: number;
  total_descuentos: number;
}

@Injectable({ providedIn: 'root' })
export class PagoService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/pagos`;

  getAll(): Observable<Pago[]> {
    return this.http.get<Pago[]>(`${this.apiUrl}`);
  }

  getResumen(): Observable<PagoResumen> {
    return this.http.get<PagoResumen>(`${this.apiUrl}/resumen`);
  }

  getByMiembro(miembroId: number): Observable<Pago[]> {
    return this.http.get<Pago[]>(`${this.apiUrl}/miembro/${miembroId}`);
  }

  getMembresiaActiva(miembroId: number): Observable<Pago> {
    return this.http.get<Pago>(`${this.apiUrl}/miembro/${miembroId}/activa`);
  }

  create(data: PagoCreate): Observable<Pago> {
    return this.http.post<Pago>(this.apiUrl, data);
  }
}