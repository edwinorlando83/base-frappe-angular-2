import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ListaUsuarios } from './pages/users/lista-usuarios/lista-usuarios';
import { NotFoundComponent } from './pages/users/not-found.component';
import { AuthService } from './core/auth.service';

const authGuard = () => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  if (token && !authService.isTokenExpiringSoon()) {
    return true;
  }
  if (token) {
    return true;
  }
  authService.logout();
  return false;
};

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'notfound', component: NotFoundComponent },

  {
    path: '',
    canActivate: [() => authGuard()],
    loadComponent: () =>
      import('./layout/private-layout/private-layout.component').then(
        m => m.PrivateLayoutComponent
      ),
    children: [
      { path: 'dashboard', component: DashboardComponent },
      {
        path: 'users',
        children: [
          { path: 'list', component: ListaUsuarios },
        ],
      },
      {
        path: 'gestion',
        children: [
          { path: 'registros', component: NotFoundComponent },
          { path: 'procesos', component: NotFoundComponent },
          {
            path: 'categorias-deportivas',
            loadComponent: () => import('./pages/gestion/categoria-deportiva/categoria-deportiva-list/categoria-deportiva-list.component')
              .then(m => m.CategoriaDeportivaListComponent)
          },
          {
            path: 'categoria-deportiva/nueva',
            loadComponent: () => import('./pages/gestion/categoria-deportiva/categoria-deportiva-form/categoria-deportiva-form.component')
              .then(m => m.CategoriaDeportivaFormComponent)
          },
          {
            path: 'categoria-deportiva/editar/:id',
            loadComponent: () => import('./pages/gestion/categoria-deportiva/categoria-deportiva-form/categoria-deportiva-form.component')
              .then(m => m.CategoriaDeportivaFormComponent)
          },
          {
            path: 'categoria-deportiva/ver/:id',
            loadComponent: () => import('./pages/gestion/categoria-deportiva/categoria-deportiva-form/categoria-deportiva-form.component')
              .then(m => m.CategoriaDeportivaFormComponent)
          }
        ]
      },
      {
        path: 'reportes',
        children: [
          { path: 'general', component: NotFoundComponent }
        ]
      },
      {
        path: 'config',
        children: [
          { path: 'usuarios', component: NotFoundComponent },
          { path: 'sistema', component: NotFoundComponent }
        ]
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },

  { path: '**', redirectTo: '/notfound' },
];
