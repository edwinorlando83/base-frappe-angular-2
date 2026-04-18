import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { FrappeApiService } from '../../core/frappe.service';

interface StatCard {
  title: string;
  value: number;
  icon: string;
  color: string;
  trend?: string;
}

interface DocTypeItem {
  name: string;
  label: string;
  count: number;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule],
})
export class DashboardComponent implements OnInit {
  user: any = null;
  stats: StatCard[] = [];
  recentDocTypes: DocTypeItem[] = [];
  loading = true;

  constructor(
    private authService: AuthService,
    private frappeApi: FrappeApiService,
    private router: Router
  ) {}

  ngOnInit() {
    this.user = this.authService.getUser();
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.loading = true;
    const userDocTypes = ['User', 'Role', 'DocType', 'Workflow', 'Print Format', 'Report'];
    const docTypeLabels: { [key: string]: string } = {
      'User': 'Usuarios',
      'Role': 'Roles',
      'DocType': 'DocTypes',
      'Workflow': 'Flujos',
      'Print Format': 'Formatos',
      'Report': 'Reportes'
    };
    const docTypeIcons: { [key: string]: string } = {
      'User': 'user',
      'Role': 'shield',
      'DocType': 'file-text',
      'Workflow': 'git-branch',
      'Print Format': 'layout',
      'Report': 'bar-chart'
    };
    const docTypeColors: { [key: string]: string } = {
      'User': '#667eea',
      'Role': '#f093fb',
      'DocType': '#4facfe',
      'Workflow': '#43e97b',
      'Print Format': '#fa709a',
      'Report': '#fccb90'
    };

    this.stats = [
      { title: 'Bienvenido', value: 1, icon: 'home', color: '#667eea', trend: this.user?.user?.firstName || 'Usuario' },
      { title: 'Documentos', value: 0, icon: 'folder', color: '#f093fb', trend: 'Cargando...' },
      { title: 'Reportes', value: 0, icon: 'bar-chart', color: '#4facfe', trend: 'Cargando...' },
      { title: 'Workflows', value: 0, icon: 'git-branch', color: '#43e97b', trend: 'Cargando...' }
    ];

    this.recentDocTypes = userDocTypes.map(dt => ({
      name: dt,
      label: docTypeLabels[dt] || dt,
      count: 0,
      icon: docTypeIcons[dt] || 'file',
      color: docTypeColors[dt] || '#667eea'
    }));

    this.frappeApi.list('DocType', { limit: 1 }).subscribe({
      next: () => {
        this.stats[1].value = this.recentDocTypes.length;
        this.stats[1].trend = `${this.recentDocTypes.length} módulos`;
        this.loading = false;
      },
      error: () => {
        this.stats[1].value = 0;
        this.stats[1].trend = 'Sin acceso';
        this.loading = false;
      }
    });
  }

  getUserInitials(): string {
    if (!this.user?.user?.fullName) return '?';
    const names = this.user.user.fullName.split(' ');
    return names.slice(0, 2).map((n: string) => n[0]).join('').toUpperCase();
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  logout() {
    this.authService.logout();
  }
}