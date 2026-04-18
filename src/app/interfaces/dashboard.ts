import { CurrentUser } from './auth';

// Interfaces para Dashboard y estadísticas
export interface DashboardStats {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  pendingTasks: number;
  completionRate: number;
  recentActivity: Activity[];
}

export interface Activity {
  id: string;
  user: CurrentUser;
  action: string;
  timestamp: Date;
  type: 'info' | 'success' | 'warning' | 'error';
  details?: any;
}

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
  fill?: boolean;
}

// Interfaces para widgets
export interface Widget {
  id: string;
  title: string;
  type: 'stats' | 'chart' | 'list' | 'activity';
  data: any;
  size: 'small' | 'medium' | 'large';
  refreshInterval?: number;
}

export interface WidgetConfig {
  id: string;
  title: string;
  type: 'stats' | 'chart' | 'list' | 'activity';
  size: 'small' | 'medium' | 'large';
  refreshInterval?: number;
  dataSource: string;
  filters?: Record<string, any>;
}