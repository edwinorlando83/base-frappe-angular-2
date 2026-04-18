/**
 * Menu Configuration Interface
 * Defines the structure for menu items with permissions
 */

export interface MenuItem {
    label: string;
    icon?: string;
    route?: string | null;
    children?: MenuItem[];
    expanded?: boolean;
    badge?: string;
    parent?: string;
    permissions?: MenuPermission;
    roles?: UserRole[];
    divider?: boolean;
}

export interface MenuPermission {
    read: boolean;
    create?: boolean;
    edit?: boolean;
    delete?: boolean;
}

export type UserRole = 'FEDERACION' | 'COLEGIO' | 'ADMIN' | 'USUARIO';

export const FULL_PERMISSIONS: MenuPermission = {
    read: true,
    create: true,
    edit: true,
    delete: true
};

export const READ_ONLY_PERMISSIONS: MenuPermission = {
    read: true,
    create: false,
    edit: false,
    delete: false
};

export const DEFAULT_MENU: MenuItem[] = [
    {
        label: 'Inicio',
        icon: 'home',
        route: '/dashboard'
    },
    {
        label: 'Gestión',
        icon: 'folder',
        route: null,
        children: [
            { label: 'Registros', icon: 'file-text', route: '/gestion/registros' },
            { label: 'Procesos', icon: 'settings', route: '/gestion/procesos' }
        ]
    },
    {
        label: 'Reportes',
        icon: 'bar-chart',
        route: null,
        children: [
            { label: 'General', icon: 'pie-chart', route: '/reportes/general' }
        ]
    },
    {
        label: 'Configuración',
        icon: 'settings',
        route: null,
        children: [
            { label: 'Usuarios', icon: 'user', route: '/config/usuarios' },
            { label: 'Sistema', icon: 'server', route: '/config/sistema' }
        ]
    }
];
