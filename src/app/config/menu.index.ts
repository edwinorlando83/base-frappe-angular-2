/**
 * Menu Configuration Exports
 * Central export point for all menu configurations
 */

export * from './menu.config';
export * from './menu-federacion.config';
export * from './menu-colegio.config';

import { MenuItem, UserRole, DEFAULT_MENU } from './menu.config';
import { FEDERACION_MENU } from './menu-federacion.config';
import { COLEGIO_MENU } from './menu-colegio.config';

export function getMenuByRole(role: UserRole): MenuItem[] {
    switch (role) {
        case 'FEDERACION':
            return FEDERACION_MENU;
        case 'COLEGIO':
            return COLEGIO_MENU;
        case 'ADMIN':
            return [...FEDERACION_MENU];
        case 'USUARIO':
        default:
            return DEFAULT_MENU;
    }
}

/**
 * Check if user has permission for a menu item
 * @param item Menu item to check
 * @param action Action to perform (read, create, edit, delete)
 * @returns True if user has permission
 */
export function hasPermission(item: MenuItem, action: keyof MenuItem['permissions']): boolean {
    if (!item.permissions) return true;
    return item.permissions[action] === true;
}

/**
 * Filter menu items by role
 * @param items Menu items to filter
 * @param role User role
 * @returns Filtered menu items
 */
export function filterMenuByRole(items: MenuItem[], role: UserRole): MenuItem[] {
    return items.filter(item => {
        if (!item.roles || item.roles.length === 0) return true;
        return item.roles.includes(role);
    }).map(item => ({
        ...item,
        children: item.children ? filterMenuByRole(item.children, role) : undefined
    }));
}
