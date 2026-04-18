import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private loadingCount = 0;

  public readonly loading$: Observable<boolean> = this.loadingSubject.asObservable().pipe(
    distinctUntilChanged()
  );

  constructor() {}

  show(message?: string): void {
    this.loadingCount++;
    if (this.loadingCount === 1) {
      this.loadingSubject.next(true);
    }
  }

  hide(): void {
    if (this.loadingCount > 0) {
      this.loadingCount--;
      if (this.loadingCount === 0) {
        this.loadingSubject.next(false);
      }
    }
  }

  hideAll(): void {
    this.loadingCount = 0;
    this.loadingSubject.next(false);
  }

  isLoading(): boolean {
    return this.loadingSubject.value;
  }

  async withLoading<T>(operation: () => Promise<T> | Observable<T>, message?: string): Promise<T> {
    this.show(message);
    try {
      const result = await operation();
      if (result instanceof Observable) {
        return new Promise<T>((resolve, reject) => {
          result.subscribe({
            next: (value) => {
              this.hide();
              resolve(value);
            },
            error: (error) => {
              this.hide();
              reject(error);
            },
            complete: () => {
              this.hide();
            }
          });
        });
      } else {
        this.hide();
        return result;
      }
    } catch (error) {
      this.hide();
      throw error;
    }
  }
}