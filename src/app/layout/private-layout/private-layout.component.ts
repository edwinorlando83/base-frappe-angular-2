import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-private-layout',
  template: `
    <div class="layout">
      <app-sidebar [isSidebarOpen]="isSidebarOpen" (closeSidebarEvent)="closeSidebar()"></app-sidebar>
      <div class="layout-main">
        <app-header (sidebarToggle)="toggleSidebar()"></app-header>
        <main class="layout-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, SidebarComponent],
  styles: [`
    .layout {
      display: flex;
      min-height: 100vh;
    }
    .layout-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      margin-left: 260px;
      transition: margin-left 0.3s ease;
    }
    .layout-content {
      flex: 1;
      padding: 1.5rem;
      background: #f8fafc;
      overflow-y: auto;
    }
    @media (max-width: 768px) {
      .layout-main {
        margin-left: 0;
      }
    }
  `]
})
export class PrivateLayoutComponent {
  isSidebarOpen = false;

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar() {
    this.isSidebarOpen = false;
  }
}