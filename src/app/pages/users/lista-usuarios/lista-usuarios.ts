import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbPaginationModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FrappeApiService } from '../../../core/frappe.service';
import { AppDoctypeName } from '../../../config/app.doctype_name';
import { FrappeUser } from '../../../interfaces/user';
import { UserFormModalComponent } from './user-form-modal.component';
import { AlertService } from '../../../core/alert.service';

@Component({
  selector: 'app-lista-usuarios',
  imports: [CommonModule, FormsModule, NgbPaginationModule],
  templateUrl: './lista-usuarios.html',
  styleUrl: './lista-usuarios.scss',
  standalone: true
})
export class ListaUsuarios implements OnInit {
  viewMode: 'card' | 'table' = 'card';
  isLoading = false;
  Math = Math;
  // Datos reales de usuarios
  users: any[] = [];

  // Variables de paginación
  collectionSize = 0; // Total de registros
  page = 1;
  pageSize = 6;

  constructor(
    private frappeService: FrappeApiService,
    private modalService: NgbModal,
    private alertService: AlertService
  ) { }

  // ... (ngOnInit, setPageSize remain same)

  openModal(user?: any) {
    const modalRef = this.modalService.open(UserFormModalComponent, { size: 'lg', backdrop: 'static' });
    modalRef.componentInstance.isEditMode = !!user;
    modalRef.componentInstance.user = user ? { ...user } : {}; // Copy user object

    modalRef.result.then((result) => {
      if (result) {
        this.loadUsers(); // Refresh list after save
        this.alertService.show('success', 'Éxito', 'Usuario guardado correctamente');
      }
    }).catch(() => { });
  }

  deleteUser(user: any) {
    if (confirm(`¿Estás seguro de eliminar al usuario ${user.name}?`)) {
      this.isLoading = true;
      this.frappeService.delete(AppDoctypeName.User, user.name).subscribe({
        next: () => {
          this.loadUsers();
          this.isLoading = false;
          this.alertService.show('success', 'Eliminado', 'Usuario eliminado correctamente');
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          this.alertService.show('error', 'Error', 'No se pudo eliminar el usuario');
        }
      });
    }

  }

  // Setter para pageSize
  setPageSize(size: number): void {
    this.pageSize = size;
    this.page = 1; // Reset to first page when changing page size
    this.loadUsers();
  }

  ngOnInit() {
    this.loadUsers();
  }

  toggleView() {
    this.isLoading = true;
    setTimeout(() => {
      this.viewMode = this.viewMode === 'card' ? 'table' : 'card';
      this.isLoading = false;
    }, 300);
  }

  onPageChange(page: number) {
    this.isLoading = true;
    setTimeout(() => {
      this.page = page;
      this.loadUsers();
      this.isLoading = false;
    }, 300);
  }

  loadUsers() {
    this.isLoading = true;

    // Obtener los datos con paginación (sin contar primero)
    const fields = ['name', 'email', 'first_name', 'last_name', 'username', 'enabled', 'user_type', 'creation'];
    const filters: [string, string, any][] = [
      ['enabled', '=', 1] // Solo usuarios activos
    ];
    const options = {
      fields: fields,
      filters: filters,
      limitStart: (this.page - 1) * this.pageSize,
      limitPageLength: this.pageSize,
      orderBy: 'creation desc'
    };

    // Obtener el token del servicio de autenticación


    this.frappeService.list<FrappeUser>(AppDoctypeName.User, options, undefined).subscribe({
      next: (response) => {
        if (response?.data) {
          // Procesar los datos para mostrarlos en la interfaz
          this.users = response.data.map(user => ({
            name: user.name,
            email: user.email || '',
            firstName: user.first_name || '',
            lastName: user.last_name || '',
            fullName: user.first_name ? `${user.first_name} ${user.last_name}` : user.name,
            username: user.username || user.name,
            role: user.user_type || 'Usuario',
            isActive: user.enabled !== undefined ? user.enabled === 1 : true,
            lastLogin: undefined,
            createdAt: user.creation ? new Date(user.creation) : undefined,
            avatar: `https://ui-avatars.com/api/?name=${user.first_name || user.name}&size=50&background=random`,
            preferences: undefined
          }));

          // Establecer el tamaño de colección como un valor estimado (usamos el tamaño de los resultados)
          // Esto es una aproximación, en producción se debería usar el endpoint correcto de conteo
          this.collectionSize = this.page * this.pageSize + (response.data.length < this.pageSize ? 0 : 1);
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        this.isLoading = false;
        // En caso de error, mostrar usuarios vacíos
        this.users = [];
      }
    });
  }

  getStatusClass(status: string) {
    if (!status) return 'bg-secondary';
    switch (status.toLowerCase()) {
      case 'activo':
        return 'bg-success';
      case 'pendiente':
        return 'bg-warning text-dark';
      case 'inactivo':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }

  getStatusIcon(status: string) {
    if (!status) return 'fa-question-circle';
    switch (status.toLowerCase()) {
      case 'activo':
        return 'fa-check-circle';
      case 'pendiente':
        return 'fa-clock';
      case 'inactivo':
        return 'fa-times-circle';
      default:
        return 'fa-question-circle';
    }
  }
}
