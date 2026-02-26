import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, interval } from 'rxjs';
import { takeUntil, debounceTime, switchMap, tap } from 'rxjs/operators';
import { PlanningService } from '../../services/planning.service';
import { Planning, PlanningDay, PlanningMateria } from '../../models/planning.model';

@Component({
    selector: 'app-planning-editor',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule],
    templateUrl: './planning-editor.component.html',
    styleUrls: ['./planning-editor.component.scss'],
})
export class PlanningEditorComponent implements OnInit, OnDestroy {
    private planningService = inject(PlanningService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private destroy$ = new Subject<void>();
    private autoSave$ = new Subject<void>();

    planning: Planning = {
        titulo: '',
        fecha_inicio: '',
        fecha_fin: '',
        contenido: {
            materias: [],
            firmas: {
                docente: '',
                directora: '',
                academica: ''
            }
        },
    };

    isEditMode = false;
    saving = false;
    lastSaved?: Date;

    diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');

        if (id) {
            this.isEditMode = true;
            this.loadPlanning(+id);
        } else {
            const draft = localStorage.getItem('planning_draft');
            if (draft) {
                try {
                    this.planning = JSON.parse(draft);
                } catch (e) {
                    this.addMateria(); // Add an initial empty materia on parse error
                }
            } else {
                this.addMateria(); // Add an initial empty materia
            }
        }

        this.autoSave$
            .pipe(
                debounceTime(15000),
                switchMap(() => this.savePlanning()),
                takeUntil(this.destroy$)
            )
            .subscribe();

        interval(15000)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                if (this.planning.titulo) this.autoSave$.next();
            });
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }

    loadPlanning(id: number) {
        this.planningService.getOne(id).subscribe({
            next: (planning) => {
                this.planning = planning;

                // Backwards compatibility for single-materia payloads
                if (!this.planning.contenido.materias || this.planning.contenido.materias.length === 0) {
                    this.planning.contenido.materias = [];
                    // If old format exists
                    if (this.planning.contenido['campo_formativo'] || this.planning.contenido['dias']) {
                        this.planning.contenido.materias.push({
                            id: this.generateId(),
                            nombre: this.planning.materia?.name || 'General',
                            metodologia: this.planning.metodologia || '',
                            propositos: this.planning.propositos || '',
                            problematica: this.planning.problematica || '',
                            proyecto: this.planning.proyecto || '',
                            campo_formativo: this.planning.contenido['campo_formativo'] || { nombre: '', contenidos: '', libros_texto: '', procesos_desarrollo: '', ejes_articuladores: '' },
                            dias: this.planning.contenido['dias'] || [],
                            evaluacion: this.planning.contenido['evaluacion'] || { indicadores: '', momentos: '', herramientas: '' },
                            materiales: this.planning.contenido['materiales'] || '',
                            relacion_campos: this.planning.contenido['relacion_campos'] || '',
                            ajustes_razonables: this.planning.contenido['ajustes_razonables'] || '',
                        });
                        // Clean up old properties
                        delete this.planning.contenido['campo_formativo'];
                        delete this.planning.contenido['dias'];
                        delete this.planning.contenido['evaluacion'];
                        delete this.planning.contenido['materiales'];
                        delete this.planning.contenido['relacion_campos'];
                        delete this.planning.contenido['ajustes_razonables'];
                    } else {
                        // Completely empty
                        this.addMateria();
                    }
                }

                if (!this.planning.contenido.firmas) {
                    this.planning.contenido.firmas = { docente: '', directora: '', academica: '' };
                }
            },
            error: () => this.router.navigate(['/planning']),
        });
    }

    addMateria() {
        const newMateria: PlanningMateria = {
            id: this.generateId(),
            nombre: '',
            metodologia: '',
            propositos: '',
            problematica: '',
            proyecto: '',
            campo_formativo: { nombre: '', contenidos: '', libros_texto: '', procesos_desarrollo: '', ejes_articuladores: '' },
            dias: [],
            evaluacion: { indicadores: '', momentos: '', herramientas: '' },
            materiales: '',
            relacion_campos: '',
            ajustes_razonables: '',
        };

        // Add default days to the new materia
        const today = new Date();
        this.diasSemana.forEach((dia, index) => {
            const d = new Date(today);
            d.setDate(d.getDate() + index);
            const formattedDate = d.toISOString().split('T')[0];
            newMateria.dias.push({
                id: this.generateId(),
                fecha: formattedDate,
                dia_semana: dia,
                tiempo: '',
                tarea: '',
                actividades_extra: '',
                sugerencias_didacticas: '',
                observaciones: ''
            });
        });

        this.planning.contenido.materias!.push(newMateria);

        if (this.planning.fecha_inicio && this.planning.fecha_fin) {
            this.onDatesChanged();
        } else {
            this.triggerAutoSave();
        }
    }

    removeMateria(index: number) {
        if (confirm('¿Estás seguro de que quieres eliminar esta materia por completo de la planeación?')) {
            this.planning.contenido.materias?.splice(index, 1);
            this.triggerAutoSave();
        }
    }

    addDayToMateria(materiaIndex: number) {
        this.planning.contenido.materias![materiaIndex].dias.push({
            id: this.generateId(),
            fecha: new Date().toISOString().split('T')[0],
            dia_semana: 'Lunes',
            tiempo: '',
            tarea: '',
            actividades_extra: '',
            sugerencias_didacticas: '',
            observaciones: ''
        });
        this.triggerAutoSave();
    }

    removeDayFromMateria(materiaIndex: number, dayIndex: number) {
        this.planning.contenido.materias![materiaIndex].dias.splice(dayIndex, 1);
        this.triggerAutoSave();
    }

    triggerAutoSave() {
        this.saveDraftToLocal();
        if (this.planning.titulo && this.planning.fecha_inicio && this.planning.fecha_fin) {
            this.autoSave$.next();
        }
    }

    private saveDraftToLocal() {
        if (!this.isEditMode) {
            localStorage.setItem('planning_draft', JSON.stringify(this.planning));
        }
    }

    clearDraftAndGoBack() {
        if (!this.isEditMode) {
            localStorage.removeItem('planning_draft');
        }
        this.router.navigate(['/planning']);
    }

    onDatesChanged() {
        if (this.planning.fecha_inicio && this.planning.fecha_fin) {
            const startParts = this.planning.fecha_inicio.split('-');
            const endParts = this.planning.fecha_fin.split('-');

            if (startParts.length === 3 && endParts.length === 3) {
                const startDate = new Date(+startParts[0], +startParts[1] - 1, +startParts[2]);
                const endDate = new Date(+endParts[0], +endParts[1] - 1, +endParts[2]);

                if (startDate <= endDate) {
                    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                    if (diffDays <= 30) {
                        const validDates: { fecha: string, dia_semana: string }[] = [];
                        let currentDate = new Date(startDate);
                        const diasNombres = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

                        while (currentDate <= endDate) {
                            const dayOfWeek = currentDate.getDay();
                            if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                                const yyyy = currentDate.getFullYear();
                                const mm = String(currentDate.getMonth() + 1).padStart(2, '0');
                                const dd = String(currentDate.getDate()).padStart(2, '0');
                                validDates.push({
                                    fecha: `${yyyy}-${mm}-${dd}`,
                                    dia_semana: diasNombres[dayOfWeek]
                                });
                            }
                            currentDate.setDate(currentDate.getDate() + 1);
                        }

                        if (validDates.length > 0 && this.planning.contenido.materias) {
                            this.planning.contenido.materias.forEach(materia => {
                                for (let i = 0; i < validDates.length; i++) {
                                    if (materia.dias[i]) {
                                        materia.dias[i].fecha = validDates[i].fecha;
                                        materia.dias[i].dia_semana = validDates[i].dia_semana;
                                    } else {
                                        materia.dias.push({
                                            id: this.generateId(),
                                            fecha: validDates[i].fecha,
                                            dia_semana: validDates[i].dia_semana,
                                            tiempo: '',
                                            tarea: '',
                                            actividades_extra: '',
                                            sugerencias_didacticas: '',
                                            observaciones: ''
                                        });
                                    }
                                }
                                if (materia.dias.length > validDates.length) {
                                    materia.dias = materia.dias.slice(0, validDates.length);
                                }
                            });
                        }
                    }
                }
            }
        }
        this.triggerAutoSave();
    }

    savePlanning() {
        this.saving = true;

        const saveObservable = this.isEditMode
            ? this.planningService.update(this.planning.id!, this.planning)
            : this.planningService.create(this.planning);

        return saveObservable.pipe(
            tap((savedPlanning) => {
                this.saving = false;
                this.lastSaved = new Date();
                if (!this.isEditMode) {
                    this.isEditMode = true;
                    this.planning.id = savedPlanning.id;
                    localStorage.removeItem('planning_draft');
                }
            })
        );
    }

    manualSave() {
        if (!this.planning.titulo || !this.planning.fecha_inicio || !this.planning.fecha_fin) {
            alert('Por favor complete título, fecha inicio y fecha fin para poder guardar y exportar.');
            return;
        }
        this.savePlanning().subscribe();
    }

    exportPdf() {
        if (this.planning.id) {
            this.planningService.exportPdf(this.planning.id);
        } else {
            alert('Debes guardar la planeación antes de exportar.');
        }
    }

    exportDocx() {
        if (this.planning.id) {
            this.planningService.exportDocx(this.planning.id);
        } else {
            alert('Debes guardar la planeación antes de exportar.');
        }
    }

    private generateId(): string {
        return Math.random().toString(36).substring(2, 9);
    }
}
