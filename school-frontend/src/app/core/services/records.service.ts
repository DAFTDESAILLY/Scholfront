import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StudentRecord, CreateStudentRecord } from '../models/student-record.model';


@Injectable({
    providedIn: 'root'
})
export class StudentRecordsService {
    private apiUrl = `${environment.apiUrl}/student-records`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<StudentRecord[]> {
        return this.http.get<StudentRecord[]>(this.apiUrl);
    }

    getByStudent(studentId: number): Observable<StudentRecord[]> {
        return this.http.get<StudentRecord[]>(`${this.apiUrl}?studentId=${studentId}`);
    }

    create(record: CreateStudentRecord): Observable<StudentRecord> {
        return this.http.post<StudentRecord>(this.apiUrl, record);
    }

    createWithDocument(record: CreateStudentRecord, studentName: string): Observable<StudentRecord> {
        return this.http.post<StudentRecord>(`${this.apiUrl}/with-document`, {
            ...record,
            studentName
        });
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    generateDocument(recordId: number): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/${recordId}/document`, {
            responseType: 'blob'
        });
    }
}

