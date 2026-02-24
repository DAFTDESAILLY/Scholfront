# Implementación Backend: Expediente del Alumno con Generación de Documentos

## Objetivo
Crear un endpoint que al guardar un registro del expediente del alumno, automáticamente genere un documento Word (.docx) y lo guarde en la carpeta "Documentos Administrativos" del módulo de registros.

## Requisitos
- NestJS
- TypeORM
- officegen o docxtemplater (para generar documentos Word)
- Relación con el módulo de archivos existente

## 1. Instalar dependencias

```bash
npm install officegen
npm install --save-dev @types/node
```

## 2. Crear servicio de generación de documentos

**Archivo**: `src/student-records/document-generator.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import * as officegen from 'officegen';
import { createWriteStream } from 'fs';
import { promisify } from 'util';
import { pipeline } from 'stream';
import { join } from 'path';
import * as fs from 'fs/promises';

const pipelineAsync = promisify(pipeline);

@Injectable()
export class DocumentGeneratorService {
  async generateRecordDocument(data: {
    studentName: string;
    recordType: string;
    description: string;
    date: Date;
    recordId: number;
  }): Promise<string> {
    const docx = officegen('docx');
    
    // Configurar el documento
    docx.setDocTitle('Expediente del Alumno');
    docx.setDocSubject('Registro de expediente');
    
    // Título
    const title = docx.createP({ align: 'center' });
    title.addText('EXPEDIENTE DEL ALUMNO', { 
      bold: true, 
      font_size: 16,
      color: '2d3748'
    });
    
    docx.createP(); // Espacio
    
    // Información del alumno
    const studentInfo = docx.createP();
    studentInfo.addText('Alumno: ', { bold: true });
    studentInfo.addText(data.studentName);
    
    // Tipo de registro
    const typeInfo = docx.createP();
    typeInfo.addText('Tipo de Registro: ', { bold: true });
    typeInfo.addText(this.translateType(data.recordType));
    
    // Fecha
    const dateInfo = docx.createP();
    dateInfo.addText('Fecha: ', { bold: true });
    dateInfo.addText(new Date(data.date).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }));
    
    docx.createP(); // Espacio
    
    // Descripción
    const descTitle = docx.createP();
    descTitle.addText('Descripción:', { bold: true, font_size: 12 });
    
    const description = docx.createP();
    description.addText(data.description, { font_size: 11 });
    
    docx.createP(); // Espacio
    docx.createP(); // Espacio
    
    // Firma
    const signature = docx.createP({ align: 'center' });
    signature.addText('_________________________', { color: '999999' });
    
    const signatureLabel = docx.createP({ align: 'center' });
    signatureLabel.addText('Firma del Docente', { font_size: 10, color: '666666' });
    
    // Generar archivo temporal
    const tempDir = join(process.cwd(), 'temp');
    await fs.mkdir(tempDir, { recursive: true });
    
    const fileName = `expediente_${data.recordId}_${Date.now()}.docx`;
    const filePath = join(tempDir, fileName);
    
    const output = createWriteStream(filePath);
    
    await new Promise((resolve, reject) => {
      docx.generate(output);
      output.on('finish', resolve);
      output.on('error', reject);
    });
    
    return filePath;
  }
  
  private translateType(type: string): string {
    const translations = {
      'conducta': 'Conducta',
      'tutoría': 'Tutoría',
      'médico': 'Médico',
      'cognitivo': 'Cognitivo',
      'familiar': 'Familiar',
      'académico': 'Académico'
    };
    return translations[type] || type;
  }
}
```

## 3. Actualizar el servicio de Student Records

**Archivo**: `src/student-records/student-records.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StudentRecord } from './entities/student-record.entity';
import { CreateStudentRecordDto } from './dto/create-student-record.dto';
import { DocumentGeneratorService } from './document-generator.service';
import { FilesService } from '../files/files.service';
import * as fs from 'fs/promises';

@Injectable()
export class StudentRecordsService {
  constructor(
    @InjectRepository(StudentRecord)
    private readonly recordRepository: Repository<StudentRecord>,
    private readonly documentGenerator: DocumentGeneratorService,
    private readonly filesService: FilesService,
  ) {}

  async create(createDto: CreateStudentRecordDto): Promise<StudentRecord> {
    const record = this.recordRepository.create(createDto);
    return await this.recordRepository.save(record);
  }

  async createWithDocument(
    createDto: CreateStudentRecordDto & { studentName: string },
    userId: number
  ): Promise<StudentRecord> {
    // 1. Crear el registro
    const record = await this.create(createDto);
    
    try {
      // 2. Generar el documento Word
      const filePath = await this.documentGenerator.generateRecordDocument({
        studentName: createDto.studentName,
        recordType: createDto.type,
        description: createDto.description,
        date: createDto.date || new Date(),
        recordId: record.id
      });
      
      // 3. Leer el archivo generado
      const fileBuffer = await fs.readFile(filePath);
      const fileName = `Expediente_${createDto.studentName}_${record.id}.docx`;
      
      // 4. Guardar en el módulo de archivos con categoría "Documentos Administrativos"
      await this.filesService.uploadFromBuffer({
        buffer: fileBuffer,
        originalname: fileName,
        mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        size: fileBuffer.length,
        userId: userId,
        category: 'Documentos Administrativos',
        metadata: {
          recordId: record.id,
          studentId: createDto.studentId,
          recordType: createDto.type
        }
      });
      
      // 5. Eliminar archivo temporal
      await fs.unlink(filePath);
      
    } catch (error) {
      console.error('Error generando documento:', error);
      // El registro ya fue creado, continuar aunque falle el documento
    }
    
    return record;
  }

  async findByStudent(studentId: number): Promise<StudentRecord[]> {
    return await this.recordRepository.find({
      where: { studentId },
      order: { createdAt: 'DESC' }
    });
  }

  async findAll(): Promise<StudentRecord[]> {
    return await this.recordRepository.find({
      order: { createdAt: 'DESC' }
    });
  }

  async remove(id: number): Promise<void> {
    await this.recordRepository.delete(id);
  }
}
```

## 4. Actualizar el controlador

**Archivo**: `src/student-records/student-records.controller.ts`

```typescript
import { Controller, Get, Post, Body, Param, Delete, Query, Request } from '@nestjs/common';
import { StudentRecordsService } from './student-records.service';
import { CreateStudentRecordDto } from './dto/create-student-record.dto';

@Controller('student-records')
export class StudentRecordsController {
  constructor(private readonly recordsService: StudentRecordsService) {}

  @Post()
  create(@Body() createDto: CreateStudentRecordDto) {
    return this.recordsService.create(createDto);
  }

  @Post('with-document')
  createWithDocument(
    @Body() createDto: CreateStudentRecordDto & { studentName: string },
    @Request() req
  ) {
    const userId = req.user?.id || 1; // Obtener del token JWT
    return this.recordsService.createWithDocument(createDto, userId);
  }

  @Get()
  findAll(@Query('studentId') studentId?: string) {
    if (studentId) {
      return this.recordsService.findByStudent(+studentId);
    }
    return this.recordsService.findAll();
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.recordsService.remove(+id);
  }
}
```

## 5. Actualizar el servicio de Files para soportar upload desde buffer

**Archivo**: `src/files/files.service.ts`

Agregar este método:

```typescript
async uploadFromBuffer(data: {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
  userId: number;
  category?: string;
  metadata?: any;
}): Promise<SchoolFile> {
  const uploadDir = join(process.cwd(), 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });
  
  const fileExt = extname(data.originalname);
  const fileName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${fileExt}`;
  const filePath = join(uploadDir, fileName);
  
  await fs.writeFile(filePath, data.buffer);
  
  const file = this.fileRepository.create({
    originalName: data.originalname,
    fileName: fileName,
    filePath: filePath,
    mimeType: data.mimetype,
    size: data.size,
    userId: data.userId,
    category: data.category || 'Documentos Administrativos',
    metadata: data.metadata
  });
  
  return await this.fileRepository.save(file);
}
```

## 6. Actualizar el módulo

**Archivo**: `src/student-records/student-records.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentRecordsController } from './student-records.controller';
import { StudentRecordsService } from './student-records.service';
import { DocumentGeneratorService } from './document-generator.service';
import { StudentRecord } from './entities/student-record.entity';
import { FilesModule } from '../files/files.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([StudentRecord]),
    FilesModule
  ],
  controllers: [StudentRecordsController],
  providers: [StudentRecordsService, DocumentGeneratorService],
  exports: [StudentRecordsService]
})
export class StudentRecordsModule {}
```

## 7. Actualizar la entidad File si es necesario

**Archivo**: `src/files/entities/file.entity.ts`

Asegurar que tiene el campo category:

```typescript
@Column({ nullable: true })
category: string;

@Column('json', { nullable: true })
metadata: any;
```

## Flujo de Funcionamiento

1. El usuario crea un registro de expediente desde el frontend
2. El frontend llama al endpoint `/student-records/with-document`
3. El backend:
   - Guarda el registro en la base de datos
   - Genera un documento Word con la información
   - Guarda el documento en el módulo de archivos con categoría "Documentos Administrativos"
   - Elimina el archivo temporal
4. El usuario puede ver el documento generado en la sección Registros > Documentos Administrativos

## Ventajas de esta implementación (Principio KISS)

- ✅ Todo ocurre en una sola llamada
- ✅ El documento se genera automáticamente
- ✅ Se guarda en la ubicación correcta
- ✅ Si falla la generación del documento, el registro se mantiene
- ✅ Formato estándar de documento profesional
- ✅ No requiere intervención manual del usuario

## Pruebas

Para probar desde el frontend:
1. Ir a un perfil de alumno
2. Pestaña "Expediente"
3. Crear un nuevo registro
4. Verificar que aparece el mensaje de éxito
5. Ir a Registros > Documentos Administrativos
6. Buscar el archivo generado
