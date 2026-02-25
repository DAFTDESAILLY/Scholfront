import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StudentRecordsService } from '../../../core/services/records.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';
import { StudentRecord } from '../../../core/models/student-record.model';

interface RecordType {
    value: string;
    label: string;
    icon: string;
    color: string;
}

@Component({
    selector: 'app-student-records',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatListModule,
        MatIconModule,
        MatFormFieldModule,
        MatSelectModule,
        MatInputModule,
        MatChipsModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatProgressSpinnerModule,
        MatDividerModule,
        MatTooltipModule,
        MatMenuModule,
        ReactiveFormsModule
    ],
    templateUrl: './student-records.component.html',
    styleUrls: ['./student-records.component.scss'],
    animations: [
        trigger('slideDown', [
            transition(':enter', [
                style({ height: '0', opacity: 0, overflow: 'hidden' }),
                animate('300ms ease-out', style({ height: '*', opacity: 1 }))
            ]),
            transition(':leave', [
                animate('300ms ease-in', style({ height: '0', opacity: 0, overflow: 'hidden' }))
            ])
        ])
    ]
})
export class StudentRecordsComponent implements OnInit {
    @Input() studentId?: number;
    records: StudentRecord[] = [];
    filteredRecords: StudentRecord[] = [];
    isCreating = false;
    isLoading = false;
    showForm = false;
    recordForm: FormGroup;
    selectedFilter: string = 'all';

    recordTypes: RecordType[] = [
        { value: 'conducta', label: 'Conducta', icon: 'warning', color: 'warn' },
        { value: 'tutoría', label: 'Tutoría', icon: 'school', color: 'primary' },
        { value: 'médico', label: 'Médico', icon: 'medical_services', color: 'accent' },
        { value: 'cognitivo', label: 'Cognitivo', icon: 'psychology', color: 'primary' },
        { value: 'familiar', label: 'Familiar', icon: 'family_restroom', color: 'primary' },
        { value: 'académico', label: 'Académico', icon: 'menu_book', color: 'primary' }
    ];

    constructor(
        private recordsService: StudentRecordsService,
        private route: ActivatedRoute,
        private router: Router,
        private notificationService: NotificationService,
        private fb: FormBuilder
    ) {
        this.recordForm = this.fb.group({
            title: ['', Validators.required],
            type: ['', Validators.required],
            description: ['', [Validators.required, Validators.minLength(10)]],
            date: [new Date(), Validators.required]
        });
    }

    ngOnInit() {
        if (!this.studentId) {
            const id = this.route.snapshot.paramMap.get('id');
            if (id) {
                this.studentId = +id;
            }
        }

        if (this.studentId) {
            this.loadRecords();
        }
    }

    loadRecords() {
        if (this.studentId) {
            this.isLoading = true;
            this.recordsService.getByStudent(this.studentId).subscribe({
                next: (data) => {
                    this.records = data.sort((a, b) =>
                        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                    );
                    this.filteredRecords = [...this.records];
                    this.isLoading = false;
                },
                error: (err) => {
                    console.error('Error loading records:', err);
                    this.notificationService.error('Error al cargar los registros');
                    this.isLoading = false;
                }
            });
        }
    }

    toggleForm() {
        this.showForm = !this.showForm;
        if (!this.showForm) {
            this.recordForm.reset({ date: new Date() });
        }
    }

    createRecord() {
        if (this.recordForm.valid && this.studentId) {
            this.isCreating = true;
            const newRecord = {
                studentId: this.studentId,
                contextId: 1,
                ...this.recordForm.value
            };

            // Usar el método estándar que funciona
            this.recordsService.create(newRecord).subscribe({
                next: (record) => {
                    this.notificationService.success('Registro creado exitosamente');
                    this.records.unshift(record);
                    this.applyFilter(this.selectedFilter);
                    this.recordForm.reset({ date: new Date() });
                    this.isCreating = false;
                    this.showForm = false;
                },
                error: (err) => {
                    console.error('Error creating record:', err);
                    this.notificationService.error('Error al crear el registro');
                    this.isCreating = false;
                }
            });
        }
    }

    downloadPdf(record: StudentRecord) {
        // Placeholder for downloading PDF
        console.log('Downloading PDF for record:', record.id);
        this.notificationService.info('Descargando expediente PDF...');
        // TODO: Implement actual PDF download logic connecting to Files API
    }

    deleteRecord(record: StudentRecord) {
        if (confirm('¿Estás seguro de eliminar este registro? Esta acción no se puede deshacer.')) {
            this.recordsService.delete(record.id).subscribe({
                next: () => {
                    this.notificationService.success('Registro eliminado');
                    this.records = this.records.filter(r => r.id !== record.id);
                    this.applyFilter(this.selectedFilter);
                },
                error: () => this.notificationService.error('Error al eliminar registro')
            });
        }
    }

    applyFilter(type: string) {
        this.selectedFilter = type;
        if (type === 'all') {
            this.filteredRecords = [...this.records];
        } else {
            this.filteredRecords = this.records.filter(r => r.type === type);
        }
    }

    getRecordTypeInfo(type: string): RecordType {
        return this.recordTypes.find(rt => rt.value === type) || this.recordTypes[0];
    }

    getRecordCountByType(type: string): number {
        return this.records.filter(r => r.type === type).length;
    }

    goBack() {
        this.router.navigate(['/students']);
    }
}
