import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="d-flex align-items-center justify-content-center vh-100 bg-light">
      <div class="text-center">
        <div class="error mx-auto mb-4" data-text="404">
          <i class="fas fa-exclamation-triangle text-warning display-1"></i>
        </div>
        <h1 class="h2 mb-3 fw-bold">¡Oops! Página no encontrada</h1>
        <p class="text-muted mb-4">
          Lo sentimos, la página que estás buscando ya no existe o nunca existió.
        </p>
        <a
          routerLink="/"
          class="btn btn-primary px-4 py-2"
        >
          <i class="fas fa-home me-2"></i>Volver al Inicio
        </a>
      </div>
    </div>
  `,
  styles: [
    `
      .error {
        position: relative;
      }
      .error:before {
        content: attr(data-text);
        position: absolute;
        top: 0.1em;
        left: 0.1em;
        color: rgba(0, 0, 0, 0.05);
        font-size: 5rem;
        font-weight: bold;
      }
    `,
  ],
})
export class NotFoundComponent {}