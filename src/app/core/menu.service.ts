import { Injectable } from '@angular/core';
import { MenuItem, UserRole, DEFAULT_MENU } from '../config/menu.config';
import { AuthService } from './auth.service';
import { getMenuByRole } from '../config/menu.index';

@Injectable({
    providedIn: 'root'
})
export class MenuService {
    private menuItems: MenuItem[] = [];
    private currentRole: UserRole = 'USUARIO';

    constructor(private authService: AuthService) {
        this.loadMenuByUserRole();
    }

    private loadMenuByUserRole(): void {
        const user = this.authService.getUser();
        if (user?.user?.usuario_tipo) {
            this.currentRole = user.user.usuario_tipo as UserRole;
            this.menuItems = getMenuByRole(this.currentRole);
        } else {
            this.menuItems = DEFAULT_MENU;
        }
    }

    getMenuItems(): MenuItem[] {
        this.loadMenuByUserRole();
        return this.menuItems;
    }

    getMenuItemsByRole(role: UserRole): MenuItem[] {
        return getMenuByRole(role);
    }

    search(query: string): MenuItem[] {
        if (!query || query.trim() === '') {
            return [];
        }

        const lowerQuery = query.toLowerCase();
        const results: MenuItem[] = [];

        this.traverseMenu(this.menuItems, lowerQuery, results);
        return results;
    }

    private traverseMenu(
        items: MenuItem[],
        query: string,
        results: MenuItem[],
        parentLabel: string = ''
    ): void {
        for (const item of items) {
            if (item.divider) continue;

            if (item.label.toLowerCase().includes(query) && item.route) {
                results.push({ ...item, parent: parentLabel });
            }

            if (item.children && item.children.length > 0) {
                this.traverseMenu(item.children, query, results, item.label);
            }
        }
    }

    hasPermission(item: MenuItem, action: keyof MenuItem['permissions']): boolean {
        const user = this.authService.getUser();
        if (!user) return false;
        return true;
    }

    getCurrentRole(): UserRole {
        return this.currentRole;
    }

    refreshMenu(): void {
        this.loadMenuByUserRole();
    }

    getMenuItemByRoute(route: string): MenuItem | undefined {
        return this.findMenuItemByRoute(this.menuItems, route);
    }

    private findMenuItemByRoute(items: MenuItem[], route: string): MenuItem | undefined {
        for (const item of items) {
            if (item.route === route) {
                return item;
            }
            if (item.children && item.children.length > 0) {
                const found = this.findMenuItemByRoute(item.children, route);
                if (found) return found;
            }
        }
        return undefined;
    }

    getBreadcrumbs(route: string): MenuItem[] {
        const breadcrumbs: MenuItem[] = [];
        this.buildBreadcrumbs(this.menuItems, route, breadcrumbs);
        return breadcrumbs;
    }

    private buildBreadcrumbs(items: MenuItem[], route: string, breadcrumbs: MenuItem[]): boolean {
        for (const item of items) {
            if (item.route === route) {
                breadcrumbs.push(item);
                return true;
            }
            if (item.children && item.children.length > 0) {
                if (this.buildBreadcrumbs(item.children, route, breadcrumbs)) {
                    breadcrumbs.unshift(item);
                    return true;
                }
            }
        }
        return false;
    }
}
