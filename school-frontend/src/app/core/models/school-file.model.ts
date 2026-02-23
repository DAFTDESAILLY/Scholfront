export interface Folder {
    id: number;
    name: string;
    parentId?: number | null; // Para carpetas anidadas
    createdAt: Date;
    userId: number;
    filesCount?: number;
}

export interface SchoolFile {
    id: number;
    name?: string; // Campo usado en frontend
    fileName?: string; // Campo que envía el backend
    type: string;
    size: number;
    url: string;
    folderId?: number | null; // ID de la carpeta contenedora
    studentId?: number; // Optional, if related to a specific student
    contextId?: number; // Optional, if related to a context
    uploadedBy?: number; // User ID
    userId?: number; // User ID alternativo
    academicPeriodId?: number; // Periodo académico
    mimeType?: string; // Tipo MIME del archivo
    thumbnailUrl?: string; // URL de miniatura para imágenes
    createdAt: Date;
    isPreviewable?: boolean; // Si se puede previsualizar
}
