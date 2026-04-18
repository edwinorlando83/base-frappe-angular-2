export interface LoginRequest {
  usr: string;
  pwd: string;
}

export interface LoginResponse {
  success_key?: number;
  message?: string;
  usuario?: string;
  usuario_tipo?: string;
  federacion?: string;
  federacion_id?: string;
  colegio?: string;
  colegio_id?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  token?: string;
  site_name?: string;
  expires_in?: number;
  [key: string]: any;
}

export interface LoginForm {
  username: string;
  password: string;
}