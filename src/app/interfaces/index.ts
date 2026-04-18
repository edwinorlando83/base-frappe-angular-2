// Interfaces de API
export * from './api';

// Interfaces de autenticación
export * from './login';

// Interfaces de dashboard
export * from './dashboard';

// Interfaces de UI
export * from './ui';

// Interfaces de usuario
export * from './user';

// Interfaces de documentos
export * from './document';

// Re-exportar tipos comunes
export type { 
  ApiResponse, 
  ApiError, 
  ApiPagination,
  ApiPaginatedResponse,
  ApiFilters,
  ApiConfig,
  ApiRequestOptions 
} from './api';

export type { 
  LoginRequest, 
  LoginResponse, 
  LoginForm 
} from './login';

export type { 
  DashboardStats, 
  Activity, 
  ChartData, 
  ChartDataset, 
  Widget, 
  WidgetConfig 
} from './dashboard';

export type { 
  MenuItem, 
  BreadcrumbItem, 
  Notification, 
  NotificationAction, 
  ThemeConfig, 
  UserPreferences 
} from './ui';

export type { 
  User, 
  UserProfile, 
  Permission, 
  Role, 
  UserSession, 
  UserActivity 
} from './user';

export type { 
  Document, 
  DocType, 
  DocField, 
  DocPerm, 
  DocAction, 
  Comment, 
  Attachment, 
  Version, 
  WorkflowState, 
  WorkflowTransition 
} from './document';