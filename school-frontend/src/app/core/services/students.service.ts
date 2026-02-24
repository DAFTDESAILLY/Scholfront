import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Student } from '../models/student.model';
import { StudentAssignment } from '../models/student-assignment.model';

@Injectable({
    providedIn: 'root'
})
export class StudentsService {
    private apiUrl = `${environment.apiUrl}/students`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<Student[]> {
        return this.http.get<Student[]>(this.apiUrl);
    }

    getById(id: number): Observable<Student> {
        return this.http.get<Student>(`${this.apiUrl}/${id}`);
    }

    create(data: any): Observable<Student> {
        return this.http.post<Student>(this.apiUrl, data);
    }

    update(id: number, data: any): Observable<Student> {
        return this.http.patch<Student>(`${this.apiUrl}/${id}`, data);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    getStudentsByGroup(groupId: number): Observable<any[]> {
        console.log(`🔍 Buscando estudiantes para el grupo ID: ${groupId}`);

        // Obtenemos alumnos y asignaciones por separado y cruzamos datos
        const students$ = this.http.get<Student[]>(this.apiUrl);
        const assignments$ = this.http.get<StudentAssignment[]>(`${environment.apiUrl}/student-assignments`);

        return forkJoin([students$, assignments$]).pipe(
            map(([students, assignments]) => {
                console.log(`📊 Datos recibidos: ${students.length} estudiantes, ${assignments.length} asignaciones`);
                if (students.length > 0) {
                    console.log('🔍 Estudiante 0 (debug):', students[0]);
                }

                // Filtrar asignaciones del grupo
                const groupAssignments = assignments.filter(a => {
                    return Number(a.groupId) === Number(groupId) && a.status === 'active';
                });

                console.log(`🎯 Asignaciones encontradas para el grupo ${groupId}: ${groupAssignments.length}`);

                if (groupAssignments.length === 0) {
                    console.warn('⚠️ No se encontraron asignaciones para este grupo.');
                }

                // Mapear a estudiantes con datos de asignación
                // Usamos any[] explícitamente para permitir null en studentAssignmentId si es necesario en el futuro
                const result: any[] = groupAssignments.map(assignment => {
                    const student = students.find(s => Number(s.id) === Number(assignment.studentId));
                    if (!student) {
                        console.warn(`⚠️ Asignación ${assignment.id} apunta a estudiante ${assignment.studentId} que no existe en la lista de estudiantes.`);
                        return null;
                    }

                    return {
                        ...student,
                        studentAssignmentId: assignment.id, // ID crítico para guardar notas
                        assignmentId: assignment.id,
                        groupId: assignment.groupId
                    };
                }).filter(s => s !== null);

                // FALLBACK: Verificar si hay estudiantes que tienen groupId directo pero no asignación
                if (students.length > 0) {
                    // Check 'groupId' property existence on student object (any cast)
                    const directStudents = students.filter(s => Number((s as any).groupId) === Number(groupId));
                    if (directStudents.length > 0) {
                        console.log(`⚠️ Encontrados ${directStudents.length} estudiantes con groupId directo sin asignación explícita.`);
                        directStudents.forEach(ds => {
                            if (!result.find(r => Number(r.id) === Number(ds.id))) {
                                result.push({
                                    ...ds,
                                    studentAssignmentId: null,
                                    assignmentId: null,
                                    groupId: groupId
                                });
                            }
                        });
                    }
                }

                console.log(`✅ Estudiantes finales mapeados: ${result.length}`);
                return result;
            })
        );
    }

    search(query: string): Observable<Student[]> {
        if (!query || query.trim() === '') {
            return of([]);
        }

        const lowerQuery = query.toLowerCase().trim();
        return this.getAll().pipe(
            map(students => students.filter(s => {
                const fullNameMatch = s.fullName && s.fullName.toLowerCase().includes(lowerQuery);
                const firstLastMatch = (s as any).firstName && ((s as any).firstName.toLowerCase().includes(lowerQuery) || (s as any).lastName?.toLowerCase().includes(lowerQuery));
                const studentIdMatch = s.id && s.id.toString().toLowerCase().includes(lowerQuery);
                const enrollMatch = s.enrollmentId && s.enrollmentId.toString().toLowerCase().includes(lowerQuery);

                return fullNameMatch || firstLastMatch || studentIdMatch || enrollMatch;
            }))
        );
    }
}
