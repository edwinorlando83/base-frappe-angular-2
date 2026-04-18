// Interfaces para componentes y layouts
export interface MenuItem {
  id: string;
  title: string;
  icon?: string;
  route?: string;
  external?: boolean;
  children?: MenuItem[];
  permission?: string;
  badge?: {
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
  };
  separator?: boolean;
  order?: number;
}

export interface BreadcrumbItem {
  label: string;
  route?: string;
  icon?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  read: boolean;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  label: string;
  action: () => void;
  style?: 'primary' | 'secondary' | 'danger';
}

export interface ThemeConfig {
  mode: 'light' | 'dark' | 'auto';
  primaryColor?: string;
  fontSize?: 'small' | 'medium' | 'large';
  compactMode?: boolean;
}

export interface UserPreferences {
  theme: ThemeConfig;
  language: string;
  timezone: string;
  notifications: {
    email: boolean;
    push: boolean;
    inApp: boolean;
  };
  dashboard: {
    widgets: string[];
    layout: 'grid' | 'list';
  };
}