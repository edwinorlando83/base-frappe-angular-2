export interface CategoriaDeportiva {
    name: string; // ID del documento
    federacion: string;
    nombre_categoria: string;
    tipo_categoria: 'EGB' | 'Primaria' | 'Secundaria';
    nivel_orden: number;
    categorias_superiores_permitidas: string;
    ano_nacimiento_desde: number;
    ano_nacimiento_hasta: number;
    edad_minima_calculada?: number;
    edad_maxima_calculada?: number;
    descripcion?: string;
    reglamento_especial?: string;
    estado: 'Activa' | 'Inactiva';

    // Campos opcionales u ocultos en DocType pero presentes en definición
    deporte?: string;
    sexo?: 'Masculino' | 'Femenino' | 'Mixto';
    nivel?: 'Inferior' | 'Intermedia' | 'Superior';

    // Metadatos de Frappe
    owner?: string;
    creation?: string;
    modified?: string;
    modified_by?: string;
    docstatus?: number;
    idx?: number;
}
