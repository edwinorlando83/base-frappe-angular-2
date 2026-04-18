import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, HostListener, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MenuService } from '../../core/menu.service';
import { MenuItem } from '../../config/menu.config';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
})
export class SidebarComponent implements OnInit {
  @Input() isSidebarOpen = false;
  @Output() closeSidebarEvent = new EventEmitter<void>();
  isMobileScreen = false;
  menuItems: MenuItem[] = [];

  constructor(private menuService: MenuService) { }

  ngOnInit() {
    this.menuItems = this.menuService.getMenuItems();
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.checkScreenSize();
  }

  checkScreenSize() {
    this.isMobileScreen = window.innerWidth < 768;
    if (!this.isMobileScreen && this.isSidebarOpen) {
      // Optional: logic to handle sidebar state on resize
    }
  }

  isMobile(): boolean {
    return this.isMobileScreen;
  }

  toggle(item: any) {
    item.expanded = !item.expanded;
  }

  closeSidebar() {
    this.closeSidebarEvent.emit();
  }
}