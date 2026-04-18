# Configuración de Menús por Rol - EduKOPA

## 📋 Descripción

Sistema de menús dinámicos basado en roles para la aplicación EduKOPA. Soporta diferentes niveles de acceso y permisos según el tipo de usuario.

## 🎭 Roles Disponibles

### 1. **FEDERACION** (Federación Deportiva)
- **Acceso completo** a todas las funcionalidades
- Puede crear, editar, eliminar y leer todos los recursos
- Gestiona parámetros del sistema
- Administra usuarios de colegios

### 2. **COLEGIO** (Institución Educativa)
- **Acceso mixto**: lectura en algunos módulos, completo en otros
- Solo lectura: Categorías y Eventos Deportivos
- Acceso completo: Jugadores, Inscripciones, Director Técnico
- Gestiona sus propios equipos y planteles

## 📁 Estructura de Archivos

```
src/app/config/
├── menu.config.ts              # Interfaces y tipos base
├── menu-federacion.config.ts   # Menú para rol FEDERACION
├── menu-colegio.config.ts      # Menú para rol COLEGIO
└── menu.index.ts               # Exportaciones y utilidades
```

## 🔧 Uso

### Obtener menú del usuario actual

```typescript
import { MenuService } from '@core/menu.service';

constructor(private menuService: MenuService) {}

ngOnInit() {
  const menuItems = this.menuService.getMenuItems();
}
```

### Verificar permisos

```typescript
const item = this.menuService.getMenuItemByRoute('/gestion/jugador');
const canEdit = this.menuService.hasPermission(item, 'edit');
const canDelete = this.menuService.hasPermission(item, 'delete');
```

### Buscar en el menú

```typescript
const results = this.menuService.search('jugador');
```

## 📊 Estructura del Menú

### FEDERACION

```
├── Dashboard
├── Gestión
│   ├── Categoría Deportiva (CRUD)
│   ├── Evento Deportivo (CRUD)
│   ├── Jugador (CRUD)
│   ├── Inscripciones (CRUD)
│   └── Director Técnico (CRUD)
├── Parámetros
│   ├── Grupos (CRUD)
│   ├── Categorías (CRUD)
│   ├── Fases (CRUD)
│   ├── Disciplinas (CRUD)
│   └── Colegios (CRUD)
├── Calendarios
│   ├── Gestión de Calendarios (CRUD)
│   └── Programación (CRUD)
├── Administración
│   ├── Usuarios de Colegios (CRUD)
│   └── Roles y Permisos (CRUD)
├── Reportes
│   ├── Estadísticas Generales (R)
│   ├── Participación por Colegio (R)
│   └── Resultados Deportivos (R)
└── Mi Perfil
    ├── Mis Datos (RU)
    └── Configuración (RU)
```

### COLEGIO

```
├── Dashboard
├── Gestión
│   ├── Categoría Deportiva (R) 🔒
│   ├── Evento Deportivo (R) 🔒
│   ├── Jugador (CRUD)
│   ├── Inscripciones (CRUD)
│   └── Director Técnico (CRUD)
├── Mis Equipos
│   ├── Equipos Inscritos (RU)
│   ├── Planteles (CRUD)
│   └── Convocatorias (CRUD)
├── Calendarios
│   ├── Mis Eventos (R)
│   └── Próximos Partidos (R)
├── Resultados
│   ├── Mis Resultados (R)
│   ├── Estadísticas (R)
│   └── Historial (R)
├── Documentos
│   ├── Mis Documentos (CRUD)
│   ├── Reglamentos (R)
│   └── Formularios (R)
├── Mi Perfil
│   ├── Mis Datos (RU)
│   ├── Datos del Colegio (RU)
│   └── Configuración (RU)
└── Ayuda
    ├── Guía de Usuario (R)
    ├── Preguntas Frecuentes (R)
    └── Contacto (R)
```

**Leyenda:**
- `CRUD` = Create, Read, Update, Delete (Acceso completo)
- `R` = Read only (Solo lectura)
- `RU` = Read, Update (Lectura y actualización)
- 🔒 = Acceso restringido

## 🎨 Iconos Utilizados

Todos los iconos utilizan **Bootstrap Icons**:

| Categoría | Icono | Clase |
|-----------|-------|-------|
| Dashboard | 🏠 | `bi bi-speedometer2` |
| Gestión | 📊 | `bi bi-clipboard-data` |
| Jugador | 👥 | `bi bi-people` |
| Eventos | 📅 | `bi bi-calendar-event` |
| Trofeos | 🏆 | `bi bi-trophy` |
| Configuración | ⚙️ | `bi bi-gear` |
| Perfil | 👤 | `bi bi-person-circle` |

## 🔐 Permisos

### Estructura de Permisos

```typescript
interface MenuPermission {
  read: boolean;      // Ver/Listar
  create?: boolean;   // Crear nuevo
  edit?: boolean;     // Editar existente
  delete?: boolean;   // Eliminar
}
```

### Permisos Predefinidos

```typescript
// Acceso completo
FULL_PERMISSIONS = {
  read: true,
  create: true,
  edit: true,
  delete: true
}

// Solo lectura
READ_ONLY_PERMISSIONS = {
  read: true,
  create: false,
  edit: false,
  delete: false
}
```

## 🚀 Próximos Pasos

1. **Crear componentes** para cada ruta definida
2. **Implementar guards** para proteger rutas según permisos
3. **Desarrollar formularios** para CRUD de cada módulo
4. **Integrar con API** para operaciones reales
5. **Agregar breadcrumbs** usando `MenuService.getBreadcrumbs()`

## 📝 Notas Importantes

- Los menús se cargan automáticamente según el `usuario_tipo` del usuario logueado
- El servicio `MenuService` se actualiza automáticamente al cambiar de usuario
- Los badges "Solo lectura" se muestran automáticamente en items con permisos restringidos
- Los dividers (`divider: true`) crean separadores visuales en el menú

## 🔄 Actualización del Menú

Para actualizar el menú después de cambios en el rol del usuario:

```typescript
this.menuService.refreshMenu();
```

## 📞 Soporte

Para más información sobre la implementación, contactar al equipo de desarrollo de KOPA.
