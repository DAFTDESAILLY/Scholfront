# 📋 REQUERIMIENTOS MÓDULO DE PLANEACIÓN

**Proyecto:** Sistema de Gestión Escolar - Módulo de Planeación  
**Versión:** 1.0  
**Fecha:** 25 de febrero de 2026  
**Stack:** Angular + NestJS + TypeORM + MariaDB  

---

## 📌 ÍNDICE

1. [Visión General](#1-visión-general)
2. [Objetivos del Módulo](#2-objetivos-del-módulo)
3. [Alcance](#3-alcance)
4. [Requerimientos Funcionales](#4-requerimientos-funcionales)
5. [Requerimientos No Funcionales](#5-requerimientos-no-funcionales)
6. [Arquitectura Técnica](#6-arquitectura-técnica)
7. [Backend - Especificación Detallada](#7-backend---especificación-detallada)
8. [Frontend - Especificación Detallada](#8-frontend---especificación-detallada)
9. [Base de Datos](#9-base-de-datos)
10. [Generación de Documentos](#10-generación-de-documentos)
11. [APIs y Endpoints](#11-apis-y-endpoints)
12. [Seguridad](#12-seguridad)
13. [Plan de Implementación](#13-plan-de-implementación)
14. [Testing](#14-testing)
15. [Casos de Uso](#15-casos-de-uso)
16. [Criterios de Aceptación](#16-criterios-de-aceptación)

---

## 1. VISIÓN GENERAL

### 1.1 Descripción
El módulo de planeación permitirá a los docentes crear, editar y gestionar sus planeaciones didácticas semanales de manera digital, con un sistema flexible de bloques editables que se adapta a las necesidades de cada materia y metodología.

### 1.2 Problema a Resolver
- Los docentes actualmente crean planeaciones manualmente en Word/PDF
- No existe un sistema centralizado para gestionar planeaciones
- La estructura de las planeaciones es similar pero requiere flexibilidad
- Se necesita generar documentos profesionales para entrega oficial

### 1.3 Solución Propuesta
Sistema web integrado que permite:
- Editor flexible tipo bloques para crear planeaciones
- Plantillas base personalizables
- Exportación automática a PDF (formato oficial) y Word (editable)
- Gestión centralizada de todas las planeaciones del docente

---

## 2. OBJETIVOS DEL MÓDULO

### 2.1 Objetivos Principales
- ✅ Facilitar la creación de planeaciones didácticas
- ✅ Reducir el tiempo de elaboración en un 50%
- ✅ Estandarizar el formato de entrega
- ✅ Permitir reutilización y adaptación de planeaciones

### 2.2 Objetivos Secundarios
- Centralizar todas las planeaciones del ciclo escolar
- Generar documentos profesionales automáticamente
- Mantener historial de planeaciones
- Facilitar la organización por materia/grupo/fecha

---

## 3. ALCANCE

### 3.1 Dentro del Alcance (MVP)

**Funcionalidades Incluidas:**
- ✅ CRUD completo de planeaciones
- ✅ Editor flexible con sistema de bloques
- ✅ Plantilla base con secciones comunes
- ✅ Agregar/eliminar/reordenar secciones
- ✅ Auto-guardado de borradores
- ✅ Exportación a PDF (formato oficial idéntico)
- ✅ Exportación a Word (editable)
- ✅ Listado de planeaciones del docente
- ✅ Búsqueda por fecha/materia
- ✅ Pre-carga de datos del docente
- ✅ Relación con materias y grupos existentes

**Roles:**
- ✅ Docente: Crear, editar, eliminar sus planeaciones
- ✅ Admin: Ver todas las planeaciones (solo lectura)

### 3.2 Fuera del Alcance (Futuras Mejoras)

**NO incluido en MVP:**
- ❌ Compartir planeaciones entre docentes
- ❌ Sistema de comentarios/revisiones
- ❌ Historial de versiones
- ❌ Plantillas múltiples por materia
- ❌ Notificaciones automáticas
- ❌ Integración con calendario escolar
- ❌ Exportación a otros formatos (Excel, PowerPoint)
- ❌ Colaboración en tiempo real

---

## 4. REQUERIMIENTOS FUNCIONALES

### RF-01: Gestión de Planeaciones

**RF-01.1 Crear Planeación**
- El docente puede crear una nueva planeación
- El sistema pre-carga: nombre del docente, grado, grupo
- El sistema ofrece una plantilla base con secciones comunes
- El docente puede seleccionar materia y grupo (opcional)
- El docente define fecha de inicio y fin (temporalidad)

**RF-01.2 Editar Planeación**
- El docente puede editar cualquier planeación propia
- Los cambios se guardan automáticamente cada 30 segundos
- El docente puede guardar manualmente en cualquier momento

**RF-01.3 Eliminar Planeación**
- El docente puede eliminar sus planeaciones
- El sistema solicita confirmación antes de eliminar
- La eliminación es permanente (no hay papelera)

**RF-01.4 Listar Planeaciones**
- El docente ve un listado de todas sus planeaciones
- La lista muestra: título, materia, fechas, fecha de creación
- El listado está paginado (20 items por página)
- Ordenamiento por fecha de creación (más reciente primero)

**RF-01.5 Buscar Planeaciones**
- El docente puede buscar por:
  - Rango de fechas (temporalidad)
  - Materia
  - Título (búsqueda de texto)
- Los filtros son acumulables

### RF-02: Editor de Contenido

**RF-02.1 Sistema de Bloques**
- El contenido se organiza en bloques independientes
- Cada bloque puede ser de tipo:
  - Texto enriquecido (con formato básico)
  - Tabla (filas y columnas editables)
  - Lista (viñetas o numerada)
  - Encabezado (H1, H2, H3)

**RF-02.2 Plantilla Base**
- La plantilla inicial incluye secciones comunes:
  - Encabezado (Materia, Temporalidad, Docente, Grado, Grupo)
  - Metodología a desarrollar
  - Propósitos de grado
  - Problemática
  - Proyecto
  - Campo formativo
  - Momentos (tabla)
  - Evaluación formativa
  - Materiales y recursos
  - Ajustes razonables

**RF-02.3 Gestión de Bloques**
- Agregar nuevo bloque: botón "+" entre bloques existentes
- Eliminar bloque: ícono de basura en cada bloque
- Reordenar bloques: drag & drop con el mouse
- Duplicar bloque: copia exacta del bloque seleccionado

**RF-02.4 Edición de Contenido**
- Editor WYSIWYG (What You See Is What You Get)
- Formato de texto: negrita, cursiva, subrayado
- Alineación: izquierda, centro, derecha
- Listas: viñetas y numeradas
- Tablas: agregar/eliminar filas y columnas

**RF-02.5 Auto-guardado**
- El sistema guarda automáticamente cada 30 segundos
- Indicador visual de "Guardando..." y "Guardado"
- Si hay cambios sin guardar al salir, mostrar advertencia

### RF-03: Datos Precargados

**RF-03.1 Información del Docente**
- Nombre completo del docente (desde sesión activa)
- Datos no editables en la planeación

**RF-03.2 Selección de Materia/Grupo**
- Dropdown con materias asignadas al docente
- Dropdown con grupos disponibles
- Campos opcionales (puede dejarse en blanco)

**RF-03.3 Temporalidad**
- Campos de fecha: inicio y fin
- Selector de calendario (date picker)
- Validación: fecha fin >= fecha inicio

### RF-04: Exportación de Documentos

**RF-04.1 Exportar a PDF**
- Botón "Exportar a PDF" visible en la vista de edición
- El PDF generado debe ser **idéntico** a las planeaciones oficiales:
  - Logos del colegio (izquierda y derecha)
  - Encabezado con nombre de la institución
  - Tablas con bordes y colores específicos
  - Tipografía: Arial
  - Tamaño: Carta (Letter)
- El PDF es de solo lectura
- Nombre del archivo: `Planeacion_[Materia]_[FechaInicio]-[FechaFin].pdf`

**RF-04.2 Exportar a Word**
- Botón "Exportar a Word" visible en la vista de edición
- El documento Word contiene el mismo contenido que el PDF
- El documento es completamente editable
- Formato similar al PDF pero editable
- Nombre del archivo: `Planeacion_[Materia]_[FechaInicio]-[FechaFin].docx`

**RF-04.3 Descarga de Archivos**
- Los archivos se descargan directamente al navegador
- No se almacenan en el servidor permanentemente
- El usuario puede re-generar exportaciones en cualquier momento

### RF-05: Permisos y Roles

**RF-05.1 Rol Docente**
- Ver solo sus propias planeaciones
- Crear nuevas planeaciones
- Editar sus planeaciones
- Eliminar sus planeaciones
- Exportar a PDF/Word

**RF-05.2 Rol Administrador**
- Ver todas las planeaciones de todos los docentes
- No puede editar planeaciones de otros
- Puede exportar cualquier planeación
- No puede eliminar planeaciones de otros

---

## 5. REQUERIMIENTOS NO FUNCIONALES

### RNF-01: Rendimiento
- El editor debe responder en < 100ms a interacciones del usuario
- El auto-guardado debe ejecutarse en < 500ms
- La generación de PDF debe completarse en < 5 segundos
- La generación de Word debe completarse en < 3 segundos
- El listado de planeaciones debe cargar en < 1 segundo

### RNF-02: Usabilidad
- La interfaz debe ser intuitiva (usuario promedio sin capacitación previa)
- El editor debe funcionar con teclado y mouse
- Los botones deben tener tooltips explicativos
- Mensajes de error claros y en español
- Diseño responsive (funciona en tablets y desktop)

### RNF-03: Disponibilidad
- El sistema debe estar disponible 99% del tiempo
- Mantenimientos programados fuera de horario escolar
- Backup diario de la base de datos

### RNF-04: Seguridad
- Autenticación requerida (JWT)
- Los docentes solo acceden a sus planeaciones
- Validación de datos en frontend y backend
- Protección contra inyección SQL
- Sanitización de contenido HTML

### RNF-05: Compatibilidad
- Navegadores soportados:
  - Chrome 100+
  - Firefox 100+
  - Safari 15+
  - Edge 100+
- Resoluciones mínimas: 1024x768
- No funciona en móviles (responsive solo tablet+)

### RNF-06: Escalabilidad
- El sistema debe soportar:
  - 100 docentes concurrentes
  - 1000 planeaciones por ciclo escolar
  - Generación de 20 PDFs simultáneos

### RNF-07: Mantenibilidad
- Código documentado
- Seguir estándares del proyecto existente
- Separación clara de responsabilidades
- Logs de errores y actividad

---

## 6. ARQUITECTURA TÉCNICA

### 6.1 Stack Tecnológico

**Frontend:**
- Framework: Angular 17+
- Lenguaje: TypeScript
- Estilos: SCSS + Angular Material / PrimeNG
- Editor: Quill.js o TipTap (editores WYSIWYG)
- Drag & Drop: Angular CDK
- HTTP Client: HttpClient de Angular
- State Management: RxJS (Observables)

**Backend:**
- Framework: NestJS 10+
- Lenguaje: TypeScript
- ORM: TypeORM
- Base de datos: MariaDB / MySQL
- Autenticación: JWT (ya implementado)
- Generación PDF: Puppeteer + Handlebars
- Generación Word: docx (npm package)

### 6.2 Arquitectura General

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND                         │
│                    (Angular)                        │
│                                                     │
│  ┌──────────────┐  ┌──────────────┐               │
│  │   Planning   │  │   Planning   │               │
│  │     List     │  │    Editor    │               │
│  └──────────────┘  └──────────────┘               │
│           │                 │                       │
│           └────────┬────────┘                       │
│                    │                                │
│           ┌────────▼────────┐                       │
│           │ Planning Service│                       │
│           └────────┬────────┘                       │
└────────────────────┼──────────────────────────────┘
                     │ HTTP/REST
                     │
┌────────────────────▼──────────────────────────────┐
│                  BACKEND                          │
│                  (NestJS)                         │
│                                                   │
│  ┌──────────────┐  ┌──────────────┐             │
│  │   Planning   │  │    Export    │             │
│  │  Controller  │  │   Service    │             │
│  └──────┬───────┘  └──────┬───────┘             │
│         │                  │                      │
│  ┌──────▼───────┐  ┌──────▼───────┐             │
│  │   Planning   │  │ PDF/DOCX Gen │             │
│  │   Service    │  │   Services   │             │
│  └──────┬───────┘  └──────────────┘             │
│         │                                         │
│  ┌──────▼───────┐                                │
│  │   TypeORM    │                                │
│  │  Repository  │                                │
│  └──────┬───────┘                                │
└─────────┼──────────────────────────────────────┘
          │
┌─────────▼──────────────────────────────────────┐
│              BASE DE DATOS                      │
│               (MariaDB)                         │
│                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ plannings│  │   users  │  │ subjects │    │
│  └──────────┘  └──────────┘  └──────────┘    │
└─────────────────────────────────────────────────┘
```

---

## 7. BACKEND - ESPECIFICACIÓN DETALLADA

### 7.1 Estructura de Directorios

```
src/
└── planning/
    ├── planning.module.ts
    ├── plannings/
    │   ├── plannings.controller.ts
    │   ├── plannings.service.ts
    │   ├── entities/
    │   │   └── planning.entity.ts
    │   ├── dto/
    │   │   ├── create-planning.dto.ts
    │   │   ├── update-planning.dto.ts
    │   │   └── planning-filter.dto.ts
    │   └── templates/
    │       └── default-template.ts
    └── exports/
        ├── exports.module.ts
        ├── pdf-generator.service.ts
        ├── docx-generator.service.ts
        └── templates/
            ├── planning-pdf.hbs
            └── styles.css
```

### 7.2 Entity (TypeORM)

```typescript
// planning.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Subject } from '../../academic/subjects/entities/subject.entity';
import { Group } from '../../academic/groups/entities/group.entity';

@Entity('plannings')
export class Planning {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  titulo: string;

  @Column({ type: 'date' })
  fecha_inicio: Date;

  @Column({ type: 'date' })
  fecha_fin: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  metodologia: string;

  @Column({ type: 'text', nullable: true })
  propositos: string;

  @Column({ type: 'text', nullable: true })
  problematica: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  proyecto: string;

  // Contenido dinámico en JSON
  @Column({ type: 'json' })
  contenido: {
    bloques: Array<{
      id: string;
      tipo: 'texto' | 'tabla' | 'lista' | 'encabezado';
      contenido: any;
      orden: number;
    }>;
    campo_formativo?: any;
    evaluacion?: any;
    materiales?: any;
    ajustes?: string;
  };

  // Relaciones
  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'docente_id' })
  docente: User;

  @ManyToOne(() => Subject, { eager: true, nullable: true })
  @JoinColumn({ name: 'materia_id' })
  materia?: Subject;

  @ManyToOne(() => Group, { eager: true, nullable: true })
  @JoinColumn({ name: 'grupo_id' })
  grupo?: Group;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
```

### 7.3 DTOs

```typescript
// create-planning.dto.ts
import { IsString, IsDateString, IsOptional, IsNumber, IsObject } from 'class-validator';

export class CreatePlanningDto {
  @IsString()
  titulo: string;

  @IsDateString()
  fecha_inicio: string;

  @IsDateString()
  fecha_fin: string;

  @IsOptional()
  @IsString()
  metodologia?: string;

  @IsOptional()
  @IsString()
  propositos?: string;

  @IsOptional()
  @IsString()
  problematica?: string;

  @IsOptional()
  @IsString()
  proyecto?: string;

  @IsOptional()
  @IsNumber()
  materia_id?: number;

  @IsOptional()
  @IsNumber()
  grupo_id?: number;

  @IsObject()
  contenido: {
    bloques: any[];
    [key: string]: any;
  };
}

// update-planning.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreatePlanningDto } from './create-planning.dto';

export class UpdatePlanningDto extends PartialType(CreatePlanningDto) {}

// planning-filter.dto.ts
export class PlanningFilterDto {
  @IsOptional()
  @IsDateString()
  fecha_inicio?: string;

  @IsOptional()
  @IsDateString()
  fecha_fin?: string;

  @IsOptional()
  @IsNumber()
  materia_id?: number;

  @IsOptional()
  @IsString()
  search?: string;
}
```

### 7.4 Service

```typescript
// plannings.service.ts
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Planning } from './entities/planning.entity';
import { CreatePlanningDto } from './dto/create-planning.dto';
import { UpdatePlanningDto } from './dto/update-planning.dto';
import { PlanningFilterDto } from './dto/planning-filter.dto';

@Injectable()
export class PlanningsService {
  constructor(
    @InjectRepository(Planning)
    private planningRepository: Repository<Planning>,
  ) {}

  async create(userId: number, createDto: CreatePlanningDto): Promise<Planning> {
    const planning = this.planningRepository.create({
      ...createDto,
      docente: { id: userId } as any,
      materia: createDto.materia_id ? { id: createDto.materia_id } as any : null,
      grupo: createDto.grupo_id ? { id: createDto.grupo_id } as any : null,
    });

    return await this.planningRepository.save(planning);
  }

  async findAll(userId: number, filters?: PlanningFilterDto): Promise<Planning[]> {
    const query = this.planningRepository
      .createQueryBuilder('planning')
      .leftJoinAndSelect('planning.docente', 'docente')
      .leftJoinAndSelect('planning.materia', 'materia')
      .leftJoinAndSelect('planning.grupo', 'grupo')
      .where('planning.docente_id = :userId', { userId });

    if (filters?.fecha_inicio) {
      query.andWhere('planning.fecha_inicio >= :fechaInicio', {
        fechaInicio: filters.fecha_inicio,
      });
    }

    if (filters?.fecha_fin) {
      query.andWhere('planning.fecha_fin <= :fechaFin', {
        fechaFin: filters.fecha_fin,
      });
    }

    if (filters?.materia_id) {
      query.andWhere('planning.materia_id = :materiaId', {
        materiaId: filters.materia_id,
      });
    }

    if (filters?.search) {
      query.andWhere('planning.titulo LIKE :search', {
        search: `%${filters.search}%`,
      });
    }

    query.orderBy('planning.created_at', 'DESC');

    return await query.getMany();
  }

  async findOne(id: number, userId: number): Promise<Planning> {
    const planning = await this.planningRepository.findOne({
      where: { id },
      relations: ['docente', 'materia', 'grupo'],
    });

    if (!planning) {
      throw new NotFoundException('Planeación no encontrada');
    }

    if (planning.docente.id !== userId) {
      throw new ForbiddenException('No tienes permiso para ver esta planeación');
    }

    return planning;
  }

  async update(
    id: number,
    userId: number,
    updateDto: UpdatePlanningDto,
  ): Promise<Planning> {
    const planning = await this.findOne(id, userId);

    Object.assign(planning, updateDto);

    if (updateDto.materia_id) {
      planning.materia = { id: updateDto.materia_id } as any;
    }

    if (updateDto.grupo_id) {
      planning.grupo = { id: updateDto.grupo_id } as any;
    }

    return await this.planningRepository.save(planning);
  }

  async remove(id: number, userId: number): Promise<void> {
    const planning = await this.findOne(id, userId);
    await this.planningRepository.remove(planning);
  }
}
```

### 7.5 Controller

```typescript
// plannings.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { AtGuard } from '../../common/guards/at.guard';
import { PlanningsService } from './plannings.service';
import { PdfGeneratorService } from '../exports/pdf-generator.service';
import { DocxGeneratorService } from '../exports/docx-generator.service';
import { CreatePlanningDto } from './dto/create-planning.dto';
import { UpdatePlanningDto } from './dto/update-planning.dto';
import { PlanningFilterDto } from './dto/planning-filter.dto';

@Controller('api/plannings')
@UseGuards(AtGuard)
export class PlanningsController {
  constructor(
    private readonly planningsService: PlanningsService,
    private readonly pdfService: PdfGeneratorService,
    private readonly docxService: DocxGeneratorService,
  ) {}

  @Post()
  async create(@Req() req: any, @Body() createDto: CreatePlanningDto) {
    return await this.planningsService.create(req.user.sub, createDto);
  }

  @Get()
  async findAll(@Req() req: any, @Query() filters: PlanningFilterDto) {
    return await this.planningsService.findAll(req.user.sub, filters);
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id') id: number) {
    return await this.planningsService.findOne(id, req.user.sub);
  }

  @Put(':id')
  async update(
    @Req() req: any,
    @Param('id') id: number,
    @Body() updateDto: UpdatePlanningDto,
  ) {
    return await this.planningsService.update(id, req.user.sub, updateDto);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: number) {
    await this.planningsService.remove(id, req.user.sub);
    return { message: 'Planeación eliminada correctamente' };
  }

  @Get(':id/export/pdf')
  async exportPdf(
    @Req() req: any,
    @Param('id') id: number,
    @Res() res: Response,
  ) {
    const planning = await this.planningsService.findOne(id, req.user.sub);
    const pdfBuffer = await this.pdfService.generate(planning);

    const filename = `Planeacion_${planning.materia?.nombre || 'General'}_${
      planning.fecha_inicio
    }-${planning.fecha_fin}.pdf`;

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdfBuffer.length,
    });

    res.send(pdfBuffer);
  }

  @Get(':id/export/docx')
  async exportDocx(
    @Req() req: any,
    @Param('id') id: number,
    @Res() res: Response,
  ) {
    const planning = await this.planningsService.findOne(id, req.user.sub);
    const docxBuffer = await this.docxService.generate(planning);

    const filename = `Planeacion_${planning.materia?.nombre || 'General'}_${
      planning.fecha_inicio
    }-${planning.fecha_fin}.docx`;

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': docxBuffer.length,
    });

    res.send(docxBuffer);
  }
}
```

### 7.6 PDF Generator Service

```typescript
// pdf-generator.service.ts
import { Injectable } from '@nestjs/common';
import puppeteer from 'puppeteer';
import Handlebars from 'handlebars';
import * as fs from 'fs-extra';
import * as path from 'path';
import { Planning } from '../plannings/entities/planning.entity';

@Injectable()
export class PdfGeneratorService {
  private template: HandlebarsTemplateDelegate;

  constructor() {
    this.loadTemplate();
  }

  private async loadTemplate() {
    const templatePath = path.join(__dirname, 'templates', 'planning-pdf.hbs');
    const templateHtml = await fs.readFile(templatePath, 'utf-8');
    this.template = Handlebars.compile(templateHtml);
  }

  async generate(planning: Planning): Promise<Buffer> {
    // Preparar datos para el template
    const data = {
      colegio: 'COLEGIO INDOAMERICA',
      nivel: 'Primaria',
      cct: 'C.C.T 15PPR3836E',
      ciclo: 'CICLO ESCOLAR 2025-2026',
      materia: planning.materia?.nombre || '',
      temporalidad: `${this.formatDate(planning.fecha_inicio)} al ${this.formatDate(
        planning.fecha_fin,
      )}`,
      docente: planning.docente.name,
      grado: planning.grupo?.nombre?.split(' ')[0] || '',
      grupo: planning.grupo?.nombre?.split(' ')[1] || '',
      metodologia: planning.metodologia || '',
      propositos: planning.propositos || '',
      problematica: planning.problematica || '',
      proyecto: planning.proyecto || '',
      bloques: planning.contenido.bloques || [],
      evaluacion: planning.contenido.evaluacion || {},
      materiales: planning.contenido.materiales || {},
      ajustes: planning.contenido.ajustes || '',
    };

    // Generar HTML
    const html = this.template(data);

    // Generar PDF con Puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'Letter',
      printBackground: true,
      margin: {
        top: '0.5cm',
        bottom: '0.5cm',
        left: '1cm',
        right: '1cm',
      },
    });

    await browser.close();

    return pdfBuffer;
  }

  private formatDate(date: Date): string {
    const d = new Date(date);
    const day = d.getDate();
    const month = d.toLocaleString('es-MX', { month: 'long' });
    const year = d.getFullYear();
    return `${day} de ${month} del ${year}`;
  }
}
```

### 7.7 Word Generator Service

```typescript
// docx-generator.service.ts
import { Injectable } from '@nestjs/common';
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  AlignmentType,
  WidthType,
  BorderStyle,
} from 'docx';
import { Planning } from '../plannings/entities/planning.entity';

@Injectable()
export class DocxGeneratorService {
  async generate(planning: Planning): Promise<Buffer> {
    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 567,
                right: 567,
                bottom: 567,
                left: 567,
              },
            },
          },
          children: [
            // Encabezado
            this.createHeader(),

            // Tabla principal de información
            this.createInfoTable(planning),

            // Campo formativo
            this.createFieldSection('Metodología a desarrollar', planning.metodologia),
            this.createFieldSection('Propósitos de grado', planning.propositos),
            this.createFieldSection('Problemática', planning.problematica),
            this.createFieldSection('Proyecto', planning.proyecto),

            // Bloques dinámicos
            ...this.createDynamicBlocks(planning.contenido.bloques || []),

            // Evaluación y materiales
            this.createFieldSection(
              'Evaluación formativa',
              JSON.stringify(planning.contenido.evaluacion || {}),
            ),
            this.createFieldSection(
              'Materiales y recursos',
              JSON.stringify(planning.contenido.materiales || {}),
            ),
            this.createFieldSection('Ajustes razonables', planning.contenido.ajustes),
          ],
        },
      ],
    });

    return await Packer.toBuffer(doc);
  }

  private createHeader(): Paragraph {
    return new Paragraph({
      children: [
        new TextRun({
          text: 'COLEGIO INDOAMERICA',
          bold: true,
          size: 32,
        }),
        new TextRun({
          text: '\nPrimaria',
          size: 24,
        }),
        new TextRun({
          text: '\nC.C.T 15PPR3836E',
          size: 20,
        }),
        new TextRun({
          text: '\nCICLO ESCOLAR 2025-2026',
          size: 20,
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
    });
  }

  private createInfoTable(planning: Planning): Table {
    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph('Materia')],
              shading: { fill: 'B3E5FC' },
            }),
            new TableCell({
              children: [new Paragraph(planning.materia?.nombre || '')],
            }),
            new TableCell({
              children: [new Paragraph('Temporalidad')],
              shading: { fill: 'B3E5FC' },
            }),
            new TableCell({
              children: [
                new Paragraph(
                  `${planning.fecha_inicio} al ${planning.fecha_fin}`,
                ),
              ],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph('Nombre del Docente')],
              shading: { fill: 'B3E5FC' },
            }),
            new TableCell({
              children: [new Paragraph(planning.docente.name)],
            }),
            new TableCell({
              children: [new Paragraph('Grado')],
              shading: { fill: 'B3E5FC' },
            }),
            new TableCell({
              children: [new Paragraph(planning.grupo?.nombre || '')],
            }),
          ],
        }),
      ],
      borders: {
        top: { style: BorderStyle.SINGLE, size: 1 },
        bottom: { style: BorderStyle.SINGLE, size: 1 },
        left: { style: BorderStyle.SINGLE, size: 1 },
        right: { style: BorderStyle.SINGLE, size: 1 },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
        insideVertical: { style: BorderStyle.SINGLE, size: 1 },
      },
    });
  }

  private createFieldSection(title: string, content: string): Paragraph {
    return new Paragraph({
      children: [
        new TextRun({
          text: title + ': ',
          bold: true,
          size: 24,
        }),
        new TextRun({
          text: content || '',
          size: 22,
        }),
      ],
      spacing: { before: 200, after: 200 },
    });
  }

  private createDynamicBlocks(bloques: any[]): Paragraph[] {
    const elements: Paragraph[] = [];

    bloques.forEach((bloque) => {
      if (bloque.tipo === 'texto') {
        elements.push(
          new Paragraph({
            children: [
              new TextRun({
                text: bloque.contenido,
                size: 22,
              }),
            ],
            spacing: { after: 200 },
          }),
        );
      } else if (bloque.tipo === 'encabezado') {
        elements.push(
          new Paragraph({
            children: [
              new TextRun({
                text: bloque.contenido,
                bold: true,
                size: 28,
              }),
            ],
            spacing: { before: 300, after: 200 },
          }),
        );
      }
      // Agregar más tipos de bloques según necesidad
    });

    return elements;
  }
}
```

---

## 8. FRONTEND - ESPECIFICACIÓN DETALLADA

### 8.1 Estructura de Directorios

```
src/app/
└── features/
    └── planning/
        ├── planning.routes.ts
        ├── services/
        │   └── planning.service.ts
        ├── models/
        │   └── planning.model.ts
        ├── components/
        │   ├── planning-list/
        │   │   ├── planning-list.component.ts
        │   │   ├── planning-list.component.html
        │   │   └── planning-list.component.scss
        │   ├── planning-editor/
        │   │   ├── planning-editor.component.ts
        │   │   ├── planning-editor.component.html
        │   │   └── planning-editor.component.scss
        │   ├── planning-block/
        │   │   ├── planning-block.component.ts
        │   │   ├── planning-block.component.html
        │   │   └── planning-block.component.scss
        │   └── dialogs/
        │       └── delete-confirmation-dialog.component.ts
        └── constants/
            └── default-template.ts
```

### 8.2 Model

```typescript
// planning.model.ts
export interface Planning {
  id?: number;
  titulo: string;
  fecha_inicio: string;
  fecha_fin: string;
  metodologia?: string;
  propositos?: string;
  problematica?: string;
  proyecto?: string;
  materia_id?: number;
  grupo_id?: number;
  contenido: {
    bloques: PlanningBlock[];
    [key: string]: any;
  };
  docente?: {
    id: number;
    name: string;
  };
  materia?: {
    id: number;
    nombre: string;
  };
  grupo?: {
    id: number;
    nombre: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface PlanningBlock {
  id: string;
  tipo: 'texto' | 'tabla' | 'lista' | 'encabezado';
  contenido: any;
  orden: number;
}

export interface PlanningFilter {
  fecha_inicio?: string;
  fecha_fin?: string;
  materia_id?: number;
  search?: string;
}
```

### 8.3 Service

```typescript
// planning.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Planning, PlanningFilter } from '../models/planning.model';
import { environment } from '@env/environment';

@Injectable({ providedIn: 'root' })
export class PlanningService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/plannings`;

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
    window.open(`${this.apiUrl}/${id}/export/pdf`, '_blank');
  }

  exportDocx(id: number): void {
    window.open(`${this.apiUrl}/${id}/export/docx`, '_blank');
  }
}
```

### 8.4 Planning List Component

```typescript
// planning-list.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PlanningService } from '../../services/planning.service';
import { Planning, PlanningFilter } from '../../models/planning.model';

@Component({
  selector: 'app-planning-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './planning-list.component.html',
  styleUrls: ['./planning-list.component.scss'],
})
export class PlanningListComponent implements OnInit {
  private planningService = inject(PlanningService);

  plannings: Planning[] = [];
  loading = false;
  filters: PlanningFilter = {};

  ngOnInit() {
    this.loadPlannings();
  }

  loadPlannings() {
    this.loading = true;
    this.planningService.getAll(this.filters).subscribe({
      next: (plannings) => {
        this.plannings = plannings;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  applyFilters() {
    this.loadPlannings();
  }

  clearFilters() {
    this.filters = {};
    this.loadPlannings();
  }

  deletePlanning(id: number) {
    if (confirm('¿Estás seguro de eliminar esta planeación?')) {
      this.planningService.delete(id).subscribe(() => {
        this.loadPlannings();
      });
    }
  }

  exportPdf(id: number) {
    this.planningService.exportPdf(id);
  }

  exportDocx(id: number) {
    this.planningService.exportDocx(id);
  }
}
```

```html
<!-- planning-list.component.html -->
<div class="planning-list-container">
  <div class="header">
    <h1>Mis Planeaciones</h1>
    <button routerLink="/planning/new" class="btn btn-primary">
      <i class="icon-plus"></i> Nueva Planeación
    </button>
  </div>

  <!-- Filtros -->
  <div class="filters">
    <div class="filter-group">
      <label>Fecha inicio:</label>
      <input type="date" [(ngModel)]="filters.fecha_inicio" />
    </div>
    <div class="filter-group">
      <label>Fecha fin:</label>
      <input type="date" [(ngModel)]="filters.fecha_fin" />
    </div>
    <div class="filter-group">
      <label>Buscar:</label>
      <input
        type="text"
        [(ngModel)]="filters.search"
        placeholder="Título, materia..."
      />
    </div>
    <button (click)="applyFilters()" class="btn btn-secondary">Buscar</button>
    <button (click)="clearFilters()" class="btn btn-link">Limpiar</button>
  </div>

  <!-- Loading -->
  <div *ngIf="loading" class="loading">Cargando planeaciones...</div>

  <!-- Lista de planeaciones -->
  <div *ngIf="!loading && plannings.length === 0" class="empty-state">
    <p>No tienes planeaciones aún. ¡Crea tu primera planeación!</p>
  </div>

  <div *ngIf="!loading && plannings.length > 0" class="planning-grid">
    <div *ngFor="let planning of plannings" class="planning-card">
      <div class="card-header">
        <h3>{{ planning.titulo }}</h3>
        <span class="date">{{ planning.fecha_inicio }} - {{ planning.fecha_fin }}</span>
      </div>
      <div class="card-body">
        <p *ngIf="planning.materia">
          <strong>Materia:</strong> {{ planning.materia.nombre }}
        </p>
        <p *ngIf="planning.grupo">
          <strong>Grupo:</strong> {{ planning.grupo.nombre }}
        </p>
        <p *ngIf="planning.proyecto">
          <strong>Proyecto:</strong> {{ planning.proyecto }}
        </p>
      </div>
      <div class="card-actions">
        <button
          [routerLink]="['/planning/edit', planning.id]"
          class="btn btn-sm btn-primary"
        >
          Editar
        </button>
        <button (click)="exportPdf(planning.id!)" class="btn btn-sm btn-secondary">
          <i class="icon-pdf"></i> PDF
        </button>
        <button (click)="exportDocx(planning.id!)" class="btn btn-sm btn-secondary">
          <i class="icon-word"></i> Word
        </button>
        <button
          (click)="deletePlanning(planning.id!)"
          class="btn btn-sm btn-danger"
        >
          <i class="icon-trash"></i>
        </button>
      </div>
    </div>
  </div>
</div>
```

### 8.5 Planning Editor Component

```typescript
// planning-editor.component.ts
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { Subject, interval } from 'rxjs';
import { takeUntil, debounceTime, switchMap } from 'rxjs/operators';
import { PlanningService } from '../../services/planning.service';
import { Planning, PlanningBlock } from '../../models/planning.model';
import { DEFAULT_TEMPLATE } from '../../constants/default-template';

@Component({
  selector: 'app-planning-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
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
      bloques: [],
    },
  };

  isEditMode = false;
  saving = false;
  lastSaved?: Date;

  blockTypes = [
    { value: 'texto', label: 'Texto' },
    { value: 'encabezado', label: 'Encabezado' },
    { value: 'tabla', label: 'Tabla' },
    { value: 'lista', label: 'Lista' },
  ];

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    
    if (id) {
      this.isEditMode = true;
      this.loadPlanning(+id);
    } else {
      this.loadTemplate();
    }

    // Auto-guardado cada 30 segundos
    this.autoSave$
      .pipe(
        debounceTime(30000),
        switchMap(() => this.savePlanning()),
        takeUntil(this.destroy$)
      )
      .subscribe();

    // Trigger auto-save on content change
    interval(30000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.autoSave$.next());
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadPlanning(id: number) {
    this.planningService.getOne(id).subscribe({
      next: (planning) => (this.planning = planning),
      error: () => this.router.navigate(['/planning']),
    });
  }

  loadTemplate() {
    this.planning.contenido.bloques = DEFAULT_TEMPLATE;
  }

  addBlock(tipo: string, index?: number) {
    const newBlock: PlanningBlock = {
      id: this.generateId(),
      tipo: tipo as any,
      contenido: '',
      orden: index !== undefined ? index : this.planning.contenido.bloques.length,
    };

    if (index !== undefined) {
      this.planning.contenido.bloques.splice(index + 1, 0, newBlock);
    } else {
      this.planning.contenido.bloques.push(newBlock);
    }

    this.reorderBlocks();
    this.triggerAutoSave();
  }

  removeBlock(index: number) {
    if (confirm('¿Eliminar este bloque?')) {
      this.planning.contenido.bloques.splice(index, 1);
      this.reorderBlocks();
      this.triggerAutoSave();
    }
  }

  duplicateBlock(index: number) {
    const block = this.planning.contenido.bloques[index];
    const newBlock: PlanningBlock = {
      ...block,
      id: this.generateId(),
    };
    this.planning.contenido.bloques.splice(index + 1, 0, newBlock);
    this.reorderBlocks();
    this.triggerAutoSave();
  }

  drop(event: CdkDragDrop<PlanningBlock[]>) {
    moveItemInArray(
      this.planning.contenido.bloques,
      event.previousIndex,
      event.currentIndex
    );
    this.reorderBlocks();
    this.triggerAutoSave();
  }

  private reorderBlocks() {
    this.planning.contenido.bloques.forEach((block, index) => {
      block.orden = index;
    });
  }

  private triggerAutoSave() {
    this.autoSave$.next();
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
          this.router.navigate(['/planning/edit', savedPlanning.id], {
            replaceUrl: true,
          });
        }
      })
    );
  }

  manualSave() {
    this.savePlanning().subscribe();
  }

  exportPdf() {
    if (this.planning.id) {
      this.planningService.exportPdf(this.planning.id);
    }
  }

  exportDocx() {
    if (this.planning.id) {
      this.planningService.exportDocx(this.planning.id);
    }
  }

  private generateId(): string {
    return `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

```html
<!-- planning-editor.component.html -->
<div class="planning-editor">
  <!-- Toolbar -->
  <div class="toolbar">
    <button routerLink="/planning" class="btn btn-link">
      <i class="icon-arrow-left"></i> Volver
    </button>
    
    <div class="toolbar-center">
      <span *ngIf="saving" class="status saving">
        <i class="icon-spinner"></i> Guardando...
      </span>
      <span *ngIf="!saving && lastSaved" class="status saved">
        <i class="icon-check"></i> Guardado {{ lastSaved | date:'short' }}
      </span>
    </div>

    <div class="toolbar-right">
      <button (click)="manualSave()" class="btn btn-secondary" [disabled]="saving">
        Guardar
      </button>
      <button
        (click)="exportPdf()"
        class="btn btn-primary"
        [disabled]="!planning.id"
      >
        <i class="icon-pdf"></i> Exportar PDF
      </button>
      <button
        (click)="exportDocx()"
        class="btn btn-primary"
        [disabled]="!planning.id"
      >
        <i class="icon-word"></i> Exportar Word
      </button>
    </div>
  </div>

  <!-- Información básica -->
  <div class="basic-info">
    <div class="form-group">
      <label>Título de la planeación:</label>
      <input
        type="text"
        [(ngModel)]="planning.titulo"
        class="form-control"
        placeholder="Ej: Planeación Semana 1 - Matemáticas"
      />
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Fecha inicio:</label>
        <input type="date" [(ngModel)]="planning.fecha_inicio" class="form-control" />
      </div>
      <div class="form-group">
        <label>Fecha fin:</label>
        <input type="date" [(ngModel)]="planning.fecha_fin" class="form-control" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Materia (opcional):</label>
        <select [(ngModel)]="planning.materia_id" class="form-control">
          <option [ngValue]="null">Seleccionar...</option>
          <!-- Opciones dinámicas -->
        </select>
      </div>
      <div class="form-group">
        <label>Grupo (opcional):</label>
        <select [(ngModel)]="planning.grupo_id" class="form-control">
          <option [ngValue]="null">Seleccionar...</option>
          <!-- Opciones dinámicas -->
        </select>
      </div>
    </div>
  </div>

  <!-- Editor de bloques -->
  <div class="blocks-editor">
    <h3>Contenido de la planeación</h3>

    <div
      cdkDropList
      (cdkDropListDropped)="drop($event)"
      class="blocks-container"
    >
      <div
        *ngFor="let block of planning.contenido.bloques; let i = index"
        cdkDrag
        class="block"
      >
        <div class="block-header">
          <div class="drag-handle" cdkDragHandle>
            <i class="icon-drag"></i>
          </div>
          <span class="block-type">{{ block.tipo }}</span>
          <div class="block-actions">
            <button (click)="duplicateBlock(i)" class="btn-icon" title="Duplicar">
              <i class="icon-copy"></i>
            </button>
            <button (click)="removeBlock(i)" class="btn-icon" title="Eliminar">
              <i class="icon-trash"></i>
            </button>
          </div>
        </div>

        <div class="block-content">
          <!-- Contenido según tipo de bloque -->
          <ng-container [ngSwitch]="block.tipo">
            <textarea
              *ngSwitchCase="'texto'"
              [(ngModel)]="block.contenido"
              class="form-control"
              rows="4"
              placeholder="Escribe tu contenido aquí..."
            ></textarea>

            <input
              *ngSwitchCase="'encabezado'"
              [(ngModel)]="block.contenido"
              type="text"
              class="form-control"
              placeholder="Título del encabezado..."
            />

            <!-- Más tipos de bloques -->
          </ng-container>
        </div>

        <!-- Botón para agregar bloque después -->
        <div class="add-block-after">
          <button
            *ngFor="let type of blockTypes"
            (click)="addBlock(type.value, i)"
            class="btn-add"
          >
            + {{ type.label }}
          </button>
        </div>
      </div>
    </div>

    <!-- Botón para agregar primer bloque -->
    <div *ngIf="planning.contenido.bloques.length === 0" class="empty-blocks">
      <p>No hay bloques aún. Agrega tu primer bloque:</p>
      <div class="block-type-buttons">
        <button
          *ngFor="let type of blockTypes"
          (click)="addBlock(type.value)"
          class="btn btn-primary"
        >
          + {{ type.label }}
        </button>
      </div>
    </div>
  </div>
</div>
```

---

## 9. BASE DE DATOS

### 9.1 Schema SQL

```sql
-- Tabla de planeaciones
CREATE TABLE `plannings` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `titulo` VARCHAR(255) NOT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NOT NULL,
  `metodologia` VARCHAR(100) NULL,
  `propositos` TEXT NULL,
  `problematica` TEXT NULL,
  `proyecto` VARCHAR(255) NULL,
  `contenido` JSON NOT NULL,
  `docente_id` INT NOT NULL,
  `materia_id` INT NULL,
  `grupo_id` INT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX `idx_docente` (`docente_id`),
  INDEX `idx_materia` (`materia_id`),
  INDEX `idx_fechas` (`fecha_inicio`, `fecha_fin`),
  
  FOREIGN KEY (`docente_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`materia_id`) REFERENCES `subjects`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`grupo_id`) REFERENCES `groups`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 9.2 Ejemplo de JSON en campo `contenido`

```json
{
  "bloques": [
    {
      "id": "block_1234567890_abc123",
      "tipo": "texto",
      "contenido": "Los alumnos aprenderán sobre...",
      "orden": 0
    },
    {
      "id": "block_1234567891_def456",
      "tipo": "tabla",
      "contenido": {
        "headers": ["Día", "Actividad", "Observaciones"],
        "rows": [
          ["Lunes", "Introducción al tema", "Traer material"],
          ["Martes", "Actividad práctica", ""]
        ]
      },
      "orden": 1
    },
    {
      "id": "block_1234567892_ghi789",
      "tipo": "encabezado",
      "contenido": "Evaluación Formativa",
      "orden": 2
    }
  ],
  "campo_formativo": {
    "contenidos": "Matemáticas básicas",
    "procesos": "Resolución de problemas",
    "ejes": "Pensamiento crítico"
  },
  "evaluacion": {
    "indicadores": ["Participa activamente", "Resuelve problemas"],
    "momentos": "Durante toda la semana",
    "herramientas": ["Lista de cotejo", "Observación"]
  },
  "materiales": {
    "recursos": ["Libro de texto", "Cuaderno", "Lápices de colores"]
  },
  "ajustes": "Para estudiantes con NEE..."
}
```

---

## 10. GENERACIÓN DE DOCUMENTOS

### 10.1 Template HTML para PDF

El template debe replicar **exactamente** el formato de las planeaciones oficiales. Ejemplo:

```html
<!-- planning-pdf.hbs -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page {
      size: Letter;
      margin: 0.5cm 1cm;
    }
    
    body {
      font-family: Arial, sans-serif;
      font-size: 11pt;
      line-height: 1.3;
      color: #000;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      border-bottom: 3px solid #00a8e8;
      padding-bottom: 10px;
    }
    
    .header-center {
      text-align: center;
      flex: 1;
    }
    
    .header-center h1 {
      margin: 0;
      font-size: 18pt;
      color: #00a8e8;
    }
    
    .header-center p {
      margin: 2px 0;
      font-size: 10pt;
    }
    
    .logo {
      width: 80px;
      height: auto;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
    }
    
    th, td {
      border: 1px solid #333;
      padding: 8px;
      text-align: left;
      vertical-align: top;
    }
    
    th {
      background-color: #b3e5fc;
      font-weight: bold;
    }
    
    .section-title {
      background-color: #e0e0e0;
      font-weight: bold;
      padding: 8px;
      margin-top: 15px;
    }
    
    .content-block {
      margin: 10px 0;
      padding: 8px;
    }
    
    h2 {
      font-size: 14pt;
      color: #00a8e8;
      margin: 15px 0 5px 0;
    }
    
    h3 {
      font-size: 12pt;
      margin: 10px 0 5px 0;
    }
  </style>
</head>
<body>
  <!-- Encabezado con logos -->
  <div class="header">
    <img src="data:image/png;base64,{{logoIzquierdo}}" class="logo" alt="Logo">
    <div class="header-center">
      <h1>{{colegio}}</h1>
      <p>{{nivel}}</p>
      <p>{{cct}}</p>
      <p>{{ciclo}}</p>
    </div>
    <img src="data:image/png;base64,{{logoDerecho}}" class="logo" alt="Logo">
  </div>

  <!-- Tabla de información principal -->
  <table>
    <tr>
      <th style="width: 15%;">Materia</th>
      <td style="width: 35%;">{{materia}}</td>
      <th style="width: 20%;">Temporalidad</th>
      <td style="width: 30%;">{{temporalidad}}</td>
    </tr>
    <tr>
      <th>Nombre del Docente</th>
      <td>{{docente}}</td>
      <th>Grado</th>
      <td>{{grado}}</td>
    </tr>
    <tr>
      <th>Metodología</th>
      <td colspan="3">{{metodologia}}</td>
    </tr>
    <tr>
      <th>Propósitos de grado</th>
      <td colspan="3">{{propositos}}</td>
    </tr>
    <tr>
      <th>Problemática</th>
      <td colspan="3">{{problematica}}</td>
    </tr>
    <tr>
      <th>Proyecto</th>
      <td colspan="3">{{proyecto}}</td>
    </tr>
  </table>

  <!-- Bloques dinámicos -->
  {{#each bloques}}
    <div class="content-block">
      {{#if (eq tipo 'encabezado')}}
        <h2>{{contenido}}</h2>
      {{else if (eq tipo 'texto')}}
        <p>{{contenido}}</p>
      {{else if (eq tipo 'tabla')}}
        <table>
          <thead>
            <tr>
              {{#each contenido.headers}}
                <th>{{this}}</th>
              {{/each}}
            </tr>
          </thead>
          <tbody>
            {{#each contenido.rows}}
              <tr>
                {{#each this}}
                  <td>{{this}}</td>
                {{/each}}
              </tr>
            {{/each}}
          </tbody>
        </table>
      {{/if}}
    </div>
  {{/each}}

  <!-- Evaluación formativa -->
  {{#if evaluacion}}
    <div class="section-title">Evaluación Formativa</div>
    <table>
      <tr>
        <th>Indicadores</th>
        <th>Momentos</th>
        <th>Herramientas</th>
      </tr>
      <tr>
        <td>{{evaluacion.indicadores}}</td>
        <td>{{evaluacion.momentos}}</td>
        <td>{{evaluacion.herramientas}}</td>
      </tr>
    </table>
  {{/if}}

  <!-- Materiales -->
  {{#if materiales}}
    <div class="section-title">Materiales y Recursos Didácticos</div>
    <p>{{materiales.recursos}}</p>
  {{/if}}

  <!-- Ajustes razonables -->
  {{#if ajustes}}
    <div class="section-title">Ajustes Razonables</div>
    <p>{{ajustes}}</p>
  {{/if}}
</body>
</html>
```

### 10.2 Logos en Base64

Los logos deben convertirse a Base64 e incluirse directamente en el HTML:

```typescript
// En el PDF Generator Service
private async getLogoBase64(logoPath: string): Promise<string> {
  const logoBuffer = await fs.readFile(logoPath);
  return logoBuffer.toString('base64');
}
```

---

## 11. APIS Y ENDPOINTS

### 11.1 Endpoints Backend

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/plannings` | Crear planeación | ✅ |
| `GET` | `/api/plannings` | Listar planeaciones del docente | ✅ |
| `GET` | `/api/plannings/:id` | Obtener una planeación | ✅ |
| `PUT` | `/api/plannings/:id` | Actualizar planeación | ✅ |
| `DELETE` | `/api/plannings/:id` | Eliminar planeación | ✅ |
| `GET` | `/api/plannings/:id/export/pdf` | Exportar a PDF | ✅ |
| `GET` | `/api/plannings/:id/export/docx` | Exportar a Word | ✅ |

### 11.2 Parámetros de Query para GET /api/plannings

```
?fecha_inicio=2026-01-12
?fecha_fin=2026-01-16
?materia_id=5
?search=matematicas
```

### 11.3 Request/Response Examples

**POST /api/plannings**

Request:
```json
{
  "titulo": "Planeación Semana 1 - Matemáticas",
  "fecha_inicio": "2026-01-12",
  "fecha_fin": "2026-01-16",
  "metodologia": "STEAM",
  "propositos": "Que el alumno comprenda sumas básicas",
  "problematica": "Dificultad para sumar con llevadas",
  "proyecto": "Sumando con bloques",
  "materia_id": 5,
  "grupo_id": 3,
  "contenido": {
    "bloques": [
      {
        "id": "block_123",
        "tipo": "texto",
        "contenido": "Los alumnos aprenderán...",
        "orden": 0
      }
    ]
  }
}
```

Response (201):
```json
{
  "id": 42,
  "titulo": "Planeación Semana 1 - Matemáticas",
  "fecha_inicio": "2026-01-12",
  "fecha_fin": "2026-01-16",
  "metodologia": "STEAM",
  "propositos": "Que el alumno comprenda sumas básicas",
  "problematica": "Dificultad para sumar con llevadas",
  "proyecto": "Sumando con bloques",
  "contenido": { ... },
  "docente": {
    "id": 10,
    "name": "Maria Belén Flores Mendez"
  },
  "materia": {
    "id": 5,
    "nombre": "Matemáticas"
  },
  "grupo": {
    "id": 3,
    "nombre": "1ro Campeones"
  },
  "created_at": "2026-02-25T10:30:00Z",
  "updated_at": "2026-02-25T10:30:00Z"
}
```

---

## 12. SEGURIDAD

### 12.1 Autenticación y Autorización

- **Todas las rutas requieren autenticación** (JWT token)
- Los docentes solo pueden:
  - Ver sus propias planeaciones
  - Crear nuevas planeaciones
  - Editar sus propias planeaciones
  - Eliminar sus propias planeaciones
  - Exportar sus propias planeaciones

- Los administradores pueden:
  - Ver todas las planeaciones (solo lectura)
  - Exportar cualquier planeación
  - NO pueden editar ni eliminar planeaciones de otros

### 12.2 Validaciones

**Backend:**
- DTOs con class-validator
- Validación de ownership (docente_id)
- Sanitización de contenido HTML
- Límites de tamaño de JSON (max 5MB)

**Frontend:**
- Validación de campos requeridos
- Validación de fechas (fecha_fin >= fecha_inicio)
- Sanitización de inputs antes de enviar

### 12.3 Protección contra ataques

- **SQL Injection**: TypeORM usa prepared statements
- **XSS**: Sanitizar contenido HTML antes de renderizar
- **CSRF**: Tokens CSRF en formularios (si se implementa)
- **Rate Limiting**: Límite de 100 requests por minuto por usuario

---

## 13. PLAN DE IMPLEMENTACIÓN

### Fase 1: Backend Base (1 semana)
**Sprint 1.1 - Setup y Entity (2 días)**
- ✅ Crear módulo planning
- ✅ Crear entity Planning con TypeORM
- ✅ Crear DTOs (create, update, filter)
- ✅ Migración de base de datos

**Sprint 1.2 - Service y Controller (3 días)**
- ✅ Implementar PlanningsService (CRUD completo)
- ✅ Implementar PlanningsController
- ✅ Agregar guards y validaciones
- ✅ Testing con Postman

### Fase 2: Generación de Documentos (1-2 semanas)
**Sprint 2.1 - Setup de Librerías (1 día)**
- ✅ Instalar puppeteer, handlebars, docx
- ✅ Configurar módulo de exports
- ✅ Preparar logos en base64

**Sprint 2.2 - PDF Generator (3-4 días)**
- ✅ Crear template HTML que replique diseño oficial
- ✅ Implementar PDF Generator Service
- ✅ Integrar Handlebars para datos dinámicos
- ✅ Testing de generación con datos reales
- ✅ Ajustar estilos hasta que sea idéntico

**Sprint 2.3 - Word Generator (2-3 días)**
- ✅ Implementar DOCX Generator Service
- ✅ Generar estructura de documento
- ✅ Agregar tablas y estilos
- ✅ Testing de exportación

**Sprint 2.4 - Endpoints de Exportación (1 día)**
- ✅ Endpoint GET /api/plannings/:id/export/pdf
- ✅ Endpoint GET /api/plannings/:id/export/docx
- ✅ Testing de descarga

### Fase 3: Frontend (2 semanas)
**Sprint 3.1 - Setup y Models (1 día)**
- ✅ Crear módulo planning en Angular
- ✅ Crear modelos TypeScript
- ✅ Crear service con métodos HTTP
- ✅ Configurar rutas

**Sprint 3.2 - Planning List (2 días)**
- ✅ Componente de listado
- ✅ Filtros y búsqueda
- ✅ Botones de acciones (editar, eliminar, exportar)
- ✅ Estilos y responsive

**Sprint 3.3 - Planning Editor - Parte 1 (3 días)**
- ✅ Componente editor principal
- ✅ Formulario de información básica
- ✅ Integración de plantilla base
- ✅ Sistema de auto-guardado

**Sprint 3.4 - Planning Editor - Parte 2 (4 días)**
- ✅ Sistema de bloques
- ✅ Drag & drop para reordenar
- ✅ Agregar/eliminar/duplicar bloques
- ✅ Editor WYSIWYG (Quill o TipTap)
- ✅ Tipos de bloques (texto, tabla, lista, encabezado)

**Sprint 3.5 - Integración y Testing (2 días)**
- ✅ Integrar con backend
- ✅ Testing de flujos completos
- ✅ Botones de exportación funcionando
- ✅ Manejo de errores

### Fase 4: Refinamiento y Testing (1 semana)
**Sprint 4.1 - Ajustes de Diseño (2 días)**
- ✅ Ajustar PDF para que sea 100% idéntico
- ✅ Mejorar estilos de Word
- ✅ Validaciones en frontend
- ✅ Mensajes de éxito/error

**Sprint 4.2 - Testing Completo (2 días)**
- ✅ Testing manual de todos los flujos
- ✅ Testing con datos reales
- ✅ Testing de exportación masiva
- ✅ Testing de performance

**Sprint 4.3 - Documentación y Deploy (1 día)**
- ✅ Documentar código
- ✅ Crear guía de usuario
- ✅ Deploy a staging
- ✅ Capacitación a docentes piloto

---

## 14. TESTING

### 14.1 Testing Backend

**Unit Tests:**
- PlanningsService (crear, editar, eliminar, buscar)
- PdfGeneratorService (generación correcta)
- DocxGeneratorService (generación correcta)

**Integration Tests:**
- Endpoints CRUD con autenticación
- Endpoints de exportación
- Validación de permisos (ownership)

**Test Cases:**
```typescript
describe('PlanningsService', () => {
  it('should create a planning for authenticated user', async () => {
    const planning = await service.create(userId, createDto);
    expect(planning.docente.id).toBe(userId);
  });

  it('should not allow user to view other user planning', async () => {
    await expect(service.findOne(planningId, otherUserId))
      .rejects.toThrow(ForbiddenException);
  });

  it('should filter plannings by date range', async () => {
    const plannings = await service.findAll(userId, {
      fecha_inicio: '2026-01-01',
      fecha_fin: '2026-01-31',
    });
    expect(plannings.every(p => 
      p.fecha_inicio >= '2026-01-01' && p.fecha_fin <= '2026-01-31'
    )).toBe(true);
  });
});
```

### 14.2 Testing Frontend

**Unit Tests:**
- PlanningService (métodos HTTP)
- Componentes individuales

**E2E Tests:**
- Flujo completo: crear → editar → exportar
- Drag & drop de bloques
- Auto-guardado
- Exportación de documentos

### 14.3 Testing Manual

**Checklist de Pruebas:**
- [ ] Crear planeación nueva
- [ ] Editar planeación existente
- [ ] Eliminar planeación
- [ ] Buscar con filtros
- [ ] Agregar bloques de todos los tipos
- [ ] Reordenar bloques con drag & drop
- [ ] Duplicar bloques
- [ ] Eliminar bloques
- [ ] Auto-guardado funciona
- [ ] Guardado manual funciona
- [ ] Exportar a PDF (verificar formato idéntico)
- [ ] Exportar a Word (verificar editabilidad)
- [ ] Probar con navegadores: Chrome, Firefox, Safari, Edge
- [ ] Probar en diferentes resoluciones
- [ ] Probar con usuarios reales (docentes)

---

## 15. CASOS DE USO

### CU-01: Crear Nueva Planeación

**Actor:** Docente  
**Precondición:** Usuario autenticado  
**Flujo Principal:**
1. Docente accede a "Mis Planeaciones"
2. Click en "Nueva Planeación"
3. Sistema carga plantilla base con datos del docente
4. Docente completa información básica (título, fechas, materia, grupo)
5. Docente edita/agrega/elimina bloques según necesidad
6. Sistema auto-guarda cada 30 segundos
7. Docente click en "Guardar"
8. Sistema confirma "Planeación guardada"

**Flujo Alternativo:**
- 5a. Docente abandona sin guardar → Sistema muestra advertencia

### CU-02: Editar Planeación Existente

**Actor:** Docente  
**Precondición:** Planeación ya creada  
**Flujo Principal:**
1. Docente accede a lista de planeaciones
2. Click en "Editar" de una planeación
3. Sistema carga contenido de la planeación
4. Docente realiza cambios
5. Sistema auto-guarda cambios
6. Docente sale del editor
7. Sistema confirma guardado

### CU-03: Exportar a PDF

**Actor:** Docente  
**Precondición:** Planeación guardada  
**Flujo Principal:**
1. Docente abre planeación en editor o lista
2. Click en "Exportar a PDF"
3. Sistema genera PDF en backend
4. Sistema descarga archivo al navegador
5. Docente abre PDF y verifica formato

**Postcondición:** PDF idéntico a formato oficial

### CU-04: Exportar a Word

**Actor:** Docente  
**Precondición:** Planeación guardada  
**Flujo Principal:**
1. Docente abre planeación
2. Click en "Exportar a Word"
3. Sistema genera DOCX en backend
4. Sistema descarga archivo
5. Docente abre Word y realiza ajustes finales

**Postcondición:** Documento editable con mismo contenido

### CU-05: Buscar Planeaciones

**Actor:** Docente  
**Flujo Principal:**
1. Docente accede a lista de planeaciones
2. Docente aplica filtros (fecha, materia, texto)
3. Sistema filtra resultados
4. Sistema muestra planeaciones coincidentes

---

## 16. CRITERIOS DE ACEPTACIÓN

### Funcionales

✅ **CR-01:** El docente puede crear, editar y eliminar planeaciones  
✅ **CR-02:** El sistema pre-carga datos del docente automáticamente  
✅ **CR-03:** El editor permite agregar, eliminar y reordenar bloques  
✅ **CR-04:** El sistema guarda automáticamente cada 30 segundos  
✅ **CR-05:** El PDF exportado es idéntico al formato oficial (validado por director)  
✅ **CR-06:** El Word exportado es completamente editable  
✅ **CR-07:** Los docentes solo ven y editan sus propias planeaciones  
✅ **CR-08:** El sistema permite buscar por fecha, materia y texto  
✅ **CR-09:** La exportación se completa en menos de 5 segundos  
✅ **CR-10:** El auto-guardado no interrumpe la edición del usuario  

### No Funcionales

✅ **CR-11:** La interfaz es intuitiva y no requiere capacitación extensa  
✅ **CR-12:** El sistema responde en menos de 1 segundo a acciones del usuario  
✅ **CR-13:** Funciona en Chrome, Firefox, Safari y Edge (últimas versiones)  
✅ **CR-14:** El código sigue los estándares del proyecto existente  
✅ **CR-15:** Todos los endpoints tienen validación de permisos  
✅ **CR-16:** El sistema maneja errores gracefully con mensajes claros  

---

## 📊 MÉTRICAS DE ÉXITO

**Adopción:**
- [ ] 80% de docentes usan el sistema en el primer mes
- [ ] 90% de planeaciones se crean con el sistema (no Word manual)

**Satisfacción:**
- [ ] Puntuación promedio de satisfacción: 4/5 o superior
- [ ] Reducción del 50% en tiempo de elaboración de planeaciones

**Técnicas:**
- [ ] Uptime: 99% o superior
- [ ] Tiempo de respuesta promedio: < 500ms
- [ ] Tiempo de exportación PDF: < 5 segundos

---

## 🔧 DEPENDENCIAS TÉCNICAS

**Backend:**
```json
{
  "puppeteer": "^21.0.0",
  "handlebars": "^4.7.8",
  "docx": "^8.5.0",
  "fs-extra": "^11.2.0"
}
```

**Frontend:**
```json
{
  "@angular/cdk": "^17.0.0",
  "quill": "^1.3.7",
  "date-fns": "^2.30.0"
}
```

---

## 📝 NOTAS ADICIONALES

### Consideraciones Técnicas

1. **JSON en MySQL:**
   - MySQL 5.7+ soporta JSON nativo
   - MariaDB 10.2+ soporta JSON
   - Indexar campos específicos si es necesario

2. **Puppeteer en Producción:**
   - Requiere Chrome headless instalado en servidor
   - Considerar usar Docker con imagen preconfigurada
   - Alternativa: Serverless functions (AWS Lambda, Google Cloud Functions)

3. **Performance de Exportación:**
   - Considerar caché de PDFs ya generados
   - Queue system para exportaciones masivas
   - Límite de generaciones concurrentes

4. **Almacenamiento:**
   - Los PDFs/Word NO se guardan permanentemente
   - Se generan on-demand cada vez
   - Considerar almacenar versiones finales si hay regulaciones

### Futuras Mejoras (Post-MVP)

- Compartir planeaciones entre docentes
- Sistema de templates personalizables por materia
- Historial de versiones (ver cambios anteriores)
- Comentarios y revisiones (director → docente)
- Integración con calendario escolar
- Notificaciones de recordatorio
- Estadísticas de uso
- Exportación masiva (todas las planeaciones de un periodo)

---

## ✅ CHECKLIST DE ENTREGA

**Backend:**
- [ ] Entity y migraciones creadas
- [ ] DTOs y validaciones implementadas
- [ ] Service con CRUD completo
- [ ] Controller con todos los endpoints
- [ ] PDF Generator funcionando
- [ ] Word Generator funcionando
- [ ] Guards de autenticación aplicados
- [ ] Tests unitarios pasando
- [ ] Documentación de código completa

**Frontend:**
- [ ] Módulo planning configurado
- [ ] Service con métodos HTTP
- [ ] Componente de listado funcional
- [ ] Componente editor funcional
- [ ] Sistema de bloques completo
- [ ] Drag & drop implementado
- [ ] Auto-guardado funcionando
- [ ] Botones de exportación funcionando
- [ ] Estilos responsive aplicados

**Documentación:**
- [ ] README actualizado
- [ ] Guía de usuario creada
- [ ] API documentada
- [ ] Video tutorial grabado

**Deploy:**
- [ ] Backend desplegado en staging
- [ ] Frontend desplegado en staging
- [ ] Base de datos migrada
- [ ] Testing en staging completo
- [ ] Capacitación a docentes piloto
- [ ] Feedback recopilado y ajustes hechos
- [ ] Deploy a producción

---

**FIN DEL DOCUMENTO**

**Versión:** 1.0  
**Última actualización:** 25 de febrero de 2026  
**Elaborado por:** Equipo de Desarrollo  
**Aprobado por:** Director Técnico
