import { MenuItem, FULL_PERMISSIONS } from './menu.config';

/**
 * Menu Configuration for FEDERACION Role
 * Structure:
 * 1. GESTIÓN DEPORTIVA (Categorías, Eventos, Jugadores, Inscripciones, DTs)
 * 2. PARÁMETROS DEL SISTEMA (Grupos, Categorías, Fases, Disciplinas, Colegios)
 * 3. PLANIFICACIÓN (Calendarios)
 * 4. ADMINISTRACIÓN (Usuarios de Colegios)
 */

export const FEDERACION_MENU: MenuItem[] = [
    {
        label: 'Dashboard',
        icon: 'bi bi-speedometer2',
        route: '/dashboard',
        roles: ['FEDERACION']
    },
    {
        label: 'Gestión Deportiva',
        icon: 'bi bi-trophy', // Icono general para gestión deportiva
        expanded: true, // Por defecto expandido para facilitar acceso
        roles: ['FEDERACION'],
        children: [
            {
                label: 'Categorías Deportivas',
                icon: 'bi bi-tags-fill',
                route: '/gestion/categorias-deportivas',
                permissions: FULL_PERMISSIONS
            },
            {
                label: 'Eventos Deportivos',
                icon: 'bi bi-calendar-event',
                route: '/gestion/eventos-deportivos',
                permissions: FULL_PERMISSIONS
            },
            {
                label: 'Jugadores',
                icon: 'bi bi-people-fill',
                route: '/gestion/jugadores',
                permissions: FULL_PERMISSIONS
            },
            {
                label: 'Inscripciones',
                icon: 'bi bi-clipboard-check-fill',
                route: '/gestion/inscripciones',
                permissions: FULL_PERMISSIONS
            },
            {
                label: 'Directores Técnicos',
                icon: 'bi bi-person-badge-fill',
                route: '/gestion/directores-tecnicos',
                permissions: FULL_PERMISSIONS
            }
        ]
    },
    {
        label: 'Parámetros del Sistema',
        icon: 'bi bi-sliders',
        expanded: false,
        roles: ['FEDERACION'],
        children: [
            {
                label: 'Grupos',
                icon: 'bi bi-grid-3x3',
                route: '/parametros/grupos',
                permissions: FULL_PERMISSIONS
            },
            {
                label: 'Categorías',
                icon: 'bi bi-bookmark',
                route: '/parametros/categorias', // Categorías generales/base
                permissions: FULL_PERMISSIONS
            },
            {
                label: 'Fases',
                icon: 'bi bi-arrow-right-circle',
                route: '/parametros/fases',
                permissions: FULL_PERMISSIONS
            },
            {
                label: 'Disciplinas',
                icon: 'bi bi-award',
                route: '/parametros/disciplinas',
                permissions: FULL_PERMISSIONS
            },
            {
                label: 'Colegios',
                icon: 'bi bi-buildings',
                route: '/parametros/colegios',
                permissions: FULL_PERMISSIONS
            }
        ]
    },
    {
        label: 'Planificación',
        icon: 'bi bi-calendar-week',
        expanded: false,
        roles: ['FEDERACION'],
        children: [
            {
                label: 'Calendarios',
                icon: 'bi bi-calendar-date',
                route: '/planificacion/calendarios',
                permissions: FULL_PERMISSIONS
            }
        ]
    },
    {
        label: 'Administración',
        icon: 'bi bi-shield-lock-fill',
        expanded: false,
        roles: ['FEDERACION'],
        children: [
            {
                label: 'Usuarios de Colegios',
                icon: 'bi bi-person-lines-fill',
                route: '/administracion/usuarios-colegios',
                permissions: FULL_PERMISSIONS
            }
        ]
    }
];
