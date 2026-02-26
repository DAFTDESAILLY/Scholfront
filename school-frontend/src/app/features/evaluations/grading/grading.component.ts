import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { catchError, of, forkJoin } from 'rxjs';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { EvaluationsService } from '../../../core/services/evaluations.service';
import { SubjectsService } from '../../../core/services/subjects.service';
import { StudentsService } from '../../../core/services/students.service';
import { GradesService } from '../../../core/services/grades.service';
import { AttendanceService } from '../../../core/services/attendance.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Subject } from '../../../core/models/subject.model';
import { Evaluation } from '../../../core/models/evaluation.model';
import { HelpIconComponent } from '../../../shared/components/help-icon/help-icon.component';
import * as XLSX from 'xlsx';

@Component({
    selector: 'app-grading',
    standalone: true,
    imports: [
        CommonModule,
        HelpIconComponent,
        ReactiveFormsModule,
        FormsModule,
        MatCardModule,
        MatFormFieldModule,
        MatSelectModule,
        MatButtonModule,
        MatTableModule,
        MatInputModule,
        MatIconModule,
        MatChipsModule,
        MatSnackBarModule,
        MatButtonToggleModule,
        MatProgressSpinnerModule,
        MatTooltipModule
    ],
    templateUrl: './grading.component.html',
    styleUrls: ['./grading.component.scss']
})
export class GradingComponent implements OnInit {
    filterForm: FormGroup;
    subjects: Subject[] = [];
    evaluations: Evaluation[] = [];
    gradingData: any[] = [];
    displayedColumns: string[] = ['name', 'status', 'score', 'feedback'];
    students: any[] = [];
    selectedEvaluationItem: any;
    selectedGroupId: number | null = null;

    // Vista Global
    currentView: 'grading' | 'global' | 'final' = 'grading';
    globalGradesData: any[] = [];
    globalDisplayedColumns: string[] = ['student', 'evaluations', 'average', 'highest', 'lowest', 'total', 'actions'];

    // Vista Final
    finalGradesData: any[] = [];
    finalDisplayedColumns: string[] = ['student', 'tasks', 'exams', 'projects', 'attendance', 'average', 'performance', 'status'];
    selectedSubjectForFinal: any = null;
    loadingGlobal = false;
    globalFiltersForm: FormGroup;

    // Importación desde Excel
    importLoading = false;
    importErrors: string[] = [];
    importWarnings: string[] = [];
    importPreview: any[] = [];
    showImportResults = false;
    importSummary = { total: 0, matched: 0, notFound: 0, invalid: 0 };

    constructor(
        private fb: FormBuilder,
        private evaluationsService: EvaluationsService,
        private subjectsService: SubjectsService,
        private studentsService: StudentsService,
        private gradesService: GradesService,
        private attendanceService: AttendanceService,
        private notificationService: NotificationService,
        private snackBar: MatSnackBar,
        private router: Router
    ) {
        this.filterForm = this.fb.group({
            subjectId: ['', Validators.required],
            evaluationId: ['', Validators.required],
            groupId: ['']
        });

        this.globalFiltersForm = this.fb.group({
            subjectId: [''],
            evaluationId: ['']
        });
    }


    ngOnInit() {
        this.loadSubjects();

        this.filterForm.get('subjectId')?.valueChanges.subscribe(subjectId => {
            this.loadEvaluations(subjectId);
            // Limpiar datos al cambiar de materia
            this.students = [];
            this.gradingData = [];

            // Auto-select group based on subject
            const selectedSubject = this.subjects.find(s => s.id === Number(subjectId));
            if (selectedSubject && selectedSubject.groupId) {
                this.selectedGroupId = selectedSubject.groupId;
                // Update form control if it exists, though we might not need it visible
                this.filterForm.patchValue({ groupId: selectedSubject.groupId }, { emitEvent: false });
            } else if (selectedSubject) {
                console.warn('Subject has no groupId:', selectedSubject);
            }
        });

        this.filterForm.get('evaluationId')?.valueChanges.subscribe(evaluationId => {
            if (evaluationId && this.students.length > 0) {
                // Recargar calificaciones cuando cambie la evaluación
                console.log('📝 Evaluación cambiada a:', evaluationId);
                this.loadExistingGrades();
            }
        });

        this.filterForm.get('groupId')?.valueChanges.subscribe(groupId => {
            if (groupId) {
                this.selectedGroupId = groupId;
                this.loadStudents();
            }
        });
    }

    loadSubjects() {
        this.subjectsService.getAll()
            .pipe(
                catchError(error => {
                    console.warn('No se pudieron cargar las materias. Backend no disponible.');
                    return of([]);
                })
            )
            .subscribe(data => this.subjects = data);
    }

    loadEvaluations(subjectId: number) {
        this.evaluationsService.getBySubject(subjectId)
            .pipe(
                catchError(error => {
                    console.warn('No se pudieron cargar las evaluaciones.');
                    return of([]);
                })
            )
            .subscribe(data => this.evaluations = data);
    }

    /* Existing onLoadGrades logic preserved but maybe not used by new features */


    loadStudents() {
        let request$;

        if (this.selectedGroupId) {
            console.log('🔄 Fetching students for group:', this.selectedGroupId);
            request$ = this.studentsService.getStudentsByGroup(this.selectedGroupId);
        } else {
            // Fallback: try to find groupId from subjectId selector
            const subjectId = this.filterForm.get('subjectId')?.value;
            // Loose comparison because form value might be string
            const subject = this.subjects.find(s => s.id == subjectId);

            if (subject && subject.groupId) {
                this.selectedGroupId = subject.groupId;
                console.log('🔄 Inferring group from subject:', subject.groupId);
                request$ = this.studentsService.getStudentsByGroup(subject.groupId);
            } else {
                console.warn('⚠️ No group context found. Fetching all students (might lack assignmentId).');
                request$ = this.studentsService.getAll();
            }
        }

        request$.subscribe({
            next: (students: any[]) => {
                if (!students) students = [];

                // If we got 0 students via assignments, try fallback to ALL students for debugging
                // This helps confirm if students exist but just aren't assigned
                if (students.length === 0 && this.selectedGroupId) {
                    console.warn('⚠️ No active assignments found. Checking if ANY students exist...');
                    this.studentsService.getAll().subscribe(all => {
                        if (all.length > 0) {
                            this.snackBar.open(`⚠️ Alerta: Hay ${all.length} estudiantes en sistema pero 0 en este grupo. Asigne estudiantes primero.`, 'Cerrar', { duration: 8000 });
                        }
                    });
                }

                this.students = students.map(s => ({
                    ...s,
                    grade: null,      // Campo para capturar calificación
                    score: null,      // Alias para la vista
                    feedback: '',     // Campo para capturar retroalimentación
                    status: 'pending', // Estado: pending, graded, not-submitted
                    notSubmitted: false, // Flag para marcar como no entregado
                    assignmentId: s.studentAssignmentId || s.assignmentId || s.id,
                    studentName: s.fullName || (s.firstName ? `${s.firstName} ${s.lastName}` : 'Estudiante sin nombre') // Mapeo robusto
                }));
                this.gradingData = this.students;

                if (this.students.length === 0) {
                    // Message already handled above or by snackbar
                } else {
                    console.log(`✅ ${this.students.length} Estudiantes cargados`);
                    // Cargar calificaciones existentes después de cargar estudiantes
                    this.loadExistingGrades();
                }
            },
            error: (err: any) => {
                console.error('❌ Error cargando estudiantes:', err);
                this.snackBar.open('Error al cargar estudiantes', 'OK', { duration: 3000 });
            }
        });
    }

    loadExistingGrades() {
        const evaluationId = this.filterForm.get('evaluationId')?.value;
        if (!evaluationId) return;

        console.log('🔄 Cargando calificaciones existentes para evaluación:', evaluationId);
        this.gradesService.getByEvaluationItem(evaluationId).subscribe({
            next: (grades: any[]) => {
                console.log('📊 Calificaciones recibidas del backend:', grades);
                console.log('📋 Evaluación seleccionada ID:', evaluationId);

                // Filtrar calificaciones SOLO de esta evaluación específica
                const filteredGrades = grades.filter(g =>
                    g.evaluationItemId === Number(evaluationId) ||
                    g.evaluationItem?.id === Number(evaluationId)
                );

                console.log('✅ Calificaciones filtradas para esta evaluación:', filteredGrades);

                // Mapear calificaciones a estudiantes
                this.students.forEach(student => {
                    // Buscar calificación que coincida con el estudiante Y la evaluación
                    const existingGrade = filteredGrades.find(g => {
                        const matchesStudent = g.studentAssignmentId === student.assignmentId ||
                            g.studentAssignment?.id === student.assignmentId;
                        return matchesStudent;
                    });

                    if (existingGrade) {
                        student.score = existingGrade.score;
                        student.feedback = existingGrade.feedback || '';

                        // Determinar estado según la calificación
                        if (existingGrade.score === 0 || existingGrade.score === null) {
                            student.status = 'not-submitted';
                            student.notSubmitted = true;
                        } else {
                            student.status = 'graded';
                            student.notSubmitted = false;
                        }

                        console.log(`✅ Calificación cargada para ${student.studentName}: ${existingGrade.score} (EvalID: ${existingGrade.evaluationItemId})`);
                    } else {
                        // Resetear calificación si no existe para esta evaluación
                        student.score = null;
                        student.feedback = '';
                        student.status = 'pending';
                        student.notSubmitted = false;
                        console.log(`⏳ ${student.studentName}: Pendiente de calificar`);
                    }
                });
                this.gradingData = [...this.students]; // Forzar actualización de la vista
            },
            error: (err: any) => {
                console.warn('⚠️ No se pudieron cargar calificaciones existentes:', err);
                // Si hay error, marcar todos como pendientes
                this.students.forEach(student => {
                    student.score = null;
                    student.feedback = '';
                    student.status = 'pending';
                });
                this.gradingData = [...this.students];
            }
        });
    }


    saveGrades() {
        // Filtrar solo estudiantes con calificación ingresada (usando 'score' que es lo que enlaza la vista)
        const gradesToSave = this.students
            .filter(s => s.score !== null && s.score !== undefined && s.score !== '')
            .map(student => ({
                studentAssignmentId: student.assignmentId,  // ✅ Incluir ID de asignación
                evaluationItemId: this.selectedEvaluationItem ? this.selectedEvaluationItem.id : this.filterForm.get('evaluationId')?.value,
                score: parseFloat(student.score),
                feedback: student.feedback || ''
            }));

        if (gradesToSave.length === 0) {
            this.snackBar.open('No hay calificaciones para guardar', 'OK', { duration: 3000 });
            return;
        }

        // Validar antes de enviar
        const invalid = gradesToSave.filter(g => !g.studentAssignmentId);
        if (invalid.length > 0) {
            console.error('❌ Calificaciones sin assignmentId:', invalid);
            this.snackBar.open('Error: Faltan datos de asignación', 'OK', { duration: 3000 });
            return;
        }

        console.log('📤 Guardando calificaciones:', gradesToSave);

        this.gradesService.saveBatch(gradesToSave).subscribe({
            next: (response) => {
                console.log('✅ Respuesta del servidor:', response);
                this.snackBar.open(
                    `${response.length} calificaciones guardadas exitosamente`,
                    'OK',
                    { duration: 3000 }
                );

                // Recargar calificaciones para reflejar cambios
                this.loadStudents();
            },
            error: (err) => {
                console.error('❌ Error guardando calificaciones:', err);
                this.snackBar.open(
                    'Error al guardar calificaciones',
                    'OK',
                    { duration: 3000 }
                );
            }
        });
    }



    onLoadGrades() {
        this.loadStudents();
    }

    // Métodos para estadísticas
    getAverageScore(): number {
        const validScores = this.students.filter(s => s.status === 'graded' && s.score !== null && s.score !== undefined && s.score !== '');
        if (validScores.length === 0) return 0;
        const sum = validScores.reduce((acc, s) => acc + parseFloat(s.score), 0);
        return Math.round((sum / validScores.length) * 10) / 10;
    }

    getGradedCount(): number {
        return this.students.filter(s => s.status === 'graded').length;
    }

    getPendingCount(): number {
        return this.students.filter(s => s.status === 'pending').length;
    }

    getNotSubmittedCount(): number {
        return this.students.filter(s => s.status === 'not-submitted').length;
    }

    getHighestScore(): number {
        const validScores = this.students.filter(s => s.status === 'graded' && s.score !== null && s.score !== undefined && s.score !== '');
        if (validScores.length === 0) return 0;
        return Math.max(...validScores.map(s => parseFloat(s.score)));
    }

    // Validación visual de calificaciones
    getScoreClass(score: any): string {
        if (score === null || score === undefined || score === '') return '';
        const numScore = parseFloat(score);
        if (numScore >= 90) return 'excellent';
        if (numScore >= 70) return 'good';
        if (numScore >= 60) return 'regular';
        return 'poor';
    }

    getSelectedEvaluationName(): string {
        const evalId = this.filterForm.get('evaluationId')?.value;
        const evaluation = this.evaluations.find(e => e.id === evalId);
        return evaluation ? evaluation.name : '';
    }

    getSelectedSubjectName(): string {
        const subjectId = this.filterForm.get('subjectId')?.value;
        const subject = this.subjects.find(s => s.id === subjectId);
        return subject ? subject.name : '';
    }

    // Métodos para estados de calificación
    getStatusText(status: string): string {
        switch (status) {
            case 'graded':
                return 'Calificado';
            case 'pending':
                return 'Pendiente';
            case 'not-submitted':
                return 'No Entregó';
            default:
                return 'Pendiente';
        }
    }

    getStatusClass(status: string): string {
        switch (status) {
            case 'graded':
                return 'status-graded';
            case 'pending':
                return 'status-pending';
            case 'not-submitted':
                return 'status-not-submitted';
            default:
                return 'status-pending';
        }
    }

    getStatusIcon(status: string): string {
        switch (status) {
            case 'graded':
                return 'check_circle';
            case 'pending':
                return 'pending';
            case 'not-submitted':
                return 'cancel';
            default:
                return 'pending';
        }
    }

    // Marcar o desmarcar como "No Entregó"
    toggleNotSubmitted(student: any) {
        if (student.notSubmitted) {
            // Si estaba marcado como no entregado, volver a pendiente
            student.notSubmitted = false;
            student.status = 'pending';
            student.score = null;
            student.feedback = '';
        } else {
            // Marcar como no entregado
            student.notSubmitted = true;
            student.status = 'not-submitted';
            student.score = 0;
            student.feedback = 'No entregó la evaluación';
        }
        this.gradingData = [...this.students]; // Forzar actualización
    }

    // Métodos para Vista Global
    onViewChange(view: 'grading' | 'global' | 'final') {
        this.currentView = view;
        if (view === 'global' && this.globalGradesData.length === 0) {
            this.loadGlobalGrades();
        } else if (view === 'final') {
            const subjectId = this.filterForm.get('subjectId')?.value;
            if (subjectId) {
                this.loadFinalGrades();
            }
        }
    }

    loadFinalGrades() {
        this.loadingGlobal = true;
        const subjectId = this.filterForm.get('subjectId')?.value;

        if (!subjectId) {
            this.loadingGlobal = false;
            this.snackBar.open('Selecciona una materia primero', 'OK', { duration: 3000 });
            return;
        }

        console.log('🔄 Cargando promedios finales para materia:', subjectId);

        // Cargar información de la materia para obtener la escala
        this.subjectsService.getById(subjectId).subscribe({
            next: (subject) => {
                this.selectedSubjectForFinal = subject;
                console.log('📚 Materia cargada:', subject);

                // Cargar todas las calificaciones, estudiantes y asistencias
                const requests = {
                    students: this.studentsService.getAll().pipe(catchError(() => of([]))),
                    grades: this.gradesService.getAll().pipe(catchError(() => of([]))),
                    attendances: this.attendanceService.getBySubject(subjectId).pipe(catchError(() => of([])))
                };

                forkJoin(requests).subscribe({
                    next: (data) => {
                        const students = data.students;
                        const allGrades = data.grades;
                        const allAttendances = data.attendances || [];

                        // Filtrar calificaciones por materia
                        const subjectGrades = allGrades.filter(g =>
                            g.evaluationItem && g.evaluationItem.subjectId === Number(subjectId)
                        );

                        this.finalGradesData = students.map(student => {
                            // Obtener todas las calificaciones del estudiante para esta materia
                            const studentGrades = subjectGrades.filter(g => {
                                // Comparar con el studentId del studentAssignment
                                const studentIdFromGrade = g.studentAssignment?.student?.id || g.studentAssignment?.studentId;
                                const matchesStudent = studentIdFromGrade === student.id;
                                return matchesStudent;
                            });

                            console.log(`📊 Estudiante: ${student.fullName}, Calificaciones encontradas: ${studentGrades.length}`);

                            // Calcular promedios por tipo de evaluación
                            const taskGrades = studentGrades.filter(g =>
                                g.evaluationItem?.type?.toLowerCase() === 'tarea' ||
                                g.evaluationItem?.type?.toLowerCase() === 'homework'
                            ).map(g => Number(g.score)).filter(s => !isNaN(s) && s > 0);

                            const examGrades = studentGrades.filter(g =>
                                g.evaluationItem?.type?.toLowerCase() === 'examen' ||
                                g.evaluationItem?.type?.toLowerCase() === 'exámen' ||
                                g.evaluationItem?.type?.toLowerCase() === 'exam'
                            ).map(g => Number(g.score)).filter(s => !isNaN(s) && s > 0);

                            const projectGrades = studentGrades.filter(g =>
                                g.evaluationItem?.type?.toLowerCase() === 'proyecto' ||
                                g.evaluationItem?.type?.toLowerCase() === 'project'
                            ).map(g => Number(g.score)).filter(s => !isNaN(s) && s > 0);

                            // 1. Obtener calificaciones si "Asistencia" se registró como un item de evaluación viejo
                            const dbAttendanceGrades = studentGrades.filter(g =>
                                g.evaluationItem?.type?.toLowerCase() === 'asistencia' ||
                                g.evaluationItem?.type?.toLowerCase() === 'attendance'
                            ).map(g => Number(g.score)).filter(s => !isNaN(s) && s > 0);

                            // 2. Extraer la asistencia real registrada en el módulo de asistencias
                            const studentAttendances = allAttendances.filter(a => {
                                const matchedStudentId = a.studentAssignment?.student?.id || a.studentAssignment?.studentId || a.user?.id || a.userId;
                                return matchedStudentId === student.id;
                            });

                            // Considerar: 100 para present/excused, 50 para late, 0 para absent
                            const calculatedAttendanceScores = studentAttendances.map(a => {
                                if (a.status === 'present' || a.status === 'excused') return 100;
                                if (a.status === 'late') return 50;
                                return 0; // absent
                            });

                            // Combinar ambos métodos
                            const attendanceGrades = [...dbAttendanceGrades, ...calculatedAttendanceScores];

                            const participationGrades = studentGrades.filter(g =>
                                g.evaluationItem?.type?.toLowerCase() === 'participación' ||
                                g.evaluationItem?.type?.toLowerCase() === 'participacion' ||
                                g.evaluationItem?.type?.toLowerCase() === 'participation'
                            ).map(g => Number(g.score)).filter(s => !isNaN(s) && s > 0);

                            // Calcular promedios
                            const tasksAverage = taskGrades.length > 0
                                ? Math.round((taskGrades.reduce((a, b) => a + b, 0) / taskGrades.length) * 10) / 10
                                : null;

                            const examsAverage = examGrades.length > 0
                                ? Math.round((examGrades.reduce((a, b) => a + b, 0) / examGrades.length) * 10) / 10
                                : null;

                            const projectsAverage = projectGrades.length > 0
                                ? Math.round((projectGrades.reduce((a, b) => a + b, 0) / projectGrades.length) * 10) / 10
                                : null;

                            const attendanceAverage = attendanceGrades.length > 0
                                ? Math.round((attendanceGrades.reduce((a, b) => a + b, 0) / attendanceGrades.length) * 10) / 10
                                : null;

                            const participationAverage = participationGrades.length > 0
                                ? Math.round((participationGrades.reduce((a, b) => a + b, 0) / participationGrades.length) * 10) / 10
                                : null;

                            // Calcular promedio general usando escala evaluativa si aplica
                            let average = 0;
                            const gradingScale = subject.gradingScale;

                            if (gradingScale && Object.keys(gradingScale).length > 0) {
                                let weightedSum = 0;

                                // Helper function para sumar al peso
                                const applyWeight = (key: string, stdAvg: number | null) => {
                                    const weight = Number(gradingScale[key]);
                                    if (weight > 0) {
                                        const finalCategoryAvg = stdAvg !== null ? stdAvg : 0;
                                        weightedSum += (finalCategoryAvg * (weight / 100));
                                    }
                                };

                                // Asociar claves (soportando ambas configuraciones o si el usuario guardó otra cosa)
                                Object.keys(gradingScale).forEach(key => {
                                    const lowerKey = key.toLowerCase();
                                    if (['homework', 'tarea'].includes(lowerKey)) {
                                        applyWeight(key, tasksAverage);
                                    } else if (['exam', 'examen', 'exámen'].includes(lowerKey)) {
                                        applyWeight(key, examsAverage);
                                    } else if (['project', 'proyecto'].includes(lowerKey)) {
                                        applyWeight(key, projectsAverage);
                                    } else if (['attendance', 'asistencia'].includes(lowerKey)) {
                                        applyWeight(key, attendanceAverage);
                                    } else if (['participation', 'participación', 'participacion'].includes(lowerKey)) {
                                        applyWeight(key, participationAverage);
                                    } else {
                                        // Para rubros custom (si los hay) ignorarlos o tomar promedio 0
                                        applyWeight(key, 0);
                                    }
                                });

                                average = Math.round(weightedSum * 10) / 10;
                            } else {
                                // Fallback al promedio aritmético general
                                const allScores = studentGrades
                                    .map(g => Number(g.score))
                                    .filter(s => !isNaN(s) && s > 0);

                                average = allScores.length > 0
                                    ? Math.round((allScores.reduce((a, b) => a + b, 0) / allScores.length) * 10) / 10
                                    : 0;
                            }

                            // Calcular porcentaje de asistencia visual
                            let attendancePercentage = 0;
                            if (studentAttendances.length > 0) {
                                attendancePercentage = Math.round((studentAttendances.filter(a => a.status === 'present' || a.status === 'late' || a.status === 'excused').length / studentAttendances.length) * 100);
                            } else if (dbAttendanceGrades.length > 0) {
                                attendancePercentage = Math.round((dbAttendanceGrades.filter(g => g >= 90).length / dbAttendanceGrades.length) * 100);
                            }

                            return {
                                studentId: student.id,
                                studentName: student.fullName || 'Estudiante',
                                tasksAverage,
                                tasksCount: taskGrades.length,
                                examsAverage,
                                examsCount: examGrades.length,
                                projectsAverage,
                                projectsCount: projectGrades.length,
                                attendanceAverage,
                                attendancePercentage,
                                average
                            };
                        });

                        console.log('✅ Promedios finales calculados:', this.finalGradesData);
                        this.loadingGlobal = false;
                    },
                    error: (err) => {
                        console.error('❌ Error cargando datos:', err);
                        this.loadingGlobal = false;
                        this.finalGradesData = [];
                        this.snackBar.open('Error al cargar datos', 'OK', { duration: 3000 });
                    }
                });
            },
            error: (err) => {
                console.error('❌ Error cargando materia:', err);
                this.loadingGlobal = false;
            }
        });
    }

    loadGlobalGrades() {
        this.loadingGlobal = true;
        const subjectId = this.globalFiltersForm.get('subjectId')?.value;
        const evaluationId = this.globalFiltersForm.get('evaluationId')?.value;

        const requests = {
            students: this.studentsService.getAll().pipe(catchError(() => of([]))),
            grades: this.gradesService.getAll().pipe(catchError(() => of([])))
        };

        forkJoin(requests).subscribe({
            next: (data) => {
                const students = data.students;
                const grades = data.grades;

                const studentGrades = students.map(student => {
                    const studentGradesList = grades.filter(g => {
                        const matchesStudent = g.studentAssignmentId === student.id ||
                            (g.studentAssignment && g.studentAssignment.student && g.studentAssignment.student.id === student.id);
                        const matchesSubject = !subjectId || (g.evaluationItem && g.evaluationItem.subjectId === Number(subjectId));
                        const matchesEvaluation = !evaluationId || g.evaluationItemId === Number(evaluationId);

                        return matchesStudent && matchesSubject && matchesEvaluation;
                    });

                    const scores = studentGradesList
                        .map(g => Number(g.score))
                        .filter(s => !isNaN(s) && s !== null);

                    const average = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
                    const highest = scores.length > 0 ? Math.max(...scores) : 0;
                    const lowest = scores.length > 0 ? Math.min(...scores) : 0;

                    return {
                        studentId: student.id,
                        studentName: student.fullName || 'Estudiante',
                        evaluationsCount: studentGradesList.length,
                        average: Math.round(average * 10) / 10,
                        highest,
                        lowest,
                        totalGrades: scores.length
                    };
                });

                this.globalGradesData = studentGrades;
                this.loadingGlobal = false;
            },
            error: () => {
                this.loadingGlobal = false;
                this.snackBar.open('Error al cargar datos globales', 'OK', { duration: 3000 });
            }
        });
    }

    getGlobalTotalStudents(): number {
        return this.globalGradesData.length;
    }

    getGlobalAverageScore(): number {
        if (this.globalGradesData.length === 0) return 0;
        const validAverages = this.globalGradesData.filter(s => s.average && !isNaN(s.average) && s.average > 0);
        if (validAverages.length === 0) return 0;
        const sum = validAverages.reduce((acc, s) => acc + s.average, 0);
        return Math.round((sum / validAverages.length) * 10) / 10;
    }

    getGlobalHighestScore(): number {
        if (this.globalGradesData.length === 0) return 0;
        const validScores = this.globalGradesData.filter(s => s.highest && !isNaN(s.highest) && s.highest > 0);
        if (validScores.length === 0) return 0;
        return Math.max(...validScores.map(s => s.highest));
    }

    getGlobalLowestScore(): number {
        if (this.globalGradesData.length === 0) return 0;
        const validScores = this.globalGradesData.filter(s => s.lowest && !isNaN(s.lowest) && s.lowest > 0);
        return validScores.length > 0 ? Math.min(...validScores.map(s => s.lowest)) : 0;
    }

    getAverageClass(average: number): string {
        if (!average || isNaN(average)) return '';
        if (average >= 90) return 'excellent';
        if (average >= 70) return 'good';
        if (average >= 60) return 'regular';
        return 'poor';
    }

    viewStudentDetail(studentId: number) {
        this.router.navigate(['/students', studentId]);
    }

    // Método para obtener el desempeño según la escala de la materia
    getPerformanceLevel(average: number): string {
        if (!this.selectedSubjectForFinal || !this.selectedSubjectForFinal.gradeScale) {
            // Sin escala, usar valores por defecto
            if (average >= 90) return 'Superior';
            if (average >= 80) return 'Alto';
            if (average >= 70) return 'Básico';
            if (average >= 60) return 'Bajo';
            return 'Insuficiente';
        }

        const scale = this.selectedSubjectForFinal.gradeScale;

        if (average >= scale.superiorMin) return scale.superiorLabel || 'Superior';
        if (average >= scale.highMin) return scale.highLabel || 'Alto';
        if (average >= scale.basicMin) return scale.basicLabel || 'Básico';
        if (average >= scale.lowMin) return scale.lowLabel || 'Bajo';
        return 'Insuficiente';
    }

    getPerformanceClass(average: number): string {
        const level = this.getPerformanceLevel(average);
        if (level.includes('Superior')) return 'superior';
        if (level.includes('Alto')) return 'alto';
        if (level.includes('Básico')) return 'basico';
        if (level.includes('Bajo')) return 'bajo';
        return 'insuficiente';
    }

    // ─── IMPORTACIÓN DESDE EXCEL ───────────────────────────────────────────────

    /**
     * Descarga una plantilla Excel lista para rellenar con calificaciones.
     * La plantilla incluye los estudiantes actuales cargados en la tabla.
     */
    downloadImportTemplate() {
        if (this.students.length === 0) {
            this.snackBar.open('Primero carga los estudiantes (selecciona Materia y Evaluación)', 'OK', { duration: 4000 });
            return;
        }

        const subjectName = this.getSelectedSubjectName() || 'Materia';
        const evaluationName = this.getSelectedEvaluationName() || 'Evaluacion';

        // Instrucciones en las primeras filas
        const instrucciones = [
            ['PLANTILLA DE IMPORTACIÓN DE CALIFICACIONES'],
            [`Materia: ${subjectName}`],
            [`Evaluación: ${evaluationName}`],
            [''],
            ['INSTRUCCIONES:'],
            ['  1. No modifiques las columnas "No." ni "Estudiante"'],
            ['  2. Ingresa la calificación en la columna "Calificación" (valores de 0 a 100)'],
            ['  3. La columna "Retroalimentación" es opcional'],
            ['  4. Deja "Calificación" vacía para omitir a un estudiante'],
            ['  5. Guarda el archivo y súbelo con el botón "Importar desde Excel"'],
            [''],
        ];

        // Datos con los estudiantes actuales
        const datos = this.students.map((s, i) => ({
            'No.': i + 1,
            'Estudiante': s.studentName || s.fullName || '',
            'Calificación': s.score !== null && s.score !== undefined ? s.score : '',
            'Retroalimentación': s.feedback || ''
        }));

        const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(instrucciones);

        // Agregar datos a partir de la fila 12
        XLSX.utils.sheet_add_json(ws, datos, { origin: 'A12', skipHeader: false });

        // Anchos de columna
        ws['!cols'] = [{ wch: 6 }, { wch: 35 }, { wch: 15 }, { wch: 45 }];

        const wb: XLSX.WorkBook = { Sheets: { 'Calificaciones': ws }, SheetNames: ['Calificaciones'] };
        const fileName = `Plantilla_Calificaciones_${subjectName}_${evaluationName}.xlsx`;
        XLSX.writeFile(wb, fileName);

        this.notificationService.success('Plantilla descargada. Rellénala y súbela para importar.');
    }

    /**
     * Abre el selector de archivo para importar Excel.
     */
    triggerFileImport() {
        if (this.students.length === 0) {
            this.snackBar.open('Primero carga los estudiantes (selecciona Materia y Evaluación)', 'OK', { duration: 4000 });
            return;
        }
        const input = document.getElementById('excelImportInput') as HTMLInputElement;
        if (input) {
            input.value = ''; // reset para permitir reimportar el mismo archivo
            input.click();
        }
    }

    /**
     * Manejador del evento change en el input file.
     * Parsea el Excel, valida las calificaciones y las mapea a los estudiantes.
     */
    onFileImport(event: Event) {
        const input = event.target as HTMLInputElement;
        if (!input.files || input.files.length === 0) return;

        const file = input.files[0];

        // Validar extensión
        if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
            this.snackBar.open('Formato no válido. Usa archivos .xlsx, .xls o .csv', 'OK', { duration: 4000 });
            return;
        }

        this.importLoading = true;
        this.importErrors = [];
        this.importWarnings = [];
        this.importPreview = [];
        this.showImportResults = false;
        this.importSummary = { total: 0, matched: 0, notFound: 0, invalid: 0 };

        const reader = new FileReader();
        reader.onload = (e: any) => {
            try {
                const data = new Uint8Array(e.target.result);
                const wb = XLSX.read(data, { type: 'array' });
                const wsName = wb.SheetNames[0];
                const ws = wb.Sheets[wsName];

                // Convertir a array de arrays para detectar encabezados dinámicamente
                const rawRows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

                // ── Detectar fila de encabezados ──────────────────────────────
                // Buscar la primera fila que contenga "Estudiante" (case-insensitive)
                let headerRowIndex = -1;
                let colIndexes: { no: number; name: number; score: number; feedback: number } | null = null;

                for (let r = 0; r < rawRows.length; r++) {
                    const row = rawRows[r].map((c: any) => String(c).trim().toLowerCase());
                    const nameIdx = row.findIndex((c: string) =>
                        c === 'estudiante' || c === 'nombre' || c === 'alumno' || c === 'student'
                    );
                    if (nameIdx !== -1) {
                        headerRowIndex = r;
                        const scoreIdx = row.findIndex((c: string) =>
                            c === 'calificación' || c === 'calificacion' || c === 'nota' ||
                            c === 'score' || c === 'grade' || c === 'puntaje' || c === 'puntuación'
                        );
                        const feedbackIdx = row.findIndex((c: string) =>
                            c === 'retroalimentación' || c === 'retroalimentacion' ||
                            c === 'comentarios' || c === 'feedback' || c === 'observaciones'
                        );
                        const noIdx = row.findIndex((c: string) => c === 'no.' || c === 'no' || c === '#');

                        colIndexes = {
                            no: noIdx,
                            name: nameIdx,
                            score: scoreIdx,
                            feedback: feedbackIdx
                        };
                        break;
                    }
                }

                if (headerRowIndex === -1 || !colIndexes) {
                    this.importErrors.push('No se encontró la columna "Estudiante" en el archivo. Verifica que uses la plantilla correcta.');
                    this.importLoading = false;
                    this.showImportResults = true;
                    return;
                }

                if (colIndexes.score === -1) {
                    this.importErrors.push('No se encontró la columna "Calificación" en el archivo. Verifica que uses la plantilla correcta.');
                    this.importLoading = false;
                    this.showImportResults = true;
                    return;
                }

                // ── Procesar filas de datos ───────────────────────────────────
                const dataRows = rawRows.slice(headerRowIndex + 1).filter(row =>
                    row.some((c: any) => String(c).trim() !== '')
                );

                this.importSummary.total = dataRows.length;

                const preview: any[] = [];
                const errors: string[] = [];
                const warnings: string[] = [];

                dataRows.forEach((row, rowNum) => {
                    const excelRow = headerRowIndex + rowNum + 2; // número real en el archivo
                    const rawName = String(row[colIndexes!.name] ?? '').trim();
                    const rawScore = row[colIndexes!.score];
                    const rawFeedback = colIndexes!.feedback !== -1 ? String(row[colIndexes!.feedback] ?? '').trim() : '';

                    // Omitir filas sin nombre
                    if (!rawName) return;

                    // Omitir filas sin calificación (el docente las dejó en blanco a propósito)
                    if (rawScore === '' || rawScore === null || rawScore === undefined) {
                        warnings.push(`Fila ${excelRow}: "${rawName}" — Calificación vacía, se omite.`);
                        this.importSummary.notFound++;
                        return;
                    }

                    // Validar que la calificación sea numérica
                    const score = parseFloat(String(rawScore).replace(',', '.'));
                    if (isNaN(score)) {
                        errors.push(`Fila ${excelRow}: "${rawName}" — Calificación "${rawScore}" no es un número válido.`);
                        this.importSummary.invalid++;
                        return;
                    }

                    // Validar rango
                    if (score < 0 || score > 100) {
                        errors.push(`Fila ${excelRow}: "${rawName}" — Calificación ${score} fuera de rango (0-100).`);
                        this.importSummary.invalid++;
                        return;
                    }

                    // ── Buscar estudiante en la lista cargada ─────────────────
                    // Normalizar: quitar tildes, mayúsculas y espacios extra
                    const normalize = (s: string) =>
                        s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

                    const normalizedImport = normalize(rawName);
                    const matched = this.students.find(s => {
                        const sName = s.studentName || s.fullName || '';
                        return normalize(sName) === normalizedImport;
                    });

                    if (!matched) {
                        // Intentar coincidencia parcial (apellido o primer nombre)
                        const partialMatch = this.students.find(s => {
                            const sName = normalize(s.studentName || s.fullName || '');
                            return sName.includes(normalizedImport) || normalizedImport.includes(sName);
                        });

                        if (partialMatch) {
                            warnings.push(`Fila ${excelRow}: "${rawName}" coincidió parcialmente con "${partialMatch.studentName || partialMatch.fullName}". Se aplicará si no hay ambigüedad.`);
                            preview.push({ student: partialMatch, score, feedback: rawFeedback, matched: 'partial', excelName: rawName });
                            this.importSummary.matched++;
                        } else {
                            errors.push(`Fila ${excelRow}: "${rawName}" — Estudiante no encontrado en la lista actual.`);
                            this.importSummary.notFound++;
                        }
                        return;
                    }

                    preview.push({ student: matched, score, feedback: rawFeedback, matched: 'exact', excelName: rawName });
                    this.importSummary.matched++;
                });

                this.importErrors = errors;
                this.importWarnings = warnings;
                this.importPreview = preview;
                this.showImportResults = true;

                if (errors.length === 0 && preview.length > 0) {
                    // Sin errores críticos: aplicar automáticamente
                    this.applyImportedGrades();
                } else if (preview.length > 0) {
                    // Hay errores pero también datos válidos: informar y aplicar los válidos
                    this.applyImportedGrades();
                    this.snackBar.open(
                        `Importados ${preview.length} registros. ${errors.length} con errores (ver detalle abajo).`,
                        'OK',
                        { duration: 6000 }
                    );
                } else {
                    this.snackBar.open('No se encontraron datos válidos para importar.', 'OK', { duration: 5000 });
                }

            } catch (err) {
                console.error('Error al leer el archivo Excel:', err);
                this.importErrors = ['Error al leer el archivo. Asegúrate de que sea un Excel válido (.xlsx, .xls).'];
                this.showImportResults = true;
            }
            this.importLoading = false;
        };

        reader.onerror = () => {
            this.importErrors = ['No se pudo leer el archivo. Inténtalo de nuevo.'];
            this.importLoading = false;
            this.showImportResults = true;
        };

        reader.readAsArrayBuffer(file);
    }

    /**
     * Aplica las calificaciones del preview a gradingData y opcionalmente las guarda.
     */
    applyImportedGrades() {
        if (this.importPreview.length === 0) return;

        this.importPreview.forEach(item => {
            item.student.score = item.score;
            item.student.feedback = item.feedback;
            item.student.status = item.score === 0 ? 'not-submitted' : 'graded';
            item.student.notSubmitted = item.score === 0;
        });

        this.gradingData = [...this.students]; // Forzar actualización de tabla

        this.snackBar.open(
            `✅ ${this.importPreview.length} calificaciones importadas. Revisa y presiona "Guardar Calificaciones".`,
            'OK',
            { duration: 5000 }
        );
    }

    /**
     * Cierra el panel de resultados de importación.
     */
    closeImportResults() {
        this.showImportResults = false;
        this.importErrors = [];
        this.importWarnings = [];
        this.importPreview = [];
    }

    // ─── FIN IMPORTACIÓN DESDE EXCEL ───────────────────────────────────────────

    exportToExcel() {
        if (this.currentView === 'grading') {
            this.exportGradingToExcel();
        } else if (this.currentView === 'global') {
            this.exportGlobalToExcel();
        } else if (this.currentView === 'final') {
            this.exportFinalToExcel();
        }
    }

    exportGradingToExcel() {
        if (!this.gradingData || this.gradingData.length === 0) {
            this.notificationService.error('No hay datos para exportar');
            return;
        }

        const subjectName = this.getSelectedSubjectName();
        const evaluationName = this.getSelectedEvaluationName();
        const currentDate = new Date().toLocaleDateString('es-ES');

        // Preparar datos para la hoja de Excel
        const excelData = this.gradingData.map((student, index) => ({
            'No.': index + 1,
            'Estudiante': student.studentName || 'N/A',
            'Estado': this.getStatusText(student.status),
            'Calificación': student.score !== null && student.score !== undefined ? student.score : 'Sin calificar',
            'Retroalimentación': student.feedback || 'Sin comentarios',
            'No Entregó': student.notSubmitted ? 'Sí' : 'No'
        }));

        // Crear libro de trabajo
        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);

        // Ajustar ancho de columnas
        const columnWidths = [
            { wch: 5 },  // No.
            { wch: 30 }, // Estudiante
            { wch: 15 }, // Estado
            { wch: 12 }, // Calificación
            { wch: 40 }, // Retroalimentación
            { wch: 12 }  // No Entregó
        ];
        worksheet['!cols'] = columnWidths;

        // Crear libro y agregar hoja
        const workbook: XLSX.WorkBook = {
            Sheets: { 'Calificaciones': worksheet },
            SheetNames: ['Calificaciones']
        };

        // Agregar metadatos en la primera fila
        const metadata = [
            [`Materia: ${subjectName}`, '', '', '', '', ''],
            [`Evaluación: ${evaluationName}`, '', '', '', '', ''],
            [`Fecha de exportación: ${currentDate}`, '', '', '', '', ''],
            [`Total de estudiantes: ${this.students.length}`, '', '', '', '', ''],
            [`Calificados: ${this.getGradedCount()}`, '', '', '', '', ''],
            [`Pendientes: ${this.getPendingCount()}`, '', '', '', '', ''],
            [`Promedio: ${this.getAverageScore()}`, '', '', '', '', ''],
            ['', '', '', '', '', ''] // Fila vacía
        ];

        // Insertar metadatos al inicio
        XLSX.utils.sheet_add_aoa(worksheet, metadata, { origin: 'A1' });
        XLSX.utils.sheet_add_json(worksheet, excelData, { origin: 'A9', skipHeader: false });

        // Generar archivo y descargar
        const fileName = `Calificaciones_${subjectName}_${evaluationName}_${new Date().getTime()}.xlsx`;
        XLSX.writeFile(workbook, fileName);

        this.notificationService.success('Reporte exportado exitosamente');
    }

    exportGlobalToExcel() {
        if (!this.globalGradesData || this.globalGradesData.length === 0) {
            this.notificationService.error('No hay datos para exportar');
            return;
        }

        const currentDate = new Date().toLocaleDateString('es-ES');

        // Preparar datos para la hoja de Excel
        const excelData = this.globalGradesData.map((student, index) => ({
            'No.': index + 1,
            'Estudiante': student.studentName || 'N/A',
            'Cantidad de Evaluaciones': student.evaluationsCount || 0,
            'Promedio': student.average || 0,
            'Calificación Más Alta': student.highest || 0,
            'Calificación Más Baja': student.lowest || 0,
            'Total de Calificaciones': student.totalGrades || 0
        }));

        // Crear libro de trabajo
        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);

        // Ajustar ancho de columnas
        const columnWidths = [
            { wch: 5 },  // No.
            { wch: 30 }, // Estudiante
            { wch: 22 }, // Cantidad
            { wch: 12 }, // Promedio
            { wch: 18 }, // Más Alta
            { wch: 18 }, // Más Baja
            { wch: 20 }  // Total
        ];
        worksheet['!cols'] = columnWidths;

        // Crear libro y agregar hoja
        const workbook: XLSX.WorkBook = {
            Sheets: { 'Vista Global': worksheet },
            SheetNames: ['Vista Global']
        };

        // Agregar metadatos
        const metadata = [
            [`Reporte de Calificaciones - Vista Global`, '', '', '', '', '', ''],
            [`Fecha de exportación: ${currentDate}`, '', '', '', '', '', ''],
            [`Total de estudiantes: ${this.getGlobalTotalStudents()}`, '', '', '', '', '', ''],
            [`Promedio general: ${this.getGlobalAverageScore()}`, '', '', '', '', '', ''],
            [`Calificación más alta: ${this.getGlobalHighestScore()}`, '', '', '', '', '', ''],
            [`Calificación más baja: ${this.getGlobalLowestScore()}`, '', '', '', '', '', ''],
            ['', '', '', '', '', '', ''] // Fila vacía
        ];

        XLSX.utils.sheet_add_aoa(worksheet, metadata, { origin: 'A1' });
        XLSX.utils.sheet_add_json(worksheet, excelData, { origin: 'A8', skipHeader: false });

        // Generar archivo y descargar
        const fileName = `Calificaciones_Vista_Global_${new Date().getTime()}.xlsx`;
        XLSX.writeFile(workbook, fileName);

        this.notificationService.success('Reporte exportado exitosamente');
    }

    exportFinalToExcel() {
        if (!this.finalGradesData || this.finalGradesData.length === 0) {
            this.notificationService.error('No hay datos para exportar');
            return;
        }

        const subjectName = this.selectedSubjectForFinal?.name || 'Materia';
        const currentDate = new Date().toLocaleDateString('es-ES');

        // Preparar datos para la hoja de Excel
        const excelData = this.finalGradesData.map((student, index) => ({
            'No.': index + 1,
            'Estudiante': student.studentName || 'N/A',
            'Tareas': student.tasksAverage !== null ? `${student.tasksAverage} (${student.tasksCount})` : 'Sin datos',
            'Exámenes': student.examsAverage !== null ? `${student.examsAverage} (${student.examsCount})` : 'Sin datos',
            'Proyectos': student.projectsAverage !== null ? `${student.projectsAverage} (${student.projectsCount})` : 'Sin datos',
            'Asistencia': student.attendanceAverage !== null ? `${student.attendanceAverage} (${student.attendancePercentage}%)` : 'Sin datos',
            'Promedio Final': student.average || 0,
            'Desempeño': this.getPerformanceLevel(student.average)
        }));

        // Crear libro de trabajo
        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);

        // Ajustar ancho de columnas
        const columnWidths = [
            { wch: 5 },  // No.
            { wch: 30 }, // Estudiante
            { wch: 18 }, // Tareas (promedio + cantidad)
            { wch: 18 }, // Exámenes (promedio + cantidad)
            { wch: 18 }, // Proyectos (promedio + cantidad)
            { wch: 20 }, // Asistencia (promedio + porcentaje)
            { wch: 15 }, // Promedio
            { wch: 15 }  // Desempeño
        ];
        worksheet['!cols'] = columnWidths;

        // Crear libro y agregar hoja
        const workbook: XLSX.WorkBook = {
            Sheets: { 'Promedios Finales': worksheet },
            SheetNames: ['Promedios Finales']
        };

        // Calcular estadísticas
        const validAverages = this.finalGradesData.filter(s => s.average && s.average > 0);
        const overallAverage = validAverages.length > 0
            ? Math.round((validAverages.reduce((sum, s) => sum + s.average, 0) / validAverages.length) * 10) / 10
            : 0;

        // Agregar metadatos
        const metadata = [
            [`Reporte de Promedios Finales`, '', '', '', '', '', '', ''],
            [`Materia: ${subjectName}`, '', '', '', '', '', '', ''],
            [`Fecha de exportación: ${currentDate}`, '', '', '', '', '', '', ''],
            [`Total de estudiantes: ${this.finalGradesData.length}`, '', '', '', '', '', '', ''],
            [`Promedio general: ${overallAverage}`, '', '', '', '', '', '', ''],
            ['', '', '', '', '', '', '', ''] // Fila vacía
        ];

        XLSX.utils.sheet_add_aoa(worksheet, metadata, { origin: 'A1' });
        XLSX.utils.sheet_add_json(worksheet, excelData, { origin: 'A7', skipHeader: false });

        // Generar archivo y descargar
        const fileName = `Promedios_Finales_${subjectName}_${new Date().getTime()}.xlsx`;
        XLSX.writeFile(workbook, fileName);

        this.notificationService.success('Reporte exportado exitosamente');
    }
}
