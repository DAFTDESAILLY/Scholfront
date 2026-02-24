import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SchoolFile, Folder } from '../models/school-file.model';

interface UploadResponse {
    message: string;
    file: SchoolFile;
}

@Injectable({
    providedIn: 'root'
})
export class FilesService {
    private apiUrl = `${environment.apiUrl}/files`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<SchoolFile[]> {
        return this.http.get<SchoolFile[]>(this.apiUrl);
    }

    getById(id: number): Observable<SchoolFile> {
        return this.http.get<SchoolFile>(`${this.apiUrl}/${id}`);
    }

    upload(file: File, folderId?: number | null, reportProgress: boolean = false): Observable<UploadResponse | HttpEvent<UploadResponse>> {
        const formData = new FormData();
        formData.append('file', file);
        if (folderId) {
            formData.append('folderId', folderId.toString());
        }

        if (reportProgress) {
            return this.http.post<UploadResponse>(`${this.apiUrl}/upload`, formData, {
                reportProgress: true,
                observe: 'events'
            });
        }

        return this.http.post<UploadResponse>(`${this.apiUrl}/upload`, formData);
    }

    download(id: number): Observable<Blob> {
        console.log('🔽 Iniciando descarga desde:', `${this.apiUrl}/${id}/download`);

        return this.http.get(`${this.apiUrl}/${id}/download`, {
            responseType: 'blob',
            observe: 'response'
        }).pipe(
            map(response => {
                console.log('📦 Respuesta recibida:', {
                    status: response.status,
                    headers: response.headers.keys(),
                    contentType: response.headers.get('content-type'),
                    contentLength: response.headers.get('content-length')
                });

                if (!response.body) {
                    throw new Error('No se recibió contenido del archivo');
                }

                return response.body;
            })
        );
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    // --- FOLDERS ---
    getFolders(): Observable<Folder[]> {
        return this.http.get<Folder[]>(`${this.apiUrl}/folders`);
    }

    createFolder(folder: Partial<Folder>): Observable<Folder> {
        return this.http.post<Folder>(`${this.apiUrl}/folders`, folder);
    }

    deleteFolder(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/folders/${id}`);
    }
}
