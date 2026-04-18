import { MenuItem, FULL_PERMISSIONS, READ_ONLY_PERMISSIONS } from './menu.config';

/**
 * Menu Configuration for COLEGIO Role
 * Structure:
 * 1. GESTIÓN DEPORTIVA (Acceso Parcial vs Solo Lectura)
 * 2. MI CUENTA (Mis Datos)
 * 
 * Acceso Restringido: Parámetros del Sistema, Planificación, Administración
 */

export const COLEGIO_MENU: MenuItem[] = [
    {
        label: 'Dashboard',
        icon: 'bi bi-speedometer2',
        route: '/dashboard',
        roles: ['COLEGIO']
    },
    {
        label: 'Gestión Deportiva',
        icon: 'bi bi-trophy',
        expanded: true, // Expandido para fácil acceso a lo principal
        roles: ['COLEGIO'],
        children: [
            {
                label: 'Categorías Deportivas',
                icon: 'bi bi-tags',
                route: '/gestion/categorias-deportivas',
                permissions: READ_ONLY_PERMISSIONS, // Solo lectura
                badge: 'Solo lectura'
            },
            {
                label: 'Eventos Deportivos',
                icon: 'bi bi-calendar-event',
                route: '/gestion/eventos-deportivos',
                permissions: READ_ONLY_PERMISSIONS, // Solo lectura
                badge: 'Solo lectura'
            },
            {
                label: 'Jugadores',
                icon: 'bi bi-people-fill',
                route: '/gestion/jugadores',
                permissions: FULL_PERMISSIONS // Acceso Total
            },
            {
                label: 'Inscripciones',
                icon: 'bi bi-clipboard-check-fill',
                route: '/gestion/inscripciones',
                permissions: FULL_PERMISSIONS // Acceso Total
            },
            {
                label: 'Directores Técnicos',
                icon: 'bi bi-person-badge-fill',
                route: '/gestion/directores-tecnicos',
                permissions: FULL_PERMISSIONS // Acceso Total
            }
        ]
    },
    {
        label: 'Mi Cuenta',
        icon: 'bi bi-person-circle',
        expanded: false,
        roles: ['COLEGIO'],
        children: [
            {
                label: 'Mis Datos',
                icon: 'bi bi-person-vcard',
                route: '/mi-cuenta/mis-datos',
                permissions: { read: true, edit: true } // Perfil propio
            }
        ]
    }
];
