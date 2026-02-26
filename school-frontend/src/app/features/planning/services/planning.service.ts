import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Planning, PlanningFilter } from '../models/planning.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PlanningService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/plannings`;

    private planningsSubject = new BehaviorSubject<Planning[]>([]);
    public plannings$ = this.planningsSubject.asObservable();

    private savingSubject = new BehaviorSubject<boolean>(false);
    public saving$ = this.savingSubject.asObservable();

    getAll(filters?: PlanningFilter): Observable<Planning[]> {
        let params = new HttpParams();

        if (filters?.fecha_inicio) {
            params = params.set('fecha_inicio', filters.fecha_inicio);
        }
        if (filters?.fecha_fin) {
            params = params.set('fecha_fin', filters.fecha_fin);
        }
        if (filters?.materia_id) {
            params = params.set('materia_id', filters.materia_id.toString());
        }
        if (filters?.search) {
            params = params.set('search', filters.search);
        }

        return this.http.get<Planning[]>(this.apiUrl, { params }).pipe(
            tap((plannings) => this.planningsSubject.next(plannings))
        );
    }

    getOne(id: number): Observable<Planning> {
        return this.http.get<Planning>(`${this.apiUrl}/${id}`);
    }

    create(planning: Planning): Observable<Planning> {
        this.savingSubject.next(true);
        return this.http.post<Planning>(this.apiUrl, planning).pipe(
            tap(() => this.savingSubject.next(false))
        );
    }

    update(id: number, planning: Partial<Planning>): Observable<Planning> {
        this.savingSubject.next(true);
        return this.http.put<Planning>(`${this.apiUrl}/${id}`, planning).pipe(
            tap(() => this.savingSubject.next(false))
        );
    }

    delete(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }

    exportPdf(id: number): void {
        this.http.get(`${this.apiUrl}/${id}/export/pdf`, { responseType: 'blob', observe: 'response' }).subscribe(response => {
            const filename = this.getFilenameFromHeaders(response.headers) || `Planeacion_${id}.pdf`;
            this.downloadBlob(response.body as Blob, filename);
        });
    }

    exportDocx(id: number): void {
        this.http.get(`${this.apiUrl}/${id}/export/docx`, { responseType: 'blob', observe: 'response' }).subscribe(response => {
            const filename = this.getFilenameFromHeaders(response.headers) || `Planeacion_${id}.docx`;
            this.downloadBlob(response.body as Blob, filename);
        });
    }

    private getFilenameFromHeaders(headers: any): string | null {
        const contentDisposition = headers.get('content-disposition');
        if (contentDisposition && contentDisposition.indexOf('filename=') !== -1) {
            const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
            const matches = filenameRegex.exec(contentDisposition);
            if (matches != null && matches[1]) {
                return matches[1].replace(/['"]/g, '');
            }
        }
        return null;
    }

    private downloadBlob(blob: Blob, filename: string): void {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }
}
