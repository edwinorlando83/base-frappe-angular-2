export interface Jugador {
    name: string;
    // Datos Generales
    federacion: string;
    colegio: string;
    nombre_unidad_educativa?: string;
    nombres: string;
    apellidos: string;
    nombre_completo?: string;
    cedula: string;
    fecha_nacimiento: string;
    ano_nacimiento?: number;
    edad_calculada?: number;
    sexo: 'Masculino' | 'Femenino';

    // Datos Escolares
    numero_matricula: string;
    ano_educacion: string;
    paralelo?: string;

    // Datos Físicos
    tipo_sangre?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
    peso?: number;
    talla?: number;
    foto_jugador: string;
    alergias?: string;
    medicamentos?: string;

    // Representante
    nombre_representante: string;
    cedula_representante: string;
    telefono_representante: string;
    email_representante?: string;

    // Documentos (URLs)
    documento_cedula: string;
    documento_matricula: string;
    certificado_medico?: string;
    autorizacion_representante: string;

    // Estado
    estado: 'Inactivo' | 'Activo' | 'Suspendido';

    // Metadatos
    owner?: string;
    creation?: string;
    modified?: string;
    modified_by?: string;
}
