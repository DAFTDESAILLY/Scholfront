# Backend Implementation - Folders Support for File Management

## Overview
Implementación completa del sistema de carpetas jerárquicas para el módulo de gestión de archivos.

---

## 1. ENTITY: Folder Entity

**Archivo:** `backend/src/files/entities/folder.entity.ts`

```typescript
import { 
    Entity, 
    PrimaryGeneratedColumn, 
    Column, 
    CreateDateColumn, 
    UpdateDateColumn, 
    ManyToOne, 
    OneToMany,
    JoinColumn 
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { FileEntity } from './file.entity';

@Entity('folders')
export class FolderEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'name' })
    name: string;

    @Column({ name: 'parent_id', nullable: true })
    parentId: number | null;

    @ManyToOne(() => FolderEntity, { nullable: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'parent_id' })
    parent: FolderEntity;

    @OneToMany(() => FolderEntity, folder => folder.parent)
    children: FolderEntity[];

    @Column({ name: 'user_id' })
    userId: number;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @OneToMany(() => FileEntity, file => file.folder)
    files: FileEntity[];

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
```

---

## 2. ENTITY: Modificar File Entity

**Archivo:** `backend/src/files/entities/file.entity.ts` (ACTUALIZAR)

```typescript
import { 
    Entity, 
    PrimaryGeneratedColumn, 
    Column, 
    CreateDateColumn, 
    UpdateDateColumn, 
    ManyToOne, 
    JoinColumn 
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { FolderEntity } from './folder.entity';

@Entity('files')
export class FileEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'user_id' })
    userId: number;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({ name: 'student_id', nullable: true })
    studentId: number;

    @Column({ name: 'academic_period_id', nullable: true })
    academicPeriodId: number;

    // ✅ NUEVO: Agregar relación con carpeta
    @Column({ name: 'folder_id', nullable: true })
    folderId: number | null;

    @ManyToOne(() => FolderEntity, folder => folder.files, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'folder_id' })
    folder: FolderEntity;

    @Column({ name: 'file_name' })
    fileName: string;

    @Column({ name: 'storage_key' })
    storageKey: string;

    @Column({ name: 'file_type' })
    fileType: string;

    @Column({
        name: 'file_category',
        type: 'enum',
        enum: ['evidence', 'material', 'planning'],
    })
    fileCategory: 'evidence' | 'material' | 'planning';

    @Column({ nullable: true })
    note: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
```

---

## 3. DTO: Create Folder DTO

**Archivo:** `backend/src/files/dto/create-folder.dto.ts` (CREAR NUEVO)

```typescript
import { IsNotEmpty, IsString, IsOptional, IsNumber } from 'class-validator';

export class CreateFolderDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsOptional()
    @IsNumber()
    parentId?: number | null;

    @IsNotEmpty()
    @IsNumber()
    userId: number;
}
```

---

## 4. DTO: Update Folder DTO

**Archivo:** `backend/src/files/dto/update-folder.dto.ts` (CREAR NUEVO)

```typescript
import { PartialType } from '@nestjs/mapped-types';
import { CreateFolderDto } from './create-folder.dto';

export class UpdateFolderDto extends PartialType(CreateFolderDto) {}
```

---

## 5. DTO: Actualizar Create File DTO

**Archivo:** `backend/src/files/dto/create-file.dto.ts` (ACTUALIZAR)

```typescript
import { IsNotEmpty, IsString, IsOptional, IsNumber } from 'class-validator';

export class CreateFileDto {
    @IsNotEmpty()
    @IsString()
    fileName: string;

    @IsNotEmpty()
    @IsString()
    storageKey: string;

    @IsNotEmpty()
    @IsString()
    fileType: string;

    @IsNotEmpty()
    @IsString()
    fileCategory: 'evidence' | 'material' | 'planning';

    @IsNotEmpty()
    @IsNumber()
    userId: number;

    @IsOptional()
    @IsNumber()
    studentId?: number;

    @IsOptional()
    @IsNumber()
    academicPeriodId?: number;

    // ✅ NUEVO: Agregar folderId
    @IsOptional()
    @IsNumber()
    folderId?: number | null;

    @IsOptional()
    @IsString()
    note?: string;
}
```

---

## 6. SERVICE: Folders Service

**Archivo:** `backend/src/files/folders.service.ts` (CREAR NUEVO)

```typescript
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FolderEntity } from './entities/folder.entity';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';

@Injectable()
export class FoldersService {
    constructor(
        @InjectRepository(FolderEntity)
        private foldersRepository: Repository<FolderEntity>,
    ) {}

    /**
     * Crear una nueva carpeta
     */
    async create(createFolderDto: CreateFolderDto): Promise<FolderEntity> {
        // Validar que la carpeta padre existe si se especifica
        if (createFolderDto.parentId) {
            const parent = await this.foldersRepository.findOne({
                where: { id: createFolderDto.parentId }
            });
            
            if (!parent) {
                throw new NotFoundException(`Carpeta padre con ID ${createFolderDto.parentId} no encontrada`);
            }
        }

        const folder = this.foldersRepository.create(createFolderDto);
        return await this.foldersRepository.save(folder);
    }

    /**
     * Obtener todas las carpetas de un usuario
     */
    async findAllByUser(userId: number): Promise<FolderEntity[]> {
        return await this.foldersRepository.find({
            where: { userId },
            relations: ['files'],
            order: { createdAt: 'DESC' }
        });
    }

    /**
     * Obtener carpetas raíz de un usuario (sin padre)
     */
    async findRootFolders(userId: number): Promise<FolderEntity[]> {
        return await this.foldersRepository.find({
            where: { 
                userId,
                parentId: null 
            },
            relations: ['files'],
            order: { name: 'ASC' }
        });
    }

    /**
     * Obtener subcarpetas de una carpeta
     */
    async findSubfolders(folderId: number): Promise<FolderEntity[]> {
        return await this.foldersRepository.find({
            where: { parentId: folderId },
            relations: ['files'],
            order: { name: 'ASC' }
        });
    }

    /**
     * Obtener una carpeta por ID con sus archivos
     */
    async findOne(id: number): Promise<FolderEntity> {
        const folder = await this.foldersRepository.findOne({
            where: { id },
            relations: ['files', 'parent', 'children']
        });

        if (!folder) {
            throw new NotFoundException(`Carpeta con ID ${id} no encontrada`);
        }

        return folder;
    }

    /**
     * Actualizar una carpeta
     */
    async update(id: number, updateFolderDto: UpdateFolderDto): Promise<FolderEntity> {
        const folder = await this.findOne(id);

        // Validar que no se intente mover a una subcarpeta propia
        if (updateFolderDto.parentId) {
            const isDescendant = await this.isDescendant(id, updateFolderDto.parentId);
            if (isDescendant) {
                throw new BadRequestException('No se puede mover una carpeta a su propia subcarpeta');
            }
        }

        Object.assign(folder, updateFolderDto);
        return await this.foldersRepository.save(folder);
    }

    /**
     * Eliminar una carpeta
     * - Si tiene archivos, moverlos a la carpeta raíz (folderId = null)
     * - Si tiene subcarpetas, también moverlas a la carpeta raíz
     */
    async remove(id: number): Promise<{ message: string }> {
        const folder = await this.findOne(id);

        // Mover archivos a la raíz
        if (folder.files && folder.files.length > 0) {
            await this.foldersRepository.manager.query(
                'UPDATE files SET folder_id = NULL WHERE folder_id = ?',
                [id]
            );
        }

        // Mover subcarpetas a la raíz (actualizar parentId a null)
        if (folder.children && folder.children.length > 0) {
            await this.foldersRepository.update(
                { parentId: id },
                { parentId: null }
            );
        }

        await this.foldersRepository.remove(folder);
        return { message: `Carpeta ${folder.name} eliminada correctamente` };
    }

    /**
     * Verificar si folderId es descendiente de ancestorId
     * (para evitar ciclos en la jerarquía)
     */
    private async isDescendant(ancestorId: number, folderId: number): Promise<boolean> {
        if (ancestorId === folderId) {
            return true;
        }

        const folder = await this.foldersRepository.findOne({
            where: { id: folderId },
            relations: ['parent']
        });

        if (!folder || !folder.parent) {
            return false;
        }

        return this.isDescendant(ancestorId, folder.parent.id);
    }

    /**
     * Contar archivos en una carpeta
     */
    async countFiles(folderId: number): Promise<number> {
        const result = await this.foldersRepository.manager.query(
            'SELECT COUNT(*) as count FROM files WHERE folder_id = ?',
            [folderId]
        );
        return parseInt(result[0].count);
    }

    /**
     * Obtener ruta completa de una carpeta (breadcrumbs)
     */
    async getPath(folderId: number): Promise<FolderEntity[]> {
        const path: FolderEntity[] = [];
        let currentFolder = await this.findOne(folderId);

        while (currentFolder) {
            path.unshift(currentFolder);
            if (currentFolder.parentId) {
                currentFolder = await this.findOne(currentFolder.parentId);
            } else {
                break;
            }
        }

        return path;
    }
}
```

---

## 7. CONTROLLER: Folders Controller

**Archivo:** `backend/src/files/folders.controller.ts` (CREAR NUEVO)

```typescript
import { 
    Controller, 
    Get, 
    Post, 
    Body, 
    Patch, 
    Param, 
    Delete, 
    UseGuards,
    Request,
    Query,
    ParseIntPipe
} from '@nestjs/common';
import { FoldersService } from './folders.service';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';
// import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'; // Ajustar según tu implementación

@Controller('folders')
// @UseGuards(JwtAuthGuard) // Descomentar cuando tengas autenticación
export class FoldersController {
    constructor(private readonly foldersService: FoldersService) {}

    /**
     * POST /folders - Crear nueva carpeta
     */
    @Post()
    create(@Body() createFolderDto: CreateFolderDto, @Request() req?: any) {
        // Si tienes autenticación, usar: createFolderDto.userId = req.user.id;
        return this.foldersService.create(createFolderDto);
    }

    /**
     * GET /folders - Obtener todas las carpetas del usuario
     */
    @Get()
    findAll(@Query('userId', ParseIntPipe) userId: number) {
        return this.foldersService.findAllByUser(userId);
    }

    /**
     * GET /folders/root - Obtener carpetas raíz (sin padre)
     */
    @Get('root')
    findRootFolders(@Query('userId', ParseIntPipe) userId: number) {
        return this.foldersService.findRootFolders(userId);
    }

    /**
     * GET /folders/:id - Obtener una carpeta específica
     */
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.foldersService.findOne(id);
    }

    /**
     * GET /folders/:id/subfolders - Obtener subcarpetas
     */
    @Get(':id/subfolders')
    findSubfolders(@Param('id', ParseIntPipe) id: number) {
        return this.foldersService.findSubfolders(id);
    }

    /**
     * GET /folders/:id/path - Obtener ruta completa (breadcrumbs)
     */
    @Get(':id/path')
    getPath(@Param('id', ParseIntPipe) id: number) {
        return this.foldersService.getPath(id);
    }

    /**
     * GET /folders/:id/files-count - Contar archivos en carpeta
     */
    @Get(':id/files-count')
    countFiles(@Param('id', ParseIntPipe) id: number) {
        return this.foldersService.countFiles(id);
    }

    /**
     * PATCH /folders/:id - Actualizar carpeta
     */
    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number, 
        @Body() updateFolderDto: UpdateFolderDto
    ) {
        return this.foldersService.update(id, updateFolderDto);
    }

    /**
     * DELETE /folders/:id - Eliminar carpeta
     */
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.foldersService.remove(id);
    }
}
```

---

## 8. MODULE: Actualizar Files Module

**Archivo:** `backend/src/files/files.module.ts` (ACTUALIZAR)

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FilesService } from './files.service';
import { FilesController } from './files.controller';
import { FileEntity } from './entities/file.entity';
// ✅ NUEVO: Importar folder components
import { FolderEntity } from './entities/folder.entity';
import { FoldersService } from './folders.service';
import { FoldersController } from './folders.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FileEntity,
      FolderEntity // ✅ NUEVO
    ])
  ],
  controllers: [
    FilesController,
    FoldersController // ✅ NUEVO
  ],
  providers: [
    FilesService,
    FoldersService // ✅ NUEVO
  ],
  exports: [
    FilesService,
    FoldersService // ✅ NUEVO (para usar en otros módulos si es necesario)
  ]
})
export class FilesModule {}
```

---

## 9. MIGRATION: Database Migration Script

**Archivo:** `backend/src/migrations/XXXXXX-add-folders-support.ts` (crear con timestamp)

```typescript
import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class AddFoldersSupport1708700000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Crear tabla folders
        await queryRunner.createTable(
            new Table({
                name: 'folders',
                columns: [
                    {
                        name: 'id',
                        type: 'int',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                    },
                    {
                        name: 'name',
                        type: 'varchar',
                        length: '255',
                    },
                    {
                        name: 'parent_id',
                        type: 'int',
                        isNullable: true,
                    },
                    {
                        name: 'user_id',
                        type: 'int',
                    },
                    {
                        name: 'created_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'updated_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                        onUpdate: 'CURRENT_TIMESTAMP',
                    },
                ],
            }),
            true,
        );

        // 2. Agregar foreign key para parent_id (auto-referencia)
        await queryRunner.createForeignKey(
            'folders',
            new TableForeignKey({
                columnNames: ['parent_id'],
                referencedColumnNames: ['id'],
                referencedTableName: 'folders',
                onDelete: 'CASCADE',
            }),
        );

        // 3. Agregar foreign key para user_id
        await queryRunner.createForeignKey(
            'folders',
            new TableForeignKey({
                columnNames: ['user_id'],
                referencedColumnNames: ['id'],
                referencedTableName: 'users',
                onDelete: 'CASCADE',
            }),
        );

        // 4. Agregar columna folder_id a tabla files
        await queryRunner.query(`
            ALTER TABLE files 
            ADD COLUMN folder_id INT NULL
        `);

        // 5. Agregar foreign key de files a folders
        await queryRunner.createForeignKey(
            'files',
            new TableForeignKey({
                columnNames: ['folder_id'],
                referencedColumnNames: ['id'],
                referencedTableName: 'folders',
                onDelete: 'SET NULL',
            }),
        );

        // 6. Crear índices para mejorar performance
        await queryRunner.query(`
            CREATE INDEX idx_folders_parent_id ON folders(parent_id)
        `);
        
        await queryRunner.query(`
            CREATE INDEX idx_folders_user_id ON folders(user_id)
        `);
        
        await queryRunner.query(`
            CREATE INDEX idx_files_folder_id ON files(folder_id)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Eliminar en orden inverso
        const filesTable = await queryRunner.getTable('files');
        const folderIdFK = filesTable?.foreignKeys.find(fk => fk.columnNames.indexOf('folder_id') !== -1);
        if (folderIdFK) {
            await queryRunner.dropForeignKey('files', folderIdFK);
        }

        await queryRunner.query(`ALTER TABLE files DROP COLUMN folder_id`);
        await queryRunner.dropTable('folders');
    }
}
```

---

## 10. ACTUALIZAR: Files Service

**Archivo:** `backend/src/files/files.service.ts` (ACTUALIZAR)

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateFileDto } from './dto/create-file.dto';
import { UpdateFileDto } from './dto/update-file.dto';
import { FileEntity } from './entities/file.entity';

@Injectable()
export class FilesService {
    constructor(
        @InjectRepository(FileEntity)
        private filesRepository: Repository<FileEntity>,
    ) {}

    create(createFileDto: CreateFileDto) {
        const file = this.filesRepository.create(createFileDto);
        return this.filesRepository.save(file);
    }

    findAll() {
        return this.filesRepository.find({
            relations: ['folder'],
            order: { createdAt: 'DESC' }
        });
    }

    // ✅ NUEVO: Obtener archivos de un usuario
    findAllByUser(userId: number) {
        return this.filesRepository.find({
            where: { userId },
            relations: ['folder'],
            order: { createdAt: 'DESC' }
        });
    }

    // ✅ NUEVO: Obtener archivos de una carpeta específica
    findByFolder(folderId: number) {
        return this.filesRepository.find({
            where: { folderId },
            order: { createdAt: 'DESC' }
        });
    }

    // ✅ NUEVO: Obtener archivos sin carpeta (en raíz)
    findRootFiles(userId: number) {
        return this.filesRepository.find({
            where: { 
                userId,
                folderId: null 
            },
            order: { createdAt: 'DESC' }
        });
    }

    findOne(id: number) {
        return this.filesRepository.findOne({ 
            where: { id },
            relations: ['folder']
        });
    }

    update(id: number, updateFileDto: UpdateFileDto) {
        return this.filesRepository.update(id, updateFileDto);
    }

    remove(id: number) {
        return this.filesRepository.delete(id);
    }
}
```

---

## 11. ACTUALIZAR: Files Controller

**Archivo:** `backend/src/files/files.controller.ts` (ACTUALIZAR)

```typescript
import { 
    Controller, 
    Get, 
    Post, 
    Body, 
    Patch, 
    Param, 
    Delete, 
    UseInterceptors, 
    UploadedFile,
    Query,
    ParseIntPipe
} from '@nestjs/common';
import { FilesService } from './files.service';
import { CreateFileDto } from './dto/create-file.dto';
import { UpdateFileDto } from './dto/update-file.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('files')
export class FilesController {
    constructor(private readonly filesService: FilesService) {}

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    uploadFile(@UploadedFile() file: Express.Multer.File, @Body() body: any) {
        // Here we would handle file storage (local/S3) and then save metadata
        // For now, mapping Multer file to DTO
        // const createDto = ...
        // return this.filesService.create(createDto);
        return { message: 'File uploaded (mock)', file };
    }

    @Post()
    create(@Body() createFileDto: CreateFileDto) {
        return this.filesService.create(createFileDto);
    }

    @Get()
    findAll(@Query('userId') userId?: string) {
        // ✅ NUEVO: Filtrar por usuario si se proporciona
        if (userId) {
            return this.filesService.findAllByUser(parseInt(userId));
        }
        return this.filesService.findAll();
    }

    // ✅ NUEVO: Obtener archivos de una carpeta
    @Get('by-folder/:folderId')
    findByFolder(@Param('folderId', ParseIntPipe) folderId: number) {
        return this.filesService.findByFolder(folderId);
    }

    // ✅ NUEVO: Obtener archivos en raíz (sin carpeta)
    @Get('root')
    findRootFiles(@Query('userId', ParseIntPipe) userId: number) {
        return this.filesService.findRootFiles(userId);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.filesService.findOne(+id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateFileDto: UpdateFileDto) {
        return this.filesService.update(+id, updateFileDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.filesService.remove(+id);
    }
}
```

---

## 12. SQL SCRIPT (Alternativa a Migration)

Si prefieres ejecutar SQL directamente:

```sql
-- 1. Crear tabla folders
CREATE TABLE folders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    parent_id INT NULL,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES folders(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 2. Agregar columna folder_id a files
ALTER TABLE files ADD COLUMN folder_id INT NULL;

-- 3. Agregar foreign key
ALTER TABLE files ADD CONSTRAINT fk_files_folder 
    FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE SET NULL;

-- 4. Crear índices
CREATE INDEX idx_folders_parent_id ON folders(parent_id);
CREATE INDEX idx_folders_user_id ON folders(user_id);
CREATE INDEX idx_files_folder_id ON files(folder_id);
```

---

## 13. TESTING: Endpoints a Probar

### Folders Endpoints:
```bash
# Crear carpeta raíz
POST /folders
{
  "name": "Documentos",
  "userId": 1,
  "parentId": null
}

# Crear subcarpeta
POST /folders
{
  "name": "2024",
  "userId": 1,
  "parentId": 1
}

# Obtener carpetas del usuario
GET /folders?userId=1

# Obtener carpetas raíz
GET /folders/root?userId=1

# Obtener subcarpetas
GET /folders/1/subfolders

# Actualizar carpeta
PATCH /folders/1
{
  "name": "Documentos Importantes"
}

# Eliminar carpeta
DELETE /folders/1
```

### Files Endpoints:
```bash
# Crear archivo en carpeta
POST /files
{
  "fileName": "documento.pdf",
  "storageKey": "uploads/doc123.pdf",
  "fileType": "application/pdf",
  "fileCategory": "evidence",
  "userId": 1,
  "folderId": 1
}

# Obtener archivos de carpeta
GET /files/by-folder/1

# Obtener archivos en raíz
GET /files/root?userId=1
```

---

## 14. NOTAS IMPORTANTES

### Seguridad:
- Implementar guards de autenticación en todos los endpoints
- Validar que el usuario solo acceda a sus propias carpetas
- Validar permisos antes de eliminar/modificar

### Performance:
- Los índices ya están incluidos en la migration
- Considerar paginación para listados grandes
- Usar `relations` selectivamente para evitar over-fetching

### Lógica de Negocio:
- Al eliminar carpeta, archivos se mueven a raíz (folderId = null)
- Prevención de ciclos en jerarquía (método isDescendant)
- Cascada en eliminación de carpetas padres

### Frontend Integration:
- El frontend ya tiene los modelos actualizados (Folder, SchoolFile con folderId)
- Actualizar service para llamar nuevos endpoints
- Breadcrumbs usan `/folders/:id/path`

---

## 15. RESUMEN DE CAMBIOS

✅ **Nuevos archivos creados:**
- `entities/folder.entity.ts`
- `dto/create-folder.dto.ts`
- `dto/update-folder.dto.ts`
- `folders.service.ts`
- `folders.controller.ts`
- `migrations/XXXXXX-add-folders-support.ts`

✅ **Archivos modificados:**
- `entities/file.entity.ts` - Agregado folderId y relación
- `dto/create-file.dto.ts` - Agregado folderId opcional
- `files.service.ts` - Agregados métodos para filtrar por carpeta
- `files.controller.ts` - Agregados endpoints para carpetas
- `files.module.ts` - Registrados nuevos providers y controllers

---

## 16. ORDEN DE IMPLEMENTACIÓN

1. ✅ Crear `folder.entity.ts`
2. ✅ Modificar `file.entity.ts`
3. ✅ Crear DTOs (create-folder, update-folder)
4. ✅ Actualizar `create-file.dto.ts`
5. ✅ Crear `folders.service.ts`
6. ✅ Actualizar `files.service.ts`
7. ✅ Crear `folders.controller.ts`
8. ✅ Actualizar `files.controller.ts`
9. ✅ Actualizar `files.module.ts`
10. ✅ Ejecutar migration o SQL script
11. ✅ Probar endpoints con Postman/Thunder Client
12. ✅ Integrar con frontend

---

**FIN DEL DOCUMENTO**
