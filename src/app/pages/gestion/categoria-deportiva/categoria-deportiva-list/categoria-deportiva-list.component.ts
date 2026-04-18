import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgbPaginationModule, NgbDropdownModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { FrappeApiService } from '../../../../core/frappe.service';
import { AlertService } from '../../../../core/alert.service';
import { CategoriaDeportiva } from '../../../../interfaces/categoria-deportiva';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
    selector: 'app-categoria-deportiva-list',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        NgbPaginationModule,
        NgbDropdownModule,
        NgbTooltipModule
    ],
    templateUrl: './categoria-deportiva-list.component.html',
    styleUrls: ['./categoria-deportiva-list.component.css']
})
export class CategoriaDeportivaListComponent implements OnInit {
    // Datos
    categorias: CategoriaDeportiva[] = [];
    totalRegistros = 0;
    loading = true;
    error = '';

    // Vista y Responsive
    viewMode: 'table' | 'cards' = 'table';
    isMobile = false;

    // Paginación
    page = 1;
    pageSize = 10;
    pageSizeOptions = [10, 25, 50, 100];

    // Filtros y Búsqueda
    searchTerm = '';
    searchSubject = new Subject<string>();
    sortField = 'creation';
    sortOrder: 'asc' | 'desc' = 'desc';

    // Selección
    selectedRows = new Set<string>();
    allSelected = false;

    constructor(
        private frappeService: FrappeApiService,
        private alertService: AlertService,
        private router: Router
    ) {
        // Configurar búsqueda con debounce
        this.searchSubject.pipe(
            debounceTime(400),
            distinctUntilChanged()
        ).subscribe(term => {
            this.searchTerm = term;
            this.page = 1;
            this.loadData();
        });
    }

    ngOnInit(): void {
        this.checkScreenSize();
        this.loadData();
    }

    @HostListener('window:resize')
    onResize() {
        this.checkScreenSize();
    }

    checkScreenSize() {
        const width = window.innerWidth;
        this.isMobile = width < 768;

        // Auto-switch view mode based on screen size if user hasn't manually overridden (optional logic)
        // Here we strictly follow the requirement: Mobile = Cards, Desktop = Table
        if (width < 768) {
            this.viewMode = 'cards';
        } else {
            this.viewMode = 'table';
        }
    }

    toggleView(mode: 'table' | 'cards') {
        this.viewMode = mode;
    }

    loadData() {
        this.loading = true;
        this.error = '';
        this.selectedRows.clear();
        this.allSelected = false;

        // Calcular limitStart
        const limitStart = (this.page - 1) * this.pageSize;

        // Configurar filtros
        const filters: any[] = [];
        // Si hubiera filtros específicos, se agregan aquí. 
        // La búsqueda general se maneja a menudo con 'or_filters' en campos clave
        let orFilters: any[] = [];

        if (this.searchTerm) {
            orFilters = [
                ['nombre_categoria', 'like', `%${this.searchTerm}%`],
                ['tipo_categoria', 'like', `%${this.searchTerm}%`],
                ['descripcion', 'like', `%${this.searchTerm}%`]
            ];
        }

        const options = {
            fields: ['*'],
            filters: filters.length > 0 ? filters : undefined,
            orFilters: orFilters.length > 0 ? orFilters : undefined,
            orderBy: `${this.sortField} ${this.sortOrder}`,
            limitStart: limitStart,
            limitPageLength: this.pageSize
        };

        this.frappeService.list<CategoriaDeportiva>('Categoria Deportiva', options)
            .subscribe({
                next: (response) => {
                    this.categorias = response.data || [];
                    // Nota: Frappe list API estándar no devuelve el total count en la misma respuesta simple
                    // A menudo se requiere una segunda llamada o un método custom. 
                    // Para este ejemplo, asumiremos que si length < pageSize, hemos llegado al final.
                    // O idealmente usaríamos un método count. Por ahora simularemos el total o lo ajustaremos.
                    // Si estamos en página 1 y vienen menos de pageSize, total = length.

                    // Hack para demo si no hay count endpoint:
                    if (this.categorias.length < this.pageSize) {
                        this.totalRegistros = limitStart + this.categorias.length;
                    } else {
                        this.totalRegistros = limitStart + this.categorias.length + 1; // Asumir más páginas
                    }

                    this.loading = false;
                },
                error: (err) => {
                    this.error = 'Error al cargar datos. Por favor intente nuevamente.';
                    this.loading = false;
                    console.error(err);
                }
            });
    }

    onSearch(term: string) {
        this.searchSubject.next(term);
    }

    onSort(field: string) {
        if (this.sortField === field) {
            this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortField = field;
            this.sortOrder = 'asc';
        }
        this.loadData();
    }

    onPageChange(page: number) {
        this.page = page;
        this.loadData();
    }

    onPageSizeChange() {
        this.page = 1;
        this.loadData();
    }

    // Selección
    toggleSelection(id: string) {
        if (this.selectedRows.has(id)) {
            this.selectedRows.delete(id);
        } else {
            this.selectedRows.add(id);
        }
        this.allSelected = this.categorias.length > 0 && this.selectedRows.size === this.categorias.length;
    }

    toggleSelectAll() {
        if (this.allSelected) {
            this.selectedRows.clear();
            this.allSelected = false;
        } else {
            this.categorias.forEach(c => this.selectedRows.add(c.name));
            this.allSelected = true;
        }
    }

    isSelected(id: string): boolean {
        return this.selectedRows.has(id);
    }

    // Acciones
    // Acciones
    deleteItem(item: CategoriaDeportiva) {
        this.alertService.confirm(
            'Eliminar Categoría',
            `¿Está seguro de eliminar la categoría "${item.nombre_categoria}"?`,
            'Eliminar',
            'Cancelar'
        ).then((result) => {
            if (result.isConfirmed) {
                this.alertService.loading('Eliminando...');
                this.frappeService.delete('Categoria Deportiva', item.name)
                    .subscribe({
                        next: () => {
                            this.alertService.success('Categoría eliminada correctamente');
                            this.loadData();
                        },
                        error: (err) => {
                            this.alertService.error('Error al eliminar categoría');
                            console.error(err);
                        }
                    });
            }
        });
    }

    deleteSelected() {
        if (this.selectedRows.size === 0) return;

        this.alertService.confirm(
            'Eliminar Selección',
            `¿Está seguro de eliminar ${this.selectedRows.size} elementos seleccionados?`,
            'Eliminar Todo',
            'Cancelar'
        ).then((result) => {
            if (result.isConfirmed) {
                this.alertService.loading('Eliminando selección...');
                // Implementar borrado masivo (Promise.all o secuencial)
                const deletions = Array.from(this.selectedRows).map(id =>
                    this.frappeService.delete('Categoria Deportiva', id).toPromise()
                );

                Promise.all(deletions)
                    .then(() => {
                        this.alertService.success(`${this.selectedRows.size} elementos eliminados`);
                        this.selectedRows.clear();
                        this.allSelected = false;
                        this.loadData();
                    })
                    .catch(err => {
                        this.alertService.error('Error al eliminar algunos elementos');
                        this.loadData();
                    });
            }
        });
    }

    exportToCSV() {
        const data = this.categorias;
        if (!data || data.length === 0) {
            this.alertService.warning('No hay datos', 'No hay registros para exportar en este momento.');
            return;
        }

        // Definir cabeceras y mapeo de campos
        const headers = ['Categoría', 'Tipo', 'Año Desde', 'Año Hasta', 'Orden', 'Estado', 'Descripción'];
        const keys = ['nombre_categoria', 'tipo_categoria', 'ano_nacimiento_desde', 'ano_nacimiento_hasta', 'nivel_orden', 'estado', 'descripcion'];

        // Construir contenido CSV
        let csvContent = headers.join(',') + '\n';

        data.forEach(item => {
            const row = keys.map(key => {
                let cell = (item as any)[key];
                // Manejar nulos
                if (cell === null || cell === undefined) {
                    cell = '';
                }
                // Convertir a string
                cell = cell.toString();
                // Escapar comillas dobles y manejar comas
                if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
                    cell = `"${cell.replace(/"/g, '""')}"`;
                }
                return cell;
            });
            csvContent += row.join(',') + '\n';
        });

        // Crear Blob y descargar
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'categorias_deportivas.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    goToCreate() {
        this.router.navigate(['/gestion/categoria-deportiva/nueva']);
    }

    goToEdit(id: string) {
        this.router.navigate(['/gestion/categoria-deportiva/editar', id]);
    }

    goToView(id: string) {
        this.router.navigate(['/gestion/categoria-deportiva/ver', id]);
    }
}
