// src/app/services/frappe-api.service.ts
import { Injectable } from "@angular/core"
import { HttpClient, HttpParams, HttpHeaders } from "@angular/common/http"
import { Observable, throwError } from "rxjs"
import { map, catchError, timeout } from "rxjs/operators"
import { AppConfig } from "../config/app.config"
import { AlertService } from "./alert.service"
import { LoggerService } from "./logger.service"
import { ApiResponse, ApiError, ApiRequestOptions } from "../interfaces/api"


interface FrappeListResponse<T> { data: T[] }
interface FrappeSingleResponse<T> { data: T }
interface FrappeMessageResponse { message: any }

interface ListOptions {
  fields?: string[]
  filters?: [string, string, any][]
  orFilters?: [string, string, any][]
  orderBy?: string
  limitStart?: number
  limitPageLength?: number
  limit?: number
  asDict?: boolean
  debug?: boolean
}

@Injectable({
  providedIn: "root",
})
export class FrappeApiService {
  private readonly baseResourceUrl = `${AppConfig.backEnd}/api/resource`
  private readonly baseMethodUrl = `${AppConfig.backEnd}/api/method`
  private readonly apiTimeout = AppConfig.apiTimeout || 30000;

  constructor(
    private http: HttpClient,
    private alertService: AlertService,
    private logger: LoggerService
  ) { }

  // --- Headers con token ---
  private getHeaders(token?: string | null): HttpHeaders {
    let headers = new HttpHeaders({
      "Content-Type": "application/json"
    });
    if (token) {
      headers = headers.set("Authorization", token);
    }
    return headers;
  }

  private handleError(error: any, context?: string, onUnauthorized?: () => void): Observable<never> {
    let apiError: ApiError;

    if (error.error && typeof error.error === 'object') {
      apiError = {
        message: error.error.message || 'Error desconocido',
        code: error.error.code || 'UNKNOWN_ERROR',
        status: error.status,
        details: error.error.traceback || error.error.errors
      };
    } else {
      apiError = {
        message: error.message || 'Error de conexión',
        code: 'NETWORK_ERROR',
        status: error.status || 0,
        details: error.error?.details
      };
    }

    // Log del error con contexto
    this.logger.error('Error en API Frappe', {
      error: apiError,
      context: context || 'API Request',
      url: error.url,
      status: error.status,
      statusText: error.statusText
    }, 'FrappeService');

    // Auto-logout en caso de 401
    if (apiError.status === 401 && onUnauthorized) {
      this.logger.warn('Sesión expirada - auto-logout', {}, 'AuthService');
      onUnauthorized();
    }

    return throwError(() => apiError);
  }

  // --- CRUD DocTypes ---
  list<T>(doctype: string, options: ListOptions = {}, requestOptions?: ApiRequestOptions, onUnauthorized?: () => void): Observable<ApiResponse<T[]>> {
    this.logger.debug(`Listando ${doctype}`, { options }, 'FrappeService');

    let params = new HttpParams()

    if (options.fields) params = params.set("fields", JSON.stringify(options.fields))
    if (options.filters) params = params.set("filters", JSON.stringify(options.filters))
    if (options.orFilters) params = params.set("or_filters", JSON.stringify(options.orFilters))
    if (options.orderBy) params = params.set("order_by", options.orderBy)
    if (options.limitStart !== undefined) params = params.set("limit_start", options.limitStart.toString())
    if (options.limitPageLength !== undefined) params = params.set("limit_page_length", options.limitPageLength.toString())
    if (options.limit !== undefined) params = params.set("limit", options.limit.toString())
    if (options.asDict !== undefined) params = params.set("as_dict", options.asDict.toString())
    if (options.debug) params = params.set("debug", "True")

    const timeoutValue = requestOptions?.timeout || this.apiTimeout;
    const authToken = undefined;


    return this.http
      .get<FrappeListResponse<T>>(`${this.baseResourceUrl}/${doctype}`, {
        headers: this.getHeaders(authToken ?? undefined),
        params,
        withCredentials: requestOptions?.withCredentials || false
      })
      .pipe(
        timeout(timeoutValue),
        map((res) => {
          this.logger.info(`Listado exitoso de ${doctype}`, {
            count: res.data?.length || 0,
            doctype
          }, 'FrappeService');
          return { data: res.data } as ApiResponse<T[]>;
        }),
        catchError(error => this.handleError(error, `List ${doctype}`, onUnauthorized))
      )
  }



  // Método para obtener el token de manera más segura
  getTokenFromAuthService(): string | null {
    // En un entorno real, deberías inyectar AuthService aquí
    // Por ahora, simplemente intentamos obtenerlo de localStorage
    try {
      const encryptedToken = localStorage.getItem('frappe_auth_token_encrypted');
      if (encryptedToken) {
        // Para este caso, simplemente retornamos null para evitar errores
        // En un entorno real, necesitarías implementar la desencriptación
        return null;
      }
      return null;
    } catch (error) {
      console.error('Error al obtener token desde AuthService:', error);
      return null;
    }
  }

  get<T>(doctype: string, name: string, fields?: string[], requestOptions?: ApiRequestOptions, token?: string, onUnauthorized?: () => void): Observable<ApiResponse<T>> {
    this.logger.debug(`Obteniendo ${doctype} con ID: ${name}`, { doctype, name }, 'FrappeService');

    let params = new HttpParams()
    if (fields) params = params.set("fields", JSON.stringify(fields))

    const timeoutValue = requestOptions?.timeout || this.apiTimeout;
    const authToken = token || undefined;

    return this.http
      .get<FrappeSingleResponse<T>>(`${this.baseResourceUrl}/${doctype}/${name}`, {
        headers: this.getHeaders(authToken),
        params,
        withCredentials: requestOptions?.withCredentials || false
      })
      .pipe(
        timeout(timeoutValue),
        map((res) => {
          this.logger.info(`Obtenido exitosamente ${doctype} con ID: ${name}`, { doctype, name }, 'FrappeService');
          return { data: res.data } as ApiResponse<T>;
        }),
        catchError(error => this.handleError(error, `Get ${doctype} ${name}`, onUnauthorized))
      )
  }

  create<T>(doctype: string, data: Partial<T>, requestOptions?: ApiRequestOptions, token?: string, onUnauthorized?: () => void): Observable<ApiResponse<T>> {
    const timeoutValue = requestOptions?.timeout || this.apiTimeout;
    const authToken = token || undefined;

    this.logger.debug(`Creando ${doctype}`, { doctype, data: this.sanitizeData(data) }, 'FrappeService');

    return this.http
      .post<FrappeSingleResponse<T>>(`${this.baseResourceUrl}/${doctype}`, data, {
        headers: this.getHeaders(authToken),
        withCredentials: requestOptions?.withCredentials || false
      })
      .pipe(
        timeout(timeoutValue),
        map((res) => {
          this.logger.info(`Creado exitosamente ${doctype}`, {
            doctype,
            name: (res.data as any)?.name || 'N/A'
          }, 'FrappeService');
          return { data: res.data } as ApiResponse<T>;
        }),
        catchError(error => this.handleError(error, `Create ${doctype}`, onUnauthorized))
      )
  }

  update<T>(doctype: string, name: string, data: Partial<T>, requestOptions?: ApiRequestOptions, token?: string, onUnauthorized?: () => void): Observable<ApiResponse<T>> {
    const timeoutValue = requestOptions?.timeout || this.apiTimeout;
    const authToken = token || undefined;

    this.logger.debug(`Actualizando ${doctype} con ID: ${name}`, { doctype, name, data: this.sanitizeData(data) }, 'FrappeService');

    return this.http
      .put<FrappeSingleResponse<T>>(`${this.baseResourceUrl}/${doctype}/${name}`, data, {
        headers: this.getHeaders(authToken),
        withCredentials: requestOptions?.withCredentials || false
      })
      .pipe(
        timeout(timeoutValue),
        map((res) => {
          this.logger.info(`Actualizado exitosamente ${doctype} con ID: ${name}`, { doctype, name }, 'FrappeService');
          return { data: res.data } as ApiResponse<T>;
        }),
        catchError(error => this.handleError(error, `Update ${doctype} ${name}`, onUnauthorized))
      )
  }

  delete<T>(doctype: string, name: string, requestOptions?: ApiRequestOptions, token?: string, onUnauthorized?: () => void): Observable<ApiResponse<T>> {
    const timeoutValue = requestOptions?.timeout || this.apiTimeout;
    const authToken = token || undefined;

    this.logger.debug(`Eliminando ${doctype} con ID: ${name}`, { doctype, name }, 'FrappeService');

    return this.http
      .delete<FrappeMessageResponse>(`${this.baseResourceUrl}/${doctype}/${name}`, {
        headers: this.getHeaders(authToken),
        withCredentials: requestOptions?.withCredentials || false
      })
      .pipe(
        timeout(timeoutValue),
        map((res) => {
          this.logger.info(`Eliminado exitosamente ${doctype} con ID: ${name}`, { doctype, name }, 'FrappeService');
          return { data: res.message } as ApiResponse<T>;
        }),
        catchError(error => this.handleError(error, `Delete ${doctype} ${name}`, onUnauthorized))
      )
  }

  // --- Métodos whitelisted ---
  call<T>(method: string, params?: any, body?: any, requestOptions?: ApiRequestOptions, token?: string, onUnauthorized?: () => void): Observable<ApiResponse<T>> {
    const url = `${this.baseMethodUrl}/${method}`;
    const timeoutValue = requestOptions?.timeout || this.apiTimeout;
    const authToken = token || undefined;

    let request$: Observable<any>;

    this.logger.debug(`Llamando método: ${method}`, { method, args: this.sanitizeData(body || params) }, 'FrappeService');

    if (body !== undefined) {
      // POST
      request$ = this.http.post(url, body, {
        headers: this.getHeaders(authToken),
        withCredentials: requestOptions?.withCredentials || false
      });
    } else {
      // GET
      let httpParams = new HttpParams();
      if (params) {
        Object.keys(params).forEach((k) => (httpParams = httpParams.set(k, params[k])));
      }
      request$ = this.http.get(url, {
        headers: this.getHeaders(authToken),
        params: httpParams,
        withCredentials: requestOptions?.withCredentials || false
      });
    }

    // Normalizar la respuesta: si viene con {message: ...}, devolvemos solo message
    return request$.pipe(
      timeout(timeoutValue),
      map((res) => {
        const data = res && res.message !== undefined ? res.message : res;
        this.logger.info(`Método ejecutado exitosamente: ${method}`, { method }, 'FrappeService');
        return { data } as ApiResponse<T>;
      }),
      catchError(error => this.handleError(error, `Call ${method}`, onUnauthorized))
    );
  }

  uploadFile(file: File, args?: any, options?: ApiRequestOptions, token?: string, onUnauthorized?: () => void): Observable<ApiResponse<any>> {
    this.logger.debug(`Subiendo archivo`, {
      filename: file.name,
      size: file.size,
      type: file.type
    }, 'FrappeService');

    const formData = new FormData();
    formData.append('file', file);
    if (args) {
      Object.keys(args).forEach(key => {
        formData.append(key, args[key]);
      });
    }

    return this.http.post<ApiResponse<any>>(`${this.baseMethodUrl}/upload_file`, formData, {
      headers: this.getHeaders(token), // multipart/form-data
      withCredentials: options?.withCredentials || false
    }).pipe(
      map(response => {
        this.logger.info(`Archivo subido exitosamente`, {
          filename: file.name,
          file_url: response.data?.file_url
        }, 'FrappeService');
        return response;
      }),
      catchError(error => this.handleError(error, 'Upload File', onUnauthorized))
    );
  }

  private sanitizeData(data: any): any {
    if (!data || typeof data !== 'object') return data;

    const sensitiveKeys = ['password', 'token', 'secret', 'key', 'auth'];
    const sanitized = { ...data };

    Object.keys(sanitized).forEach(key => {
      if (sensitiveKeys.some(sensitive => key.toLowerCase().includes(sensitive))) {
        sanitized[key] = '[REDACTED]';
      } else if (typeof sanitized[key] === 'object') {
        sanitized[key] = this.sanitizeData(sanitized[key]);
      }
    });

    return sanitized;
  }

}
