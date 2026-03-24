import { UserRole } from '../enums/user-role.enum';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;      
  email: string;
  password: string;
  role: string;
  profile?: string;   
}

export interface AuthResponse {
  id: number;
  name: string;
  email: string;
  role: string;
  profile?: string;
  message?: string;
  redirectUrl?: string;
}
