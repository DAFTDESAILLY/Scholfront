import { Component, OnInit, ViewChild, ElementRef, Inject, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialogModule, MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatBadgeModule } from '@angular/material/badge';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FilesService } from '../../../core/services/files.service';
import { SchoolFile, Folder } from '../../../core/models/school-file.model';
import { NotificationService } from '../../../core/services/notification.service';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-file-management',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatFormFieldModule,
        MatInputModule,
        MatChipsModule,
        MatTooltipModule,
        MatMenuModule,
        MatProgressBarModule,
        MatDialogModule,
        MatDividerModule,
        MatBadgeModule,
        FormsModule
    ],
    templateUrl: './file-management.component.html',
    styleUrls: ['./file-management.component.scss']
})
export class FileManagementComponent implements OnInit {
    @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

    dataSource = new MatTableDataSource<SchoolFile>([]);
    displayedColumns: string[] = ['icon', 'name', 'type', 'size', 'date', 'uploadedBy', 'actions'];

    folders: Folder[] = [];
    currentFolderId: number | null = null;
    currentFolderName: string = 'Raíz';
    breadcrumbs: { id: number | null, name: string }[] = [{ id: null, name: 'Raíz' }];

    isLoading = false;
    isUploading = false;
    uploadProgress = 0;
    selectedFile: File | null = null;
    searchTerm = '';
    newFolderName: string = '';
    showNewFolderInput: boolean = false;

    fileTypeIcons: { [key: string]: string } = {
        'pdf': 'picture_as_pdf',
        'doc': 'description',
        'docx': 'description',
        'xls': 'table_chart',
        'xlsx': 'table_chart',
        'ppt': 'slideshow',
        'pptx': 'slideshow',
        'jpg': 'image',
        'jpeg': 'image',
        'png': 'image',
        'gif': 'image',
        'zip': 'folder_zip',
        'rar': 'folder_zip',
        'default': 'insert_drive_file'
    };

    constructor(
        private filesService: FilesService,
        private notificationService: NotificationService,
        private dialog: MatDialog,
        private sanitizer: DomSanitizer
    ) { }

    ngOnInit() {
        this.loadFiles();
        this.loadFolders();
    }

    loadFiles() {
        this.isLoading = true;
        console.log('🔄 Cargando archivos desde el servidor...', 'Carpeta actual:', this.currentFolderId);

        this.filesService.getAll().subscribe({
            next: (data) => {
                console.log('📦 Datos recibidos del servidor:', data);
                console.log('📊 Total de archivos recibidos:', data.length);

                // Normalizar datos: convertir fileName a name si es necesario
                const normalizedFiles = data.map(file => ({
                    ...file,
                    name: file.name || file.fileName || 'Sin nombre',
                    uploadedBy: file.uploadedBy || file.userId || 0,
                    folderId: file.folderId ?? null, // Asegurar que sea null si no está definido
                    createdAt: new Date(file.createdAt),
                    url: file.url || `/files/${file.id}/download`
                }));

                // Filtrar archivos según la carpeta actual
                const filteredFiles = normalizedFiles.filter(file => {
                    // Si no hay carpeta seleccionada, mostrar solo archivos sin carpeta
                    if (this.currentFolderId === null) {
                        return file.folderId === null || file.folderId === undefined;
                    }
                    // Si hay carpeta seleccionada, mostrar solo archivos de esa carpeta
                    return file.folderId === this.currentFolderId;
                });

                console.log('✅ Archivos filtrados para carpeta actual:', filteredFiles.length);

                if (filteredFiles.length > 0) {
                    console.log('📋 Lista de archivos:', filteredFiles.map(f => ({
                        id: f.id,
                        name: f.name,
                        type: f.type,
                        size: f.size,
                        folderId: f.folderId
                    })));
                }

                this.dataSource.data = filteredFiles.sort((a, b) =>
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                )

                // Actualizar el conteo de archivos en las carpetas
                this.updateFolderCounts(normalizedFiles);

                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading files:', err);
                // Si hay error de conexión, mostrar datos de ejemplo para desarrollo
                if (err.status === 0 || err.status === 404) {
                    this.loadMockData();
                    this.notificationService.error('Modo demo: usando datos de ejemplo');
                } else {
                    this.notificationService.error('Error al cargar los archivos');
                }
                this.isLoading = false;
            }
        });
    }

    loadMockData() {
        // Datos de ejemplo para desarrollo cuando no hay backend
        const mockFiles: SchoolFile[] = [
            {
                id: 1,
                name: 'Reglamento_Escolar_2026.pdf',
                type: 'pdf',
                size: 2457600, // 2.4 MB
                url: '#',
                uploadedBy: 1,
                createdAt: new Date('2026-02-20')
            },
            {
                id: 2,
                name: 'Lista_Estudiantes.xlsx',
                type: 'xlsx',
                size: 524288, // 512 KB
                url: '#',
                uploadedBy: 2,
                createdAt: new Date('2026-02-15')
            },
            {
                id: 3,
                name: 'Calendario_Academico.docx',
                type: 'docx',
                size: 1048576, // 1 MB
                url: '#',
                uploadedBy: 1,
                createdAt: new Date('2026-02-10')
            },
            {
                id: 4,
                name: 'Logo_Escuela.png',
                type: 'png',
                size: 204800, // 200 KB
                url: '#',
                uploadedBy: 3,
                createdAt: new Date('2026-02-05')
            },
            {
                id: 5,
                name: 'Documentos_Oficiales.zip',
                type: 'zip',
                size: 5242880, // 5 MB
                url: '#',
                uploadedBy: 1,
                createdAt: new Date('2026-02-01')
            }
        ];
        this.dataSource.data = mockFiles;
    }

    applyFilter(event: Event) {
        const filterValue = (event.target as HTMLInputElement).value;
        this.dataSource.filter = filterValue.trim().toLowerCase();
    }

    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
            this.selectedFile = input.files[0];
            this.uploadFile();
        }
    }

    triggerFileInput() {
        this.fileInput.nativeElement.click();
    }

    uploadFile() {
        if (!this.selectedFile) return;

        const maxSize = 10 * 1024 * 1024; // 10MB
        if (this.selectedFile.size > maxSize) {
            this.notificationService.error('El archivo es demasiado grande. Máximo 10MB');
            this.selectedFile = null;
            if (this.fileInput) {
                this.fileInput.nativeElement.value = '';
            }
            return;
        }

        this.isUploading = true;
        this.uploadProgress = 0;

        // Simulate upload progress
        const interval = setInterval(() => {
            this.uploadProgress += 10;
            if (this.uploadProgress >= 90) {
                clearInterval(interval);
            }
        }, 200);

        this.filesService.upload(this.selectedFile, this.currentFolderId).subscribe({
            next: (response: any) => {
                clearInterval(interval);
                this.uploadProgress = 100;

                console.log('✅ Archivo subido exitosamente. Respuesta del servidor:', response);

                // Verificar estructura de la respuesta
                if (response && response.file) {
                    console.log('📄 Archivo en respuesta:', response.file);
                    const newFile: SchoolFile = {
                        ...response.file,
                        name: response.file.name || response.file.fileName || 'Sin nombre',
                        uploadedBy: response.file.uploadedBy || response.file.userId || 0,
                        folderId: this.currentFolderId, // Asignar a la carpeta actual
                        createdAt: new Date(response.file.createdAt)
                    };
                    console.log('➕ Agregando archivo a la tabla:', newFile);
                    this.dataSource.data = [newFile, ...this.dataSource.data];
                } else {
                    console.warn('⚠️ Respuesta no contiene archivo:', response);
                }

                setTimeout(() => {
                    this.notificationService.success('Archivo subido exitosamente');
                    console.log('🔄 Recargando lista completa desde el servidor...');
                    // Recargar la lista completa para sincronizar con el servidor
                    this.loadFiles();
                    this.isUploading = false;
                    this.uploadProgress = 0;
                    this.selectedFile = null;
                    if (this.fileInput) {
                        this.fileInput.nativeElement.value = '';
                    }
                }, 500);
            },
            error: (err) => {
                clearInterval(interval);
                console.error('Error uploading file:', err);

                // Si es modo demo, simular la subida exitosa
                if (err.status === 0 || err.status === 404) {
                    this.uploadProgress = 100;
                    setTimeout(() => {
                        this.notificationService.success('Archivo agregado (modo demo)');
                        // Agregar archivo simulado a la lista
                        const mockFile: SchoolFile = {
                            id: Date.now(),
                            name: this.selectedFile!.name,
                            type: this.selectedFile!.name.split('.').pop() || 'file',
                            size: this.selectedFile!.size,
                            url: '#',
                            uploadedBy: 1,
                            createdAt: new Date()
                        };
                        this.dataSource.data = [mockFile, ...this.dataSource.data];
                        this.isUploading = false;
                        this.uploadProgress = 0;
                        this.selectedFile = null;
                        if (this.fileInput) {
                            this.fileInput.nativeElement.value = '';
                        }
                    }, 500);
                } else {
                    this.notificationService.error('Error al subir el archivo');
                    this.isUploading = false;
                    this.uploadProgress = 0;
                    this.selectedFile = null;
                    if (this.fileInput) {
                        this.fileInput.nativeElement.value = '';
                    }
                }
            }
        });
    }

    downloadFile(file: SchoolFile) {
        // Validar que el archivo tenga URL
        if (!file.url || file.url === '#') {
            this.notificationService.info('Archivo de ejemplo - No disponible para descarga');
            return;
        }

        // Obtener el nombre del archivo de forma segura
        const fileName = file.name || file.fileName || 'archivo_descargado';

        console.log('📥 Descargando archivo:', {
            id: file.id,
            name: fileName,
            url: file.url,
            type: file.type
        });

        // Siempre usar el servicio de descarga con el ID del archivo
        // El backend manejará la descarga correctamente
        this.filesService.download(file.id).subscribe({
            next: (blob) => {
                console.log('✅ Blob recibido:', {
                    size: blob.size,
                    type: blob.type,
                    fileName: fileName
                });

                // Validar que el blob tenga contenido
                if (blob.size === 0) {
                    console.error('❌ El archivo está vacío');
                    this.notificationService.error('El archivo está vacío');
                    return;
                }

                // Crear URL temporal del blob
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = fileName;
                link.style.display = 'none';

                // Forzar descarga
                document.body.appendChild(link);
                link.click();

                // Limpiar después de un breve delay
                setTimeout(() => {
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(url);
                }, 100);

                this.notificationService.success(`Archivo "${fileName}" descargado exitosamente`);
            },
            error: (err) => {
                console.error('❌ Error downloading file:', err);
                console.error('Error details:', {
                    status: err.status,
                    statusText: err.statusText,
                    message: err.message,
                    url: err.url
                });

                // Intentar descarga directa como fallback
                console.log('🔄 Intentando descarga directa como fallback...');
                this.downloadFileDirect(file, fileName);
            }
        });
    }

    // Método alternativo de descarga directa
    downloadFileDirect(file: SchoolFile, fileName: string) {
        // Construir URL completa
        let downloadUrl = file.url;

        if (!downloadUrl.startsWith('http')) {
            // Si la URL es relativa, construir URL completa
            downloadUrl = `${environment.apiUrl}${file.url}`;
        }

        console.log('📥 Descarga directa desde:', downloadUrl);

        // Crear un link temporal y forzar descarga
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = fileName;
        link.target = '_blank';
        link.style.display = 'none';

        document.body.appendChild(link);
        link.click();

        setTimeout(() => {
            document.body.removeChild(link);
        }, 100);

        this.notificationService.info('Iniciando descarga del archivo...');
    }

    deleteFile(file: SchoolFile) {
        const fileName = file.name || file.fileName || 'este archivo';

        if (confirm(`¿Estás seguro de eliminar "${fileName}"? Esta acción no se puede deshacer.`)) {
            // Si es un archivo de ejemplo, solo eliminarlo del array local
            if (!file.url || file.url === '#') {
                this.notificationService.success('Archivo eliminado (modo demo)');
                this.dataSource.data = this.dataSource.data.filter(f => f.id !== file.id);
                return;
            }

            // Si es un archivo real, llamar al servicio
            this.filesService.delete(file.id).subscribe({
                next: () => {
                    this.notificationService.success('Archivo eliminado');
                    this.dataSource.data = this.dataSource.data.filter(f => f.id !== file.id);
                },
                error: (err) => {
                    console.error('Error deleting file:', err);
                    this.notificationService.error('Error al eliminar el archivo');
                }
            });
        }
    }

    getFileIcon(fileName: string): string {
        if (!fileName) {
            return this.fileTypeIcons['default'];
        }
        const extension = fileName.split('.').pop()?.toLowerCase() || '';
        return this.fileTypeIcons[extension] || this.fileTypeIcons['default'];
    }

    formatFileSize(bytes: number): string {
        if (!bytes || bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    }

    getFileTypeChipColor(type: string): string {
        if (!type) return 'default';
        const colors: { [key: string]: string } = {
            'pdf': 'warn',
            'doc': 'primary',
            'docx': 'primary',
            'xls': 'accent',
            'xlsx': 'accent',
            'image': 'primary'
        };
        return colors[type] || 'default';
    }

    // === MÉTODOS DE CARPETAS ===
    loadFolders() {
        this.filesService.getFolders().subscribe({
            next: (folders) => {
                this.folders = folders;
            },
            error: (err) => {
                console.error('Error loading folders:', err);
                // Fallback mock en caso de error
                this.folders = [
                    { id: 1, name: 'Documentos Administrativos', parentId: null, userId: 1, createdAt: new Date() },
                    { id: 2, name: 'Material Educativo', parentId: null, userId: 1, createdAt: new Date() }
                ];
            }
        });
    }

    // Obtener carpetas de la carpeta actual (solo hijos directos)
    getCurrentFolders(): Folder[] {
        return this.folders.filter(folder => folder.parentId === this.currentFolderId);
    }

    // Actualizar el conteo de archivos en cada carpeta
    updateFolderCounts(allFiles: SchoolFile[]) {
        this.folders.forEach(folder => {
            folder.filesCount = allFiles.filter(file => file.folderId === folder.id).length;
        });
    }

    openFolder(folder: Folder) {
        this.currentFolderId = folder.id;
        this.currentFolderName = folder.name;
        this.breadcrumbs.push({ id: folder.id, name: folder.name });
        this.loadFiles();
    }

    navigateToFolder(folderId: number | null) {
        const index = this.breadcrumbs.findIndex(b => b.id === folderId);
        if (index !== -1) {
            this.breadcrumbs = this.breadcrumbs.slice(0, index + 1);
            this.currentFolderId = folderId;
            this.currentFolderName = this.breadcrumbs[index].name;
            this.loadFiles();
        }
    }

    toggleNewFolderInput() {
        this.showNewFolderInput = !this.showNewFolderInput;
        this.newFolderName = '';
    }

    createFolder() {
        if (!this.newFolderName.trim()) {
            this.notificationService.error('Por favor ingresa un nombre para la carpeta');
            return;
        }

        const folderData: Partial<Folder> = {
            name: this.newFolderName.trim(),
            parentId: this.currentFolderId
        };

        this.filesService.createFolder(folderData).subscribe({
            next: (newFolder) => {
                this.folders.push({ ...newFolder, filesCount: 0 });
                this.notificationService.success(`Carpeta "${newFolder.name}" creada exitosamente`);
                this.showNewFolderInput = false;
                this.newFolderName = '';
            },
            error: (err) => {
                console.error('Error creating folder:', err);
                this.notificationService.error('Error al crear la carpeta');
            }
        });
    }

    deleteFolder(folder: Folder) {
        if (['Documentos Administrativos', 'Material Educativo'].includes(folder.name)) {
            this.notificationService.error('No se pueden eliminar las carpetas principales del sistema');
            return;
        }

        if (confirm(`¿Estás seguro de eliminar la carpeta "${folder.name}"?`)) {
            this.filesService.deleteFolder(folder.id).subscribe({
                next: () => {
                    this.folders = this.folders.filter(f => f.id !== folder.id);
                    this.notificationService.success('Carpeta eliminada');
                },
                error: (err) => {
                    console.error('Error deleting folder:', err);
                    this.notificationService.error('Error al eliminar la carpeta');
                }
            });
        }
    }

    // === MÉTODOS DE PREVISUALIZACIÓN ===
    isImageFile(file: SchoolFile): boolean {
        const name = file.name || file.fileName || '';
        const ext = name.split('.').pop()?.toLowerCase() || '';
        return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(ext);
    }

    isPdfFile(file: SchoolFile): boolean {
        const name = file.name || file.fileName || '';
        return name.toLowerCase().endsWith('.pdf');
    }

    canPreview(file: SchoolFile): boolean {
        return this.isImageFile(file) || this.isPdfFile(file);
    }

    previewFile(file: SchoolFile) {
        if (!this.canPreview(file)) {
            this.notificationService.info('Este tipo de archivo no se puede previsualizar');
            return;
        }

        console.log('👁️ Previsualizando archivo:', {
            id: file.id,
            name: file.name || file.fileName,
            url: file.url,
            type: file.type,
            isImage: this.isImageFile(file),
            isPdf: this.isPdfFile(file)
        });

        const dialogRef = this.dialog.open(FilePreviewDialogComponent, {
            width: '90vw',
            maxWidth: '1200px',
            height: '90vh',
            data: {
                file: file,
                isImage: this.isImageFile(file),
                isPdf: this.isPdfFile(file)
            }
        });
    }

    getFileMimeType(file: SchoolFile): string {
        const name = file.name || file.fileName || '';
        const ext = name.split('.').pop()?.toLowerCase() || '';

        const mimeTypes: { [key: string]: string } = {
            'pdf': 'application/pdf',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'gif': 'image/gif',
            'webp': 'image/webp',
            'bmp': 'image/bmp',
            'svg': 'image/svg+xml'
        };

        return mimeTypes[ext] || 'application/octet-stream';
    }
}

// === COMPONENTE DE DIÁLOGO DE PREVISUALIZACIÓN ===
@Component({
    selector: 'app-file-preview-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatTooltipModule
    ],
    template: `
        <div class="preview-dialog">
            <div class="preview-header">
                <h2 mat-dialog-title>
                    <mat-icon>{{data.isImage ? 'image' : 'picture_as_pdf'}}</mat-icon>
                    {{ data.file.name || data.file.fileName }}
                </h2>
                <button mat-icon-button mat-dialog-close matTooltip="Cerrar">
                    <mat-icon>close</mat-icon>
                </button>
            </div>
            
            <mat-dialog-content class="preview-content">
                <div class="loading-container" *ngIf="isLoading && !hasError">
                    <mat-spinner diameter="60"></mat-spinner>
                    <p>Cargando vista previa...</p>
                    <p class="debug-info">URL: {{ getFileUrl() }}</p>
                </div>

                <!-- Vista previa de imagen -->
                <div class="image-preview" *ngIf="data.isImage && !hasError && blobUrl">
                    <img [src]="blobUrl" 
                         [alt]="data.file.name || data.file.fileName" 
                         (load)="onImageLoad()"
                         (error)="onLoadError()"
                         [style.display]="isLoading ? 'none' : 'block'">
                </div>

                <!-- Vista previa de PDF -->
                <div class="pdf-preview" *ngIf="data.isPdf && !hasError && safeUrl" [class.pdf-loading]="isLoading">
                    <iframe [src]="safeUrl" 
                            frameborder="0"
                            (load)="onPdfLoad()"
                            (error)="onLoadError()">
                    </iframe>
                </div>

                <!-- Mensaje de error -->
                <div class="error-message" *ngIf="hasError">
                    <mat-icon color="warn">error_outline</mat-icon>
                    <h3>No se pudo cargar la vista previa</h3>
                    <p>El archivo podría estar dañado, no estar disponible o el servidor no está respondiendo.</p>
                    <div class="error-details">
                        <p><strong>Archivo:</strong> {{ data.file.name || data.file.fileName }}</p>
                        <p><strong>URL:</strong> {{ getFileUrl() }}</p>
                        <p><strong>Tipo:</strong> {{ data.isImage ? 'Imagen' : 'PDF' }}</p>
                    </div>
                    <button mat-raised-button color="primary" (click)="downloadFile()">
                        <mat-icon>download</mat-icon>
                        Intentar descargar
                    </button>
                </div>
            </mat-dialog-content>

            <mat-dialog-actions align="end">
                <button mat-button mat-dialog-close>Cerrar</button>
                <button mat-raised-button color="primary" (click)="downloadFile()" *ngIf="!hasError">
                    <mat-icon>download</mat-icon>
                    Descargar
                </button>
            </mat-dialog-actions>
        </div>
    `,
    styles: [`
        .preview-dialog {
            display: flex;
            flex-direction: column;
            height: 100%;
        }

        .preview-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 16px 24px;
            border-bottom: 1px solid rgba(0,0,0,0.12);

            h2 {
                display: flex;
                align-items: center;
                gap: 12px;
                margin: 0;
                font-size: 20px;
                font-weight: 500;

                mat-icon {
                    font-size: 28px;
                    width: 28px;
                    height: 28px;
                }
            }
        }

        .preview-content {
            flex: 1;
            padding: 0 !important;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f5f5f5;
        }

        .loading-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
            color: #666;

            .debug-info {
                font-size: 12px;
                color: #999;
                max-width: 600px;
                word-break: break-all;
                text-align: center;
            }
        }

        .image-preview {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;

            img {
                max-width: 100%;
                max-height: 100%;
                object-fit: contain;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }
        }

        .pdf-preview {
            width: 100%;
            height: 100%;

            iframe {
                width: 100%;
                height: 100%;
                border: none;
                opacity: 1;
                transition: opacity 0.3s ease;
            }

            &.pdf-loading {
                iframe {
                    opacity: 0;
                    pointer-events: none;
                }
            }
        }

        .error-message {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
            padding: 40px;
            text-align: center;

            mat-icon {
                font-size: 64px;
                width: 64px;
                height: 64px;
            }

            h3 {
                margin: 0;
                color: #333;
            }

            p {
                margin: 0;
                color: #666;
            }

            .error-details {
                background: #f5f5f5;
                padding: 16px;
                border-radius: 8px;
                margin: 8px 0;
                width: 100%;
                max-width: 600px;

                p {
                    margin: 4px 0;
                    font-size: 13px;
                    text-align: left;
                    word-break: break-all;

                    strong {
                        color: #333;
                    }
                }
            }
        }

        mat-dialog-actions {
            padding: 16px 24px;
            border-top: 1px solid rgba(0,0,0,0.12);
        }
    `]
})
export class FilePreviewDialogComponent implements OnDestroy {
    isLoading = true;
    hasError = false;
    blobUrl: string | null = null;
    safeUrl: SafeResourceUrl | null = null;
    private pdfLoaded = false; // ✅ Flag para evitar múltiples eventos de carga en PDF

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: { file: SchoolFile, isImage: boolean, isPdf: boolean },
        private sanitizer: DomSanitizer,
        private dialogRef: MatDialogRef<FilePreviewDialogComponent>,
        private filesService: FilesService,
        private cdr: ChangeDetectorRef
    ) {
        console.log('🖼️ Inicializando previsualización:', {
            fileName: this.data.file.name || this.data.file.fileName,
            url: this.data.file.url,
            isImage: this.data.isImage,
            isPdf: this.data.isPdf
        });

        // Cargar el archivo con autenticación y crear blob URL
        this.loadFileWithAuth();
    }

    ngOnDestroy() {
        // Limpiar blob URL cuando se cierre el diálogo
        if (this.blobUrl) {
            URL.revokeObjectURL(this.blobUrl);
        }
    }

    loadFileWithAuth() {
        if (!this.data.file.id) {
            console.error('❌ El archivo no tiene ID');
            this.hasError = true;
            this.isLoading = false;
            this.cdr.detectChanges();
            return;
        }

        console.log('📥 Descargando archivo con autenticación para previsualización...');

        this.filesService.download(this.data.file.id).subscribe({
            next: (blob) => {
                console.log('✅ Archivo descargado, creando blob URL:', {
                    size: blob.size,
                    type: blob.type
                });

                this.blobUrl = URL.createObjectURL(blob);
                this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.blobUrl);
                console.log('🔗 Blob URL creada:', this.blobUrl);
                this.cdr.detectChanges();
            },
            error: (error) => {
                console.error('❌ Error al descargar archivo para previsualización:', error);
                this.hasError = true;
                this.isLoading = false;
                this.cdr.detectChanges();
            }
        });
    }

    getFileUrl(): string {
        return this.blobUrl || '';
    }

    onImageLoad() {
        this.isLoading = false;
        console.log('✅ Imagen cargada exitosamente');
        this.cdr.detectChanges();
    }

    onPdfLoad() {
        // Prevenir múltiples llamadas del evento load del iframe
        if (this.pdfLoaded) {
            return;
        }

        this.pdfLoaded = true;
        this.isLoading = false;
        console.log('✅ PDF cargado exitosamente');
        // No llamar detectChanges para evitar parpadeo
    }

    onLoadError() {
        // Solo marcar error si ya tenemos la blob URL (error real de carga)
        // Ignorar errores iniciales cuando blobUrl aún no está lista
        if (this.blobUrl) {
            this.isLoading = false;
            this.hasError = true;
            console.error('❌ Error al cargar archivo para previsualización');
            this.cdr.detectChanges();
        }
    }

    downloadFile() {
        const url = this.getFileUrl();
        if (url) {
            console.log('📥 Descargando desde previsualización:', url);
            window.open(url, '_blank');
        } else {
            console.error('❌ No hay URL disponible para descargar');
        }
    }
}
