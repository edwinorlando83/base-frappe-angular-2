import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4
}

export interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  message: string;
  context?: string;
  data?: any;
  userId?: string;
  sessionId?: string;
  url?: string;
  userAgent?: string;
  stackTrace?: string;
}

export interface LoggerConfig {
  enableConsole: boolean;
  enableRemote: boolean;
  minLevel: LogLevel;
  remoteEndpoint?: string;
  maxBufferSize: number;
  flushInterval: number;
}

@Injectable({
  providedIn: 'root'
})
export class LoggerService {
  private config: LoggerConfig;
  private logBuffer: LogEntry[] = [];
  private sessionId: string;
  private userId: string | null = null;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.config = {
      enableConsole: environment.enableLogging,
      enableRemote: environment.production,
      minLevel: environment.production ? LogLevel.WARN : LogLevel.DEBUG,
      remoteEndpoint: `${environment.apiUrl}/api/method/app.api.logs.create`,
      maxBufferSize: 100,
      flushInterval: 30000 // 30 segundos
    };

    // Configurar flush automático
    if (this.config.enableRemote) {
      setInterval(() => this.flushLogs(), this.config.flushInterval);
    }

    // Capturar errores globales
    this.setupGlobalErrorHandling();
  }

  private generateSessionId(): string {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private setupGlobalErrorHandling(): void {
    // Capturar errores no manejados
    window.addEventListener('error', (event: ErrorEvent) => {
      this.error('Error no manejado', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error?.stack || event.error?.message
      }, 'GlobalErrorHandler');
    });

    // Capturar promesas rechazadas
    window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
      this.error('Promesa rechazada no manejada', {
        reason: event.reason,
        type: typeof event.reason
      }, 'GlobalRejectionHandler');
    });
  }

  setUserId(userId: string): void {
    this.userId = userId;
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.config.minLevel;
  }

  private createLogEntry(
    level: LogLevel,
    message: string,
    data?: any,
    context?: string
  ): LogEntry {
    const entry: LogEntry = {
      timestamp: new Date(),
      level,
      message,
      context,
      data,
      userId: this.userId || undefined,
      sessionId: this.sessionId,
      url: window.location.href,
      userAgent: navigator.userAgent
    };

    // Agregar stack trace para errores
    if (level >= LogLevel.ERROR && data?.stack) {
      entry.stackTrace = data.stack;
    }

    return entry;
  }

  private log(entry: LogEntry): void {
    if (!this.shouldLog(entry.level)) {
      return;
    }

    // Log a consola
    if (this.config.enableConsole) {
      this.logToConsole(entry);
    }

    // Agregar a buffer para envío remoto
    if (this.config.enableRemote) {
      this.logBuffer.push(entry);
      
      // Flush si el buffer está lleno
      if (this.logBuffer.length >= this.config.maxBufferSize) {
        this.flushLogs();
      }
    }
  }

  private logToConsole(entry: LogEntry): void {
    const logMessage = `[${this.formatTimestamp(entry.timestamp)}] [${LogLevel[entry.level]}] ${entry.message}`;
    const logData = {
      context: entry.context,
      data: entry.data,
      userId: entry.userId,
      sessionId: entry.sessionId,
      url: entry.url
    };

    switch (entry.level) {
      case LogLevel.DEBUG:
        console.debug(logMessage, logData);
        break;
      case LogLevel.INFO:
        console.info(logMessage, logData);
        break;
      case LogLevel.WARN:
        console.warn(logMessage, logData);
        break;
      case LogLevel.ERROR:
      case LogLevel.FATAL:
        console.error(logMessage, logData);
        if (entry.stackTrace) {
          console.error('Stack trace:', entry.stackTrace);
        }
        break;
    }
  }

  private formatTimestamp(date: Date): string {
    return date.toISOString();
  }

  private async flushLogs(): Promise<void> {
    if (this.logBuffer.length === 0) return;

    const logsToSend = [...this.logBuffer];
    this.logBuffer = [];

    try {
      // En un caso real, aquí se enviarían los logs al servidor
      // Por ahora solo los mostramos en consola si está habilitado
      if (this.config.enableConsole) {
        console.log(`Enviando ${logsToSend.length} logs al servidor...`);
      }

      // Simular envío asíncrono
      await this.sendLogsToServer(logsToSend);
    } catch (error) {
      // Si falla, devolver los logs al buffer
      this.logBuffer.unshift(...logsToSend);
      
      // Si el buffer es muy grande, limpiar los más antiguos
      if (this.logBuffer.length > this.config.maxBufferSize * 2) {
        this.logBuffer = this.logBuffer.slice(-this.config.maxBufferSize);
      }
    }
  }

  private async sendLogsToServer(logs: LogEntry[]): Promise<void> {
    // Simular envío al servidor
    return new Promise((resolve) => {
      setTimeout(() => {
        if (this.config.enableConsole) {
          console.log('Logs enviados exitosamente:', logs.length);
        }
        resolve();
      }, 1000);
    });
  }

  // Métodos públicos para logging
  debug(message: string, data?: any, context?: string): void {
    this.log(this.createLogEntry(LogLevel.DEBUG, message, data, context));
  }

  info(message: string, data?: any, context?: string): void {
    this.log(this.createLogEntry(LogLevel.INFO, message, data, context));
  }

  warn(message: string, data?: any, context?: string): void {
    this.log(this.createLogEntry(LogLevel.WARN, message, data, context));
  }

  error(message: string, data?: any, context?: string): void {
    this.log(this.createLogEntry(LogLevel.ERROR, message, data, context));
  }

  fatal(message: string, data?: any, context?: string): void {
    this.log(this.createLogEntry(LogLevel.FATAL, message, data, context));
  }

  // Método para limpiar logs del buffer
  clearBuffer(): void {
    this.logBuffer = [];
  }

  // Método para obtener estadísticas de logging
  getStats(): { bufferSize: number; config: LoggerConfig } {
    return {
      bufferSize: this.logBuffer.length,
      config: { ...this.config }
    };
  }
}