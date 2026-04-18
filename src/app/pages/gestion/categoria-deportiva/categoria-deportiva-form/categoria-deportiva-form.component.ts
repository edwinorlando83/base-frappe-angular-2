import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FrappeApiService } from '../../../../core/frappe.service';
import { AlertService } from '../../../../core/alert.service';
import { CategoriaDeportiva } from '../../../../interfaces/categoria-deportiva';

@Component({
    selector: 'app-categoria-deportiva-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './categoria-deportiva-form.component.html',
    styleUrls: ['./categoria-deportiva-form.component.css']
})
export class CategoriaDeportivaFormComponent implements OnInit {
    form: FormGroup;
    isEditMode = false;
    itemId: string | null = null;
    loading = false;
    submitting = false;
    isDirty = false;

    constructor(
        private fb: FormBuilder,
        private frappeService: FrappeApiService,
        private alertService: AlertService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.form = this.fb.group({
            nombre_categoria: ['', [Validators.required, Validators.minLength(3)]],
            tipo_categoria: ['EGB', [Validators.required]],
            descripcion: [''],
            estado: ['Activa', [Validators.required]],

            // Configuración Técnica
            nivel_orden: [1, [Validators.required, Validators.min(1)]],
            categorias_superiores_permitidas: ['', [Validators.required]],
            sexo: ['Mixto', [Validators.required]], // Agregado campo sexo que faltaba visualizar

            // Rangos
            ano_nacimiento_desde: [new Date().getFullYear() - 15, [Validators.required, Validators.min(1900), Validators.max(2100)]],
            ano_nacimiento_hasta: [new Date().getFullYear() - 10, [Validators.required, Validators.min(1900), Validators.max(2100)]]
        });
    }

    ngOnInit(): void {
        this.itemId = this.route.snapshot.paramMap.get('id');
        if (this.itemId) {
            this.isEditMode = true;
            this.loadData(this.itemId);
        }

        // Detectar cambios no guardados
        this.form.valueChanges.subscribe(() => {
            this.isDirty = true;
        });
    }

    @HostListener('window:beforeunload', ['$event'])
    unloadNotification($event: any) {
        if (this.isDirty) {
            $event.returnValue = true;
        }
    }

    loadData(id: string) {
        this.loading = true;
        this.frappeService.get<CategoriaDeportiva>('Categoria Deportiva', id)
            .subscribe({
                next: (res) => {
                    if (res.data) {
                        this.form.patchValue(res.data);
                        this.isDirty = false; // Reset dirty after initial load
                    }
                    this.loading = false;
                },
                error: (err) => {
                    this.alertService.error('Error al cargar la categoría');
                    this.loading = false;
                    this.router.navigate(['../'], { relativeTo: this.route });
                }
            });
    }

    async onSubmit(saveAndNew = false) {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            this.scrollToFirstError();
            this.alertService.error('Por favor corrija los errores marcados.');
            return;
        }

        this.submitting = true;
        const data = this.form.value;

        try {
            if (this.isEditMode && this.itemId) {
                await this.frappeService.update<CategoriaDeportiva>('Categoria Deportiva', this.itemId, data).toPromise();
                this.alertService.success('Categoría actualizada correctamente');
            } else {
                await this.frappeService.create<CategoriaDeportiva>('Categoria Deportiva', data).toPromise();
                this.alertService.success('Categoría creada correctamente');
            }

            this.isDirty = false;

            if (saveAndNew) {
                if (this.isEditMode) {
                    // Si estaba editando y da guardar y nuevo, ir a nueva
                    this.router.navigate(['../../nueva'], { relativeTo: this.route });
                } else {
                    // Reset form para nueva entrada
                    this.form.reset({
                        tipo_categoria: 'EGB',
                        estado: 'Activa',
                        nivel_orden: 1,
                        sexo: 'Mixto',
                        ano_nacimiento_desde: new Date().getFullYear() - 15,
                        ano_nacimiento_hasta: new Date().getFullYear() - 10
                    });
                    this.isEditMode = false;
                    this.itemId = null;
                    // Focus primer campo (hack simple)
                    setTimeout(() => {
                        const firstInput = document.querySelector('input') as HTMLElement;
                        if (firstInput) firstInput.focus();
                    }, 100);
                }
            } else {
                this.router.navigate(['../../list'], { relativeTo: this.route }); // Volver a listado relativo es mejor que hardcoded path
                // O si prefieres volver a ../ si estás en nueva, o ../../ si estás en editar/id. 
                // Usaremos ruta absoluta para seguridad:
                this.router.navigate(['/gestion/categorias-deportivas']);
            }
        } catch (err) {
            this.alertService.error('Error al guardar categoría');
            console.error(err);
        } finally {
            this.submitting = false;
        }
    }

    scrollToFirstError() {
        const invalidControl = document.querySelector('.is-invalid'); // Bootstrap class added in template
        if (invalidControl) {
            invalidControl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            (invalidControl as HTMLElement).focus();
        }
    }

    cancel() {
        if (this.isDirty) {
            if (confirm('Tiene cambios sin guardar. ¿Está seguro de cancelar?')) {
                this.router.navigate(['/gestion/categorias-deportivas']);
            }
        } else {
            this.router.navigate(['/gestion/categorias-deportivas']);
        }
    }
}
