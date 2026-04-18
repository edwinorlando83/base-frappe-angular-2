import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { MenuService } from '../../core/menu.service';
import { MenuItem } from '../../config/menu.config';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class HeaderComponent implements OnInit {
  @Output() sidebarToggle = new EventEmitter<void>();
  searchTerm = '';
  searchResults: MenuItem[] = [];
  showResults = false;
  userInitial = 'U';

  constructor(
    public authService: AuthService,
    private menuService: MenuService,
    private router: Router
  ) {}

  ngOnInit() {
    const user = this.authService.getUser();
    if (user?.user?.firstName) {
      this.userInitial = user.user.firstName.charAt(0).toUpperCase();
    }
  }

  onToggle() {
    this.sidebarToggle.emit();
  }

  logout() {
    this.authService.logout();
  }

  onSearch() {
    if (this.searchTerm.length > 0) {
      this.searchResults = this.menuService.search(this.searchTerm);
      this.showResults = true;
    } else {
      this.searchResults = [];
      this.showResults = false;
    }
  }

  navigateTo(item: MenuItem) {
    if (item.route) {
      this.router.navigate([item.route]);
      this.clearSearch();
    }
  }

  clearSearch() {
    this.searchTerm = '';
    this.searchResults = [];
    this.showResults = false;
  }

  onBlur() {
    setTimeout(() => {
      this.showResults = false;
    }, 200);
  }
}