import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../core/loading.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="isLoading" class="loading-overlay">
      <div class="loading-container">
        <div class="loading-spinner">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Cargando...</span>
          </div>
        </div>
        <div *ngIf="message" class="loading-message">
          {{ message }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      backdrop-filter: blur(2px);
    }

    .loading-container {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      text-align: center;
      min-width: 200px;
    }

    .loading-spinner {
      margin-bottom: 1rem;
    }

    .spinner-border {
      width: 3rem;
      height: 3rem;
      border-width: 0.3em;
    }

    .loading-message {
      color: #333;
      font-size: 1rem;
      font-weight: 500;
      margin-top: 1rem;
    }

    /* Dark mode support */
    @media (prefers-color-scheme: dark) {
      .loading-container {
        background: #2d3748;
        color: #e2e8f0;
      }
      
      .loading-message {
        color: #e2e8f0;
      }
    }

    /* Responsive */
    @media (max-width: 576px) {
      .loading-container {
        margin: 1rem;
        padding: 1.5rem;
      }
      
      .spinner-border {
        width: 2.5rem;
        height: 2.5rem;
      }
    }
  `]
})
export class LoadingComponent implements OnInit, OnDestroy {
  isLoading = false;
  message = '';
  private loadingSubscription?: Subscription;

  constructor(private loadingService: LoadingService) {}

  ngOnInit(): void {
    this.loadingSubscription = this.loadingService.loading$.subscribe(
      loading => {
        this.isLoading = loading;
      }
    );
  }

  ngOnDestroy(): void {
    if (this.loadingSubscription) {
      this.loadingSubscription.unsubscribe();
    }
  }
}