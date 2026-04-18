import { Injectable } from '@angular/core';
import { AppConfig } from '../config/app.config';

@Injectable({
  providedIn: 'root'
})
export class CryptoService {
  private readonly secretKey = 'frappe-app-secret-key-2024';

  constructor() {}

  encrypt(data: string): string {
    if (!AppConfig.production) {
      return btoa(data); // Base64 para desarrollo
    }
    
    // Implementación simple de cifrado para producción
    let result = '';
    for (let i = 0; i < data.length; i++) {
      result += String.fromCharCode(
        data.charCodeAt(i) ^ this.secretKey.charCodeAt(i % this.secretKey.length)
      );
    }
    return btoa(result);
  }

  decrypt(data: string): string {
    if (!AppConfig.production) {
      return atob(data); // Base64 para desarrollo
    }
    
    try {
      const decoded = atob(data);
      let result = '';
      for (let i = 0; i < decoded.length; i++) {
        result += String.fromCharCode(
          decoded.charCodeAt(i) ^ this.secretKey.charCodeAt(i % this.secretKey.length)
        );
      }
      return result;
    } catch (error) {
      console.error('Error al desencriptar:', error);
      return '';
    }
  }

  // Método para limpiar datos sensibles
  clearSensitiveData(): void {
    sessionStorage.clear();
    // Limpiar cualquier dato temporal sensible
  }
}