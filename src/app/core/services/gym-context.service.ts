import { Injectable, signal, inject } from '@angular/core';
import { GymService, Gym } from './gym.service';

@Injectable({ providedIn: 'root' })
export class GymContextService {
  private gymService = inject(GymService);

  gymActivo = signal<Gym | null>(this._loadFromStorage());
  gyms = signal<Gym[]>([]);

  cargarGyms(): void {
    this.gymService.getAll().subscribe(gyms => {
      this.gyms.set(gyms);
    });
  }

  seleccionar(gym: Gym): void {
    this.gymActivo.set(gym);
    localStorage.setItem('gym_activo', JSON.stringify(gym));
  }

  limpiar(): void {
    this.gymActivo.set(null);
    localStorage.removeItem('gym_activo');
  }

  get gymId(): number | null {
    return this.gymActivo()?.id ?? null;
  }

  private _loadFromStorage(): Gym | null {
    const saved = localStorage.getItem('gym_activo');
    return saved ? JSON.parse(saved) : null;
  }
}