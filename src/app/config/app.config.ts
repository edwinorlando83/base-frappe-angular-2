import { environment } from '../../environments/environment';

export const AppConfig = {
  backEnd: environment.apiUrl,
  production: environment.production,
  apiTimeout: environment.apiTimeout,
  enableLogging: environment.enableLogging,
  sessionTimeout: environment.sessionTimeout
};
