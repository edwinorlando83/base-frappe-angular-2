import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoadingComponent } from './shared/loading/loading.component';

@Component({
  selector: 'app-root',
 template: `<router-outlet></router-outlet>`,
  styleUrls: [],
  standalone: true,
  imports: [RouterOutlet, LoadingComponent],
})
export class AppComponent {}