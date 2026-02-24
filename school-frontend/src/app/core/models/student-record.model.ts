export interface StudentRecord {
    id: number;
    studentId: number;
    contextId: number;
    type: 'conducta' | 'tutoría' | 'médico' | 'cognitivo' | 'familiar' | 'académico' | string;
    title?: string;
    description: string;
    date?: Date;
    createdAt: Date;
    updatedAt?: Date;
    createdBy?: number;
}

export interface CreateStudentRecord {
    studentId: number;
    contextId: number;
    type: string;
    title?: string;
    description: string;
    date?: Date;
}
