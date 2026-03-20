export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  gym_id: number;
  activo: boolean;
  gym_nombre?: string;
}