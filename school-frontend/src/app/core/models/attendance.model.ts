export interface Attendance {
    id: number;
    subjectId: number;
    studentId: number;
    date: Date;
    status: 'present' | 'absent' | 'late' | 'excused';
    notes?: string;
    studentAssignmentId?: number;
    studentAssignment?: any;
    userId?: number;
    user?: any;
    createdAt: Date;
    updatedAt: Date;
}
