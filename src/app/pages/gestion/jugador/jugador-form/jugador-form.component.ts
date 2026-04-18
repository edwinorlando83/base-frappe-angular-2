import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FrappeApiService } from '../../../../core/frappe.service';
import { AlertService } from '../../../../core/alert.service';
import { Jugador } from '../../../../interfaces/jugador';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-jugador-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule, NgbTooltipModule],
    templateUrl: './jugador-form.component.html',
    styleUrls: ['./jugador-form.component.css']
})
export class JugadorFormComponent implements OnInit {
    form: FormGroup;
    isEditMode = false;
    itemId: string | null = null;
    loading = false;
    submitting = false;
    isDirty = false;

    // Opciones para selects
    tiposSangre = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    aniosEducacion = [
        '1° EGB', '2° EGB', '3° EGB', '4° EGB', '5° EGB', '6° EGB', '7° EGB',
        '8° EGB', '9° EGB', '10° EGB', '1° BGU', '2° BGU', '3° BGU'
    ];
    sexos = ['Masculino', 'Femenino'];

    // Archivos
    fotoPreview: string | ArrayBuffer | null = null;
    archivos: { [key: string]: File } = {};

    // Listas para selects dinámicos (simulados)
    colegios: any[] = [];
    federaciones: any[] = [];

    constructor(
        private fb: FormBuilder,
        private frappeService: FrappeApiService,
        private alertService: AlertService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.form = this.fb.group({
            // Datos Generales
            nombres: ['', [Validators.required, Validators.minLength(2)]],
            apellidos: ['', [Validators.required, Validators.minLength(2)]],
            cedula: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]], // Validación básica de 10 dígitos
            fecha_nacimiento: ['', [Validators.required]],
            sexo: ['', [Validators.required]],
            tipo_sangre: [''],
            peso: [null, [Validators.min(10), Validators.max(200)]],
            talla: [null, [Validators.min(50), Validators.max(250)]],

            // Avatar
            foto_jugador: ['', [Validators.required]],

            // Datos Escolares
            numero_matricula: ['', [Validators.required]],
            ano_educacion: ['', [Validators.required]],
            paralelo: [''],
            colegio: ['', [Validators.required]],
            federacion: ['', [Validators.required]],

            // Salud
            alergias: [''],
            medicamentos: [''],

            // Representante
            nombre_representante: ['', [Validators.required]],
            cedula_representante: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
            telefono_representante: ['', [Validators.required]],
            email_representante: ['', [Validators.email]],

            // Documentos (paths o flag de subida)
            documento_cedula: ['', [Validators.required]],
            documento_matricula: ['', [Validators.required]],
            certificado_medico: [''],
            autorizacion_representante: ['', [Validators.required]],

            // Estado
            estado: ['Activo']
        });
    }

    ngOnInit(): void {
        this.itemId = this.route.snapshot.paramMap.get('id');
        this.loadCatalogos();

        if (this.itemId) {
            this.isEditMode = true;
            this.loadData(this.itemId);
            // En modo edición, las fotos/docs no son obligatorios si ya existen
            this.clearRequiredFileValidators();
        } else {
            // Valores por defecto
            // TODO: Cargar federación del usuario logueado si aplica
            this.form.patchValue({ federacion: 'FED-DEFAULT' });
        }

        // Detectar cambios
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

    loadCatalogos() {
        // Cargar colegios y federaciones (simulación o real)
        this.frappeService.list<any>('Colegio', { fields: ['name', 'nombre_colegio'] })
            .subscribe(res => this.colegios = res.data || []);

        this.frappeService.list<any>('Federacion Deportiva', { fields: ['name', 'nombre_federacion'] })
            .subscribe(res => this.federaciones = res.data || []);
    }

    loadData(id: string) {
        this.loading = true;
        this.frappeService.get<Jugador>('Jugador', id)
            .subscribe({
                next: (res) => {
                    if (res.data) {
                        this.form.patchValue(res.data);
                        this.fotoPreview = res.data.foto_jugador;
                        this.isDirty = false; // Reset dirty after load
                    }
                    this.loading = false;
                },
                error: (err) => {
                    this.alertService.error('Error al cargar datos del jugador');
                    this.router.navigate(['../'], { relativeTo: this.route });
                }
            });
    }

    clearRequiredFileValidators() {
        const fileFields = ['foto_jugador', 'documento_cedula', 'documento_matricula', 'autorizacion_representante'];
        fileFields.forEach(field => {
            this.form.get(field)?.clearValidators();
            this.form.get(field)?.updateValueAndValidity();
        });
    }

    onFileChange(event: any, fieldName: string) {
        const file = event.target.files[0];
        if (file) {
            this.archivos[fieldName] = file;
            this.form.patchValue({ [fieldName]: file.name }); // Marcar como llenado
            this.isDirty = true;

            // Preview para foto
            if (fieldName === 'foto_jugador') {
                const reader = new FileReader();
                reader.onload = () => {
                    this.fotoPreview = reader.result;
                };
                reader.readAsDataURL(file);
            }
        }
    }

    async onSubmit(saveAndNew = false) {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            this.scrollToFirstError();
            this.alertService.error('Por favor corrija los errores marcados.');
            return;
        }

        this.submitting = true;
        const data = { ...this.form.value }; // Copia de datos

        try {
            // 1. Subir archivos primero si existen
            const fileUploads = Object.keys(this.archivos).map(key => {
                return this.frappeService.uploadFile(this.archivos[key])
                    .toPromise()
                    .then(res => ({ key, url: res?.data?.file_url }));
            });

            if (fileUploads.length > 0) {
                const uploadedFiles = await Promise.all(fileUploads);
                uploadedFiles.forEach(f => {
                    if (f) {
                        data[f.key] = f.url; // Actualizar URL en datos a enviar
                    }
                });
            }

            // 2. Crear o Actualizar Jugador
            let request;
            if (this.isEditMode && this.itemId) {
                request = this.frappeService.update<Jugador>('Jugador', this.itemId, data);
            } else {
                request = this.frappeService.create<Jugador>('Jugador', data);
            }

            // 3. Ejecutar request
            const response = await request.toPromise();

            this.alertService.success(this.isEditMode ? 'Jugador actualizado' : 'Jugador creado exitosamente');
            this.isDirty = false;

            if (saveAndNew) {
                // Reset form
                this.form.reset({
                    estado: 'Activo',
                    federacion: this.federaciones[0]?.name // Keep context if possible
                });
                this.fotoPreview = null;
                this.archivos = {};
                this.isEditMode = false;
                this.itemId = null;
                this.router.navigate(['../nuevo'], { relativeTo: this.route });
            } else {
                this.router.navigate(['../../list'], { relativeTo: this.route });
            }

        } catch (error) {
            console.error(error);
            this.alertService.error('Error al guardar datos. Intente nuevamente.');
        } finally {
            this.submitting = false;
        }
    }

    scrollToFirstError() {
        const invalidControl = document.querySelector('.ng-invalid.ng-touched');
        if (invalidControl) {
            invalidControl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    cancel() {
        if (this.isDirty) {
            if (confirm('Tiene cambios sin guardar. ¿Está seguro de cancelar?')) {
                this.router.navigate(['../../list'], { relativeTo: this.route });
            }
        } else {
            this.router.navigate(['../../list'], { relativeTo: this.route });
        }
    }
}
