export interface Planning {
    id?: number;
    titulo: string;
    fecha_inicio: string;
    fecha_fin: string;
    metodologia?: string;
    propositos?: string;
    problematica?: string;
    proyecto?: string;
    materia_id?: number;
    grupo_id?: number;
    contenido: {
        materias?: PlanningMateria[];
        firmas?: {
            docente: string;
            directora: string;
            academica: string;
        };
        // Backwards compatibility for older plannings without the array
        campo_formativo?: any;
        dias?: PlanningDay[];
        evaluacion?: any;
        materiales?: string;
        relacion_campos?: string;
        ajustes_razonables?: string;
        [key: string]: any;
    };
    docente?: {
        id: number;
        name: string;
        email?: string;
    };
    materia?: {
        id: number;
        name: string;
    };
    grupo?: {
        id: number;
        name: string;
    };
    created_at?: string;
    updated_at?: string;
}

export interface PlanningMateria {
    id: string;
    nombre: string; // The text input name for the materia (e.g. "Matemáticas", "Artes")
    metodologia?: string;
    propositos?: string;
    problematica?: string;
    proyecto?: string;
    campo_formativo: {
        nombre: string;
        contenidos: string;
        libros_texto: string;
        procesos_desarrollo: string;
        ejes_articuladores: string;
    };
    dias: PlanningDay[];
    evaluacion: {
        indicadores: string;
        momentos: string;
        herramientas: string;
    };
    materiales: string;
    relacion_campos: string;
    ajustes_razonables: string;
}

export interface PlanningDay {
    id: string;
    fecha: string;
    dia_semana: string;
    tiempo?: string;
    tarea: string;
    actividades_extra: string; // e.g., Calculo mental, Lectura
    sugerencias_didacticas: string; // Rich text
    observaciones: string;
}

export interface PlanningFilter {
    fecha_inicio?: string;
    fecha_fin?: string;
    materia_id?: number;
    search?: string;
}
