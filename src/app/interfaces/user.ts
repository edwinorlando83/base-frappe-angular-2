export interface User {
  name: string;
  email: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  username?: string;
  usuario_tipo?: string;
  federacion?: string;
  federacion_id?: string;
  colegio?: string;
  colegio_id?: string;
  role?: string;
  department?: string;
  isActive?: boolean;
  isAdmin?: boolean;
  lastLogin?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  avatar?: string;
  preferences?: UserPreferences;
}

// Interfaz para datos de usuario de Frappe
export interface FrappeUser {
  name: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  username?: string;
  enabled?: number;
  user_type?: string;
  creation?: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
}

export interface UserProfile {
  user: User;
  permissions: Permission[];
  roles: Role[];
  settings: Record<string, any>;
}

export interface Permission {
  name: string;
  doctype: string;
  permission: 'read' | 'write' | 'create' | 'delete' | 'submit' | 'cancel' | 'amend';
  level?: number;
}

export interface Role {
  name: string;
  description?: string;
  permissions: Permission[];
  isSystemRole?: boolean;
}

export interface UserSession {
  user: User;
  token: string;
  refreshToken?: string;
  expiresAt: Date;
  permissions: Permission[];
  roles: Role[];
  company?: string;
  companyName?: string;
  currency?: string;
  country?: string;
}

export interface UserActivity {
  id: string;
  user: string;
  action: string;
  doctype?: string;
  documentName?: string;
  timestamp: Date;
  ipAddress?: string;
  userAgent?: string;
  details?: Record<string, any>;
}
