import { Component, OnInit, OnDestroy } from '@angular/core';
import { LoadingService } from '../../core/loading.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-loading-spinner',
  templateUrl: './loading-spinner.component.html',
  styleUrl :  './loading-spinner.component.css' ,  
  standalone: true,
})
export class LoadingSpinnerComponent implements OnInit, OnDestroy {
  isLoading = false;
  private subscription: Subscription = new Subscription();

  constructor(private loadingService: LoadingService) {}

  ngOnInit() {
    this.subscription = this.loadingService.loading$.subscribe((loading) => {
      // Pequeño delay para evitar parpadeo en peticiones muy rápidas
      if (loading) {
        setTimeout(() => {
          this.isLoading = true;
        }, 100);
      } else {
        this.isLoading = false;
      }
    });
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}