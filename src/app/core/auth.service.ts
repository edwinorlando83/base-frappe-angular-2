import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, catchError, tap, finalize } from 'rxjs/operators';
import { FrappeApiService } from './frappe.service';
import { CryptoService } from './crypto.service';
import { AlertService } from './alert.service';
import { LoadingService } from './loading.service';
import { LoggerService } from './logger.service';
import { UserSession, User, LoginRequest, LoginResponse, ApiResponse } from '../interfaces';
import { AppApiCustom } from '../config/app.api_custom';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<UserSession | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private readonly tokenKey = 'frappe_auth_token_encrypted';
  private readonly userKey = 'frappe_current_user_encrypted';

  constructor(
    private router: Router,
    private frappe: FrappeApiService,
    private cryptoService: CryptoService,
    private alert: AlertService,
    private loading: LoadingService,
    private logger: LoggerService
  ) { }

  setToken(token: string): void {
    try {
      const encryptedToken = this.cryptoService.encrypt(token);
      sessionStorage.setItem(this.tokenKey, encryptedToken);
    } catch (error) {
      console.error('Error al guardar token:', error);
    }
  }

  getToken(): string | null {
    try {
      const encryptedToken = sessionStorage.getItem(this.tokenKey);
      if (!encryptedToken) return null;

      return this.cryptoService.decrypt(encryptedToken);
    } catch (error) {
      console.error('Error al obtener token:', error);
      return null;
    }
  }

  clearToken(): void {
    sessionStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.userKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  private clearUser(): void {
    this.logger.debug('Limpiando datos de usuario', {}, 'AuthService');
    this.clearToken();
    this.cryptoService.clearSensitiveData();
    this.currentUserSubject.next(null);
    this.logger.info('Datos de usuario limpiados', {}, 'AuthService');
  }

  logout(): void {

    this.logger.info('Cerrando sesión', { userId: this.currentUserSubject.value?.user }, 'AuthService');

    this.frappe.call('logout', undefined, undefined, undefined, this.getToken() || undefined).subscribe({
      next: () => {
        this.logger.info('Sesión cerrada exitosamente', {}, 'AuthService');
        this.clearUser();
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this.logger.warn('Error al cerrar sesión', { error: error.message }, 'AuthService');
        this.clearUser();
        this.router.navigate(['/login']);
      }
    });
  }

  getUser(): UserSession | null {
    try {
      const encryptedUser = sessionStorage.getItem(this.userKey);
      if (!encryptedUser) return null;

      const decryptedUser = this.cryptoService.decrypt(encryptedUser);
      const user = JSON.parse(decryptedUser);

      if (typeof user !== 'object' || user === null) {
        console.warn('Datos de usuario no son un objeto válido');
        return null;
      }
      return user as UserSession;
    } catch (error) {
      console.error('Error al parsear usuario:', error);
      return null;
    }
  }

  setUser(user: UserSession): void {
    try {
      const userString = JSON.stringify(user);
      const encryptedUser = this.cryptoService.encrypt(userString);
      sessionStorage.setItem(this.userKey, encryptedUser);
    } catch (error) {
      console.error('Error al guardar usuario:', error);
    }
  }

  // Método para verificar si el token está próximo a expirar
  isTokenExpiringSoon(): boolean {
    const token = this.getToken();
    if (!token) return true;

    try {
      // Decodificar el token JWT para obtener la fecha de expiración
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000; // Convertir a milisegundos
      const now = Date.now();
      const timeUntilExpiry = exp - now;

      // Considerar expirando si faltan menos de 5 minutos
      return timeUntilExpiry < 300000;
    } catch (error) {
      console.error('Error al verificar expiración del token:', error);
      return true;
    }
  }

login(credentials: LoginRequest): Observable<ApiResponse<LoginResponse> | null> {
    return new Observable<ApiResponse<LoginResponse> | null>(observer => {
      this.loading.show('Iniciando sesión...');

      this.frappe.call<LoginResponse>(AppApiCustom.login, {}, credentials, undefined, undefined, () => this.logout()).pipe(
        tap((response: ApiResponse<LoginResponse>) => {
          if (response?.data?.token) {
            const loginData = response.data;
            const token = loginData.token!;

            this.setToken(token);

            let displayName = loginData.name || loginData.usuario || 'Usuario';
            if (loginData.first_name) {
              displayName = loginData.first_name + (loginData.last_name ? ' ' + loginData.last_name : '');
            }

            const userSession: UserSession = {
              user: {
                name: loginData.name || loginData.usuario || '',
                email: loginData.usuario || loginData.email || '',
                firstName: displayName,
                lastName: loginData.last_name || '',
                fullName: displayName,
                username: loginData.usuario || loginData.email || '',
                usuario_tipo: loginData.usuario_tipo || 'USUARIO',
                federacion: loginData.federacion,
                federacion_id: loginData.federacion_id,
                colegio: loginData.colegio,
                colegio_id: loginData.colegio_id,
                role: loginData.usuario_tipo || 'USUARIO'
              },
              token: token,
              expiresAt: new Date(Date.now() + (loginData.expires_in || 86400) * 1000),
              permissions: [],
              roles: [{ name: loginData.usuario_tipo || 'USUARIO', permissions: [] }]
            };

            this.setUser(userSession);
            this.currentUserSubject.next(userSession);
          } else {
            observer.next(response);
          }
        }),
        catchError((error) => {
          this.logger.error('Error en inicio de sesión', {
            error: error.message,
            username: credentials.usr
          }, 'AuthService');
          this.alert.error('Error', error.message || 'Error en el inicio de sesión');
          return of(null);
        }),
        finalize(() => {
          this.loading.hide();
        })
      ).subscribe({
        next: (result) => {
          observer.next(result);
          observer.complete();
        },
        error: (error) => {
          observer.error(error);
        }
      });
    });
  }

  // Verificar sesión actual
  checkSession(): Observable<boolean> {
    const token = this.getToken();
    const user = this.getUser();

    if (!token || !user) {
      return of(false);
    }

    if (this.isTokenExpiringSoon()) {
      this.logout();
      return of(false);
    }

    this.currentUserSubject.next(user);
    return of(true);
  }

  // Obtener permisos del usuario actual
  hasPermission(doctype: string, permission: string): boolean {
    const user = this.getUser();
    if (!user) return false;

    return user.permissions.some(p =>
      p.doctype === doctype &&
      p.permission === permission
    );
  }

  // Verificar si el usuario tiene un rol específico
  hasRole(roleName: string): boolean {
    const user = this.getUser();
    if (!user) return false;

    return user.roles.some(r => r.name === roleName);
  }

  // Actualizar perfil de usuario
  updateProfile(profileData: Partial<User>): Observable<ApiResponse<User> | null> {
    const user = this.getUser();
    if (!user) return of(null);

    return this.frappe.update<User>('User', user.user.name, profileData, undefined, this.getToken() || undefined, () => this.logout()).pipe(
      tap((response: ApiResponse<User>) => {
        if (response?.data) {
          const updatedUser: UserSession = {
            ...user,
            user: response.data
          };
          this.setUser(updatedUser);
          this.currentUserSubject.next(updatedUser);
          this.alert.success('Éxito', 'Perfil actualizado correctamente');
        }
      }),
      catchError((error) => {
        this.alert.error('Error', error.message || 'Error al actualizar perfil');
        return of(null);
      })
    );
  }
}