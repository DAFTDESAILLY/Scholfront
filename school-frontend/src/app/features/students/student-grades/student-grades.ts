import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { StudentAssignmentsService } from '../../../core/services/student-assignments.service';
import { SubjectsService } from '../../../core/services/subjects.service';
import { AttendanceService } from '../../../core/services/attendance.service';
import { Subject } from '../../../core/models/subject.model';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
@Component({
  selector: 'app-student-grades',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatCardModule,
    MatIconModule,
    MatChipsModule,
    MatSelectModule,
    MatButtonToggleModule,
    MatProgressBarModule,
    MatFormFieldModule
  ],
  template: `
    <div class="grades-container">
      <!-- Resumen de promedios -->
      <div class="summary-cards" *ngIf="processedSubjects.length > 0">
        <mat-card class="summary-card general">
          <div class="icon-box">
            <mat-icon>functions</mat-icon>
          </div>
          <div class="summary-info">
            <span class="summary-label">Promedio General</span>
            <span class="summary-value">{{ calculateGeneralAverage() | number: '1.1-1' }}</span>
          </div>
        </mat-card>

        <mat-card class="summary-card global">
          <div class="icon-box">
            <mat-icon>public</mat-icon>
          </div>
          <div class="summary-info">
            <span class="summary-label">Materias Cursadas</span>
            <span class="summary-value">{{ processedSubjects.length }}</span>
          </div>
        </mat-card>

        <mat-card class="summary-card subjects">
          <div class="icon-box">
            <mat-icon>check_circle</mat-icon>
          </div>
          <div class="summary-info">
            <span class="summary-label">Materias Aprobadas</span>
            <span class="summary-value">{{ getPassedSubjectsCount() }}</span>
          </div>
        </mat-card>

        <mat-card class="summary-card total">
          <div class="icon-box">
            <mat-icon>assignment_turned_in</mat-icon>
          </div>
          <div class="summary-info">
            <span class="summary-label">Total Evaluaciones</span>
            <span class="summary-value">{{ getTotalEvaluationsCount() }}</span>
          </div>
        </mat-card>
      </div>

      <!-- Filtros KISS de Vista -->
      <div class="metrics-filters" *ngIf="processedSubjects.length > 0">
        <div class="filter-group">
          <mat-icon class="filter-icon">filter_list</mat-icon>
          
          <select class="kiss-select" [(ngModel)]="currentView">
            <option value="global">Vista Global (Promedios)</option>
            <option value="subject">Desglose por Materia</option>
          </select>

          <!-- Filtro de materia -->
          <select class="kiss-select" [(ngModel)]="selectedSubjectId" *ngIf="currentView === 'subject'">
            <option *ngFor="let subject of processedSubjects" [value]="subject.subjectId">
              {{ subject.subjectName }} ({{ subject.groupName }})
            </option>
          </select>
        </div>
      </div>

      <!-- VISTA GLOBAL -->
      <div class="global-view" *ngIf="currentView === 'global' && processedSubjects.length > 0">
        <mat-card class="table-card" *ngIf="processedSubjects.length > 0">
            <div class="table-container">
                <table mat-table [dataSource]="processedSubjects" class="global-grades-table">
                    <ng-container matColumnDef="subject">
                        <th mat-header-cell *matHeaderCellDef>Materia</th>
                        <td mat-cell *matCellDef="let element">
                            <div class="subject-cell">
                                <div class="subject-icon-pill">
                                    <mat-icon>book</mat-icon>
                                </div>
                                <div class="title-lines">
                                    <span class="subject-name">{{ element.subjectName }}</span>
                                    <span class="group-tag">{{ element.groupName }}</span>
                                </div>
                            </div>
                        </td>
                    </ng-container>

                    <ng-container matColumnDef="evaluations">
                        <th mat-header-cell *matHeaderCellDef>Rendimiento</th>
                        <td mat-cell *matCellDef="let element">
                            <div class="performance-metrics">
                                <span class="metric" matTooltip="Tareas">📝 {{ element.tasksAverage !== null ? element.tasksAverage : '-' }}</span>
                                <span class="metric" matTooltip="Exámenes">📄 {{ element.examsAverage !== null ? element.examsAverage : '-' }}</span>
                                <span class="metric" matTooltip="Asistencia">✅ {{ element.attendancePercentage !== null ? element.attendancePercentage + '%' : '-' }}</span>
                            </div>
                        </td>
                    </ng-container>

                    <ng-container matColumnDef="average">
                        <th mat-header-cell *matHeaderCellDef>Promedio Final</th>
                        <td mat-cell *matCellDef="let element">
                            <div class="final-score-cell">
                                <span class="score-badge" [class]="getScoreClass(element.finalAverage)">
                                    {{ element.finalAverage | number: '1.1-1' }}
                                </span>
                                <span class="performance-label">{{ getPerformanceLabel(element.finalAverage) }}</span>
                            </div>
                        </td>
                    </ng-container>

                    <tr mat-header-row *matHeaderRowDef="globalColumns"></tr>
                    <tr mat-row *matRowDef="let row; columns: globalColumns;" class="grades-row"></tr>
                </table>
            </div>
        </mat-card>
      </div>

      <!-- VISTA POR MATERIA -->
      <div class="subject-view" *ngIf="currentView === 'subject' && getSelectedSubjectData()">
        <ng-container *ngIf="getSelectedSubjectData() as sbj">
          <mat-card class="subject-detail-card">
            <div class="subject-card-header">
              <div class="subject-main-info">
                <div class="subject-icon-pill">
                  <mat-icon>auto_stories</mat-icon>
                </div>
                <div class="title-lines">
                  <span class="subject-name">{{ sbj.subjectName }}</span>
                  <span class="group-tag">{{ sbj.groupName }}</span>
                </div>
              </div>
              <div class="subject-stat">
                <span class="stat-pill" [class]="getScoreClass(sbj.finalAverage)">
                  PROMEDIO: {{ sbj.finalAverage | number: '1.1-1' }}
                </span>
              </div>
            </div>
            
            <mat-card-content class="detail-content">
              <!-- Desglose de Evaluación -->
              <div class="evaluations-container">
                <div class="eval-header">
                  <span class="h-name">Actividad</span>
                  <span class="h-type">Tipo</span>
                  <span class="h-score">Nota</span>
                </div>
                <div class="eval-rows">
                  <div *ngFor="let evalItem of sbj.detailedEvaluations" class="eval-item">
                    <div class="e-info">
                        <mat-icon class="e-icon">{{ getIconForEvalType(evalItem.type) }}</mat-icon>
                        <div class="e-text">
                            <span class="e-title">{{ evalItem.title }}</span>
                            <span class="e-meta" *ngIf="evalItem.date">{{ evalItem.date | date:'dd MMM yyyy' }}</span>
                        </div>
                    </div>
                    <div class="e-type">
                      <span class="type-tag">{{ getTypeName(evalItem.type) }}</span>
                    </div>
                    <div class="e-score">
                      <span class="score-badge" [class]="getScoreClass(evalItem.score)">{{ evalItem.score }}</span>
                    </div>
                  </div>
                  <div *ngIf="sbj.detailedEvaluations.length === 0" class="empty-evals">
                    <mat-icon>hourglass_empty</mat-icon>
                    <p>No hay evaluaciones registradas para esta materia.</p>
                  </div>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </ng-container>
      </div>

      <!-- Empty state -->
      <ng-template #noGrades>
        <mat-card class="no-data-card glass-panel" *ngIf="processedSubjects.length === 0">
          <div class="no-data">
            <mat-icon>auto_awesome_motion</mat-icon>
            <p>No se encontraron inscripciones o calificaciones para este estudiante.</p>
          </div>
        </mat-card>
      </ng-template>
    </div>
  `,
  styles: [`
    .grades-container {
      padding: 8px;
      animation: fadeIn 0.5s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* Summary Cards - Mejoradas */
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 36px;
    }

    .summary-card {
      padding: 24px !important;
      border: none !important;
      border-radius: 16px !important;
      background: white !important;
      box-shadow: 0 2px 12px rgba(0,0,0,0.06) !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      gap: 18px !important;
      overflow: hidden;
      position: relative;
      transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: pointer;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        right: 0;
        width: 80px;
        height: 80px;
        border-radius: 50%;
        opacity: 0.08;
        transition: transform 0.4s ease;
      }

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0,0,0,0.12) !important;

        &::before {
          transform: scale(1.4);
        }

        .icon-box {
          transform: scale(1.08);
        }
      }
    }

    .summary-card.general::before { background: #10b981; }
    .summary-card.global::before { background: #3b82f6; }
    .summary-card.subjects::before { background: #8b5cf6; }
    .summary-card.total::before { background: #f59e0b; }

    .icon-box {
      width: 56px;
      height: 56px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      z-index: 1;
      transition: transform 0.3s ease;
    }

    .icon-box mat-icon { 
      font-size: 28px; 
      width: 28px; 
      height: 28px; 
    }

    .summary-card.general .icon-box { 
      background: rgba(16, 185, 129, 0.12); 
      color: #10b981;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.15);
    }
    .summary-card.global .icon-box { 
      background: rgba(59, 130, 246, 0.12); 
      color: #3b82f6;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
    }
    .summary-card.subjects .icon-box { 
      background: rgba(139, 92, 246, 0.12); 
      color: #8b5cf6;
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.15);
    }
    .summary-card.total .icon-box { 
      background: rgba(245, 158, 11, 0.12); 
      color: #f59e0b;
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.15);
    }

    .summary-info { 
      display: flex; 
      flex-direction: column;
      z-index: 1;
    }
    .summary-label { 
      font-size: 11px; 
      color: #64748b; 
      font-weight: 600; 
      text-transform: uppercase; 
      letter-spacing: 0.6px; 
      margin-bottom: 4px; 
    }
    .summary-value { 
      font-size: 26px; 
      font-weight: 700; 
      color: #1e293b;
      line-height: 1; 
    }

    /* Grid layout - Mejorado */
    .subject-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 24px;
    }

    .subject-card {
      height: 100%;
      border-radius: 16px !important;
      border: 1px solid #e2e8f0 !important;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04) !important;
      transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
      background: white !important;
      padding: 0 !important;
      overflow: hidden;
    }

    .subject-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 12px 28px rgba(0,0,0,0.12) !important;
      border-color: #3b82f6 !important;
    }

    .subject-card-header {
      padding: 20px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #f1f5f9;
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.02) 0%, rgba(139, 92, 246, 0.02) 100%);
    }

    .subject-main-info { 
      display: flex; 
      align-items: center; 
      gap: 14px; 
    }
    
    .subject-icon-pill {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #475569;
      box-shadow: 0 2px 6px rgba(0,0,0,0.04);
      transition: all 0.3s ease;
    }

    .subject-card:hover .subject-icon-pill {
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      color: white;
      transform: rotate(5deg);
    }

    .subject-icon-pill mat-icon { 
      font-size: 22px; 
      width: 22px; 
      height: 22px; 
    }

    .title-lines { 
      display: flex; 
      flex-direction: column;
      gap: 2px; 
    }
    .subject-name { 
      font-size: 16px; 
      font-weight: 700; 
      color: #1e293b; 
      line-height: 1.3; 
    }
    .group-tag { 
      font-size: 11px; 
      color: #94a3b8; 
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .stat-pill {
      padding: 6px 14px;
      border-radius: 20px;
      font-weight: 700;
      font-size: 14px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.08);
      transition: all 0.3s ease;
    }

    .subject-card:hover .stat-pill {
      transform: scale(1.08);
    }

    .stat-pill.excellent { 
      background: var(--color-success-light); 
      color: var(--color-success-dark); 
    }
    .stat-pill.good { 
      background: var(--primary-light); 
      color: var(--primary-dark); 
    }
    .stat-pill.regular { 
      background: var(--color-warning-light); 
      color: var(--color-warning-dark); 
    }
    .stat-pill.poor { 
      background: var(--color-danger-light); 
      color: var(--color-danger-dark); 
    }

    /* Evaluations list - Mejorada */
    mat-card-content { 
      padding: 0 !important; 
    }

    .evaluations-container {
      padding: 8px 0;
    }

    .eval-header {
      display: flex;
      justify-content: space-between;
      padding: 12px 24px 8px;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      color: #94a3b8;
      letter-spacing: 0.6px;
      border-bottom: 1px solid #f8fafc;
    }

    .eval-rows { 
      display: flex; 
      flex-direction: column; 
      max-height: 240px; 
      overflow-y: auto;
      overflow-x: hidden;
    }

    .eval-rows::-webkit-scrollbar {
      width: 6px;
    }

    .eval-rows::-webkit-scrollbar-track {
      background: #f8fafc;
    }

    .eval-rows::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 3px;
    }

    .eval-rows::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }
    
    .eval-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 24px;
      transition: all 0.25s ease;
      border-bottom: 1px solid #f8fafc;
      position: relative;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 3px;
        background: #3b82f6;
        transform: scaleX(0);
        transform-origin: left;
        transition: transform 0.3s ease;
      }

      &:hover {
        background: linear-gradient(90deg, rgba(59, 130, 246, 0.04) 0%, transparent 100%);
        padding-left: 28px;

        &::before {
          transform: scaleX(1);
        }
      }
    }

    .e-info { 
      display: flex; 
      flex-direction: column;
      gap: 4px; 
    }
    .e-title { 
      font-size: 14px; 
      font-weight: 600; 
      color: #334155;
      line-height: 1.3; 
    }
    .e-meta { 
      font-size: 11px; 
      color: #94a3b8;
      font-weight: 500; 
    }

    .score-badge {
      font-size: 15px;
      font-weight: 700;
      min-width: 32px;
      text-align: right;
      padding: 4px 8px;
      border-radius: 6px;
      transition: all 0.3s ease;
    }

    .eval-item:hover .score-badge {
      transform: scale(1.12);
    }

    .score-badge.excellent { 
      color: #059669;
      background: rgba(5, 150, 105, 0.08);
    }
    .score-badge.good { 
      color: #2563eb;
      background: rgba(37, 99, 235, 0.08);
    }
    .score-badge.regular { 
      color: #d97706;
      background: rgba(217, 119, 6, 0.08);
    }
    .score-badge.poor { 
      color: #dc2626;
      background: rgba(220, 38, 38, 0.08);
    }

    /* Empty states - Mejorados */
    .empty-card { 
      opacity: 0.75;
      transition: opacity 0.3s ease;
    }

    .empty-card:hover {
      opacity: 0.9;
    }

    .empty-state-inner {
      padding: 48px 24px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      color: #94a3b8;
    }
    .empty-state-inner mat-icon { 
      font-size: 48px; 
      width: 48px; 
      height: 48px; 
      margin-bottom: 12px; 
      opacity: 0.4;
      color: #cbd5e1;
    }
    .empty-state-inner p { 
      font-size: 13px; 
      font-weight: 600; 
      margin: 0;
      color: #94a3b8; 
    }

    .no-data-card {
      padding: 80px 40px !important;
      text-align: center;
      border-radius: 20px !important;
      border: 2px dashed #e2e8f0 !important;
      background: linear-gradient(135deg, rgba(248, 250, 252, 0.5) 0%, rgba(241, 245, 249, 0.5) 100%) !important;
    }
    .no-data mat-icon { 
      font-size: 80px; 
      width: 80px; 
      height: 80px; 
      color: #cbd5e1; 
      margin-bottom: 20px;
      animation: float 3s ease-in-out infinite;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }

    .no-data p { 
      color: #64748b; 
      font-size: 16px; 
      font-weight: 600;
      margin: 0; 
    }

    /* Responsive */
    @media (max-width: 1200px) {
      .subject-grid { 
        grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); 
      }
    }

    /* FILTROS KISS */
    .metrics-filters {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      margin-bottom: 24px;
    }

    .filter-group {
      display: flex;
      align-items: center;
      gap: 12px;
      background: white;
      padding: 10px 16px;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      border: 1px solid var(--neutral-100);
      flex-wrap: wrap;
    }

    .filter-icon {
      color: var(--primary-color);
      font-size: 22px;
      width: 22px;
      height: 22px;
    }

    .kiss-select {
      border: 1px solid var(--neutral-200);
      outline: none;
      background: var(--neutral-50);
      border-radius: 8px;
      padding: 8px 36px 8px 16px;
      font-size: 0.9rem;
      color: var(--neutral-800);
      font-family: inherit;
      cursor: pointer;
      transition: all 0.2s ease;
      -webkit-appearance: none;
      -moz-appearance: none;
      appearance: none;
      background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234a5568' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 12px center;
      background-size: 14px;

      &:hover {
        background-color: var(--neutral-100);
        border-color: var(--neutral-300);
      }
      
      &:focus {
        border-color: var(--primary-light);
        box-shadow: 0 0 0 3px rgba(236, 188, 188, 0.2);
      }
    }

    .table-card {
        border-radius: 16px;
        border: 1px solid var(--neutral-200);
        overflow: hidden;
        background: white !important;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06) !important;
    }

    .global-grades-table {
        width: 100%;

        th {
            background: linear-gradient(135deg, rgba(184, 197, 224, 0.12) 0%, rgba(168, 184, 216, 0.12) 100%);
            font-weight: 700;
            color: #1e293b;
            font-size: 13px;
            padding: 20px 16px !important;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            border-bottom: 2px solid rgba(184, 197, 224, 0.3);
        }

        td {
            padding: 16px !important;
            border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        }
    }

    .grades-row {
        transition: all 0.25s ease;
        &:hover {
            background-color: rgba(184, 197, 224, 0.06);
            transform: scale(1.002);
        }
    }

    .subject-cell {
        display: flex;
        align-items: center;
        gap: 14px;
    }

    .performance-metrics {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
    }

    .metric {
        background: #f1f5f9;
        padding: 4px 10px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
        color: #475569;
    }

    .final-score-cell {
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .performance-label {
        font-size: 12px;
        font-weight: 600;
        color: #64748b;
    }

    .subject-detail-card {
        border-radius: 16px !important;
        border: 1px solid #e2e8f0 !important;
        box-shadow: 0 4px 16px rgba(0,0,0,0.06) !important;
        background: white !important;
        padding: 0 !important;
        overflow: hidden;
    }

    .eval-header {
      display: flex;
      padding: 12px 24px 8px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      color: #94a3b8;
      letter-spacing: 0.6px;
      border-bottom: 1px solid #e2e8f0;
    }

    .h-name { flex: 2; }
    .h-type { flex: 1; text-align: center; }
    .h-score { flex: 1; text-align: right; }

    .eval-item {
      display: flex;
      align-items: center;
      padding: 16px 24px;
      transition: all 0.25s ease;
      border-bottom: 1px solid #f8fafc;
      position: relative;
    }

    .eval-item:hover {
        background: rgba(184, 197, 224, 0.06);
    }

    .e-info { 
      flex: 2;
      display: flex; 
      align-items: center;
      gap: 12px; 
    }

    .e-type {
        flex: 1;
        text-align: center;
    }

    .e-score {
        flex: 1;
        text-align: right;
    }

    .e-icon {
        color: #94a3b8;
        background: #f1f5f9;
        padding: 8px;
        border-radius: 10px;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .type-tag {
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        padding: 4px 10px;
        background: #e2e8f0;
        color: #475569;
        border-radius: 12px;
    }

    .empty-evals {
        padding: 40px;
        text-align: center;
        color: #94a3b8;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
    }

    .empty-evals mat-icon {
        font-size: 40px;
        height: 40px;
        width: 40px;
    }
  `]
})
export class StudentGradesComponent implements OnInit {
  @Input() studentId?: number;

  currentView: 'global' | 'subject' = 'global';
  selectedSubjectId: number | null = null;

  assignments: any[] = [];
  subjects: Subject[] = [];
  processedSubjects: any[] = [];

  globalColumns: string[] = ['subject', 'evaluations', 'average'];

  constructor(
    private studentAssignmentsService: StudentAssignmentsService,
    private subjectsService: SubjectsService,
    private attendanceService: AttendanceService,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    if (!this.studentId) {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) this.studentId = +id;
    }

    if (this.studentId) {
      this.loadGrades();
    }
  }

  loadGrades() {
    // 1. Fetch Assignments (with grades included) and Subjects
    forkJoin({
      assignments: this.studentAssignmentsService.findByStudent(this.studentId!),
      subjects: this.subjectsService.getAll()
    }).subscribe(({ assignments, subjects }) => {
      this.assignments = assignments;
      this.subjects = subjects;

      const groupIds = assignments.map(a => a.groupId);
      const studentSubjects = subjects.filter(s => groupIds.includes(s.groupId));

      if (studentSubjects.length > 0) {
        this.selectedSubjectId = studentSubjects[0].id;
      }

      // 2. Fetch attendance for all related subjects for this student
      const attendanceObservables = studentSubjects.map(subj =>
        this.attendanceService.getStudentAttendance(this.studentId!, subj.id).pipe(
          catchError(() => of([]))
        )
      );

      if (attendanceObservables.length > 0) {
        forkJoin(attendanceObservables).subscribe(attendancesArray => {
          this.processGradesData(studentSubjects, assignments, attendancesArray);
        });
      } else {
        this.processedSubjects = [];
      }
    });
  }

  processGradesData(studentSubjects: Subject[], assignments: any[], attendancesArray: any[][]) {
    const results: any[] = [];

    studentSubjects.forEach((subject, index) => {
      const assignment = assignments.find(a => a.groupId === subject.groupId);
      const attendances = attendancesArray[index] || [];
      const scale = subject.gradingScale || { homework: 30, exam: 70 };
      const grades = assignment?.grades?.filter((g: any) => g.evaluationItem?.subjectId === subject.id) || [];

      // 1. Calcular Asistencia
      let attendancePercentage = 0;
      let attendanceAverage = 0;
      let attendanceDisplay: any = null;

      if (attendances.length > 0) {
        let presentCount = 0;
        let lateCount = 0;
        let sumScore = 0;

        attendances.forEach((a: any) => {
          if (a.status === 'present' || a.status === 'excused') {
            presentCount++;
            sumScore += 100;
          } else if (a.status === 'late') {
            lateCount++;
            sumScore += 50;
          }
        });

        attendancePercentage = Math.round(((presentCount + (lateCount * 0.5)) / attendances.length) * 100);
        attendanceAverage = Math.round(sumScore / attendances.length);

        attendanceDisplay = {
          title: 'Asistencia Total',
          type: 'attendance',
          date: null,
          score: attendanceAverage
        };
      }

      // 2. Categorizar calificaciones
      let tasks: any[] = [];
      let exams: any[] = [];
      let projects: any[] = [];

      const detailedEvaluations: any[] = [];

      grades.forEach((g: any) => {
        const item = g.evaluationItem;
        const evalObj = {
          id: g.id,
          title: item?.name || 'Evaluación',
          type: item?.type || 'exam',
          date: item?.dueDate,
          score: Number(g.score || 0)
        };
        detailedEvaluations.push(evalObj);

        if (item?.type === 'homework' || item?.name?.toLowerCase().includes('tarea')) tasks.push(evalObj);
        else if (item?.type === 'project' || item?.name?.toLowerCase().includes('proyecto')) projects.push(evalObj);
        else exams.push(evalObj);
      });

      if (attendanceDisplay && scale['attendance']) {
        detailedEvaluations.push(attendanceDisplay);
      }

      const tasksAvg = tasks.length > 0 ? tasks.reduce((sum, t) => sum + t.score, 0) / tasks.length : null;
      const examsAvg = exams.length > 0 ? exams.reduce((sum, e) => sum + e.score, 0) / exams.length : null;
      const projAvg = projects.length > 0 ? projects.reduce((sum, p) => sum + p.score, 0) / projects.length : null;

      // 3. Calcular Promedio Final según la escala evaluativa
      let finalAverage = 0;
      let scaleTotal = 0;

      Object.keys(scale).forEach(key => {
        const weight = scale[key] / 100;
        scaleTotal += scale[key];

        if (key === 'homework' && tasksAvg !== null) finalAverage += tasksAvg * weight;
        else if (key === 'exam' && examsAvg !== null) finalAverage += examsAvg * weight;
        else if (key === 'project' && projAvg !== null) finalAverage += projAvg * weight;
        else if (key === 'attendance' && attendanceDisplay) finalAverage += attendanceAverage * weight;
      });

      // Si la escala no suma 100 pero hay datos, normalizar
      if (scaleTotal > 0 && finalAverage > 0 && scaleTotal < 100) {
        finalAverage = (finalAverage / (scaleTotal / 100));
      }

      results.push({
        subjectId: subject.id,
        subjectName: subject.name,
        groupName: assignment?.group?.name || 'N/A',
        gradingScale: scale,
        tasksAverage: tasksAvg !== null ? Math.round(tasksAvg * 10) / 10 : null,
        examsAverage: examsAvg !== null ? Math.round(examsAvg * 10) / 10 : null,
        projectsAverage: projAvg !== null ? Math.round(projAvg * 10) / 10 : null,
        attendancePercentage: attendances.length > 0 ? attendancePercentage : null,
        finalAverage: Math.round(finalAverage * 10) / 10,
        detailedEvaluations: detailedEvaluations.sort((a, b) => (new Date(b.date).getTime() || 0) - (new Date(a.date).getTime() || 0))
      });
    });

    this.processedSubjects = results;
  }

  getSelectedSubjectData() {
    if (!this.selectedSubjectId) return null;
    const targetId = Number(this.selectedSubjectId);
    return this.processedSubjects.find(s => s.subjectId === targetId);
  }

  calculateGeneralAverage(): number {
    const validSubjects = this.processedSubjects.filter(s => s.finalAverage > 0);
    if (validSubjects.length === 0) return 0;
    const sum = validSubjects.reduce((acc, s) => acc + s.finalAverage, 0);
    return sum / validSubjects.length;
  }

  getPassedSubjectsCount(): number {
    return this.processedSubjects.filter(s => s.finalAverage >= 60).length;
  }

  getTotalEvaluationsCount(): number {
    return this.processedSubjects.reduce((total, s) => total + s.detailedEvaluations.length, 0);
  }

  getScoreClass(score: any): string {
    if (score === null || score === undefined || score === '') return '';
    const numScore = Number(score);
    if (numScore >= 90) return 'excellent';
    if (numScore >= 70) return 'good';
    if (numScore >= 60) return 'regular';
    return 'poor';
  }

  getPerformanceLabel(score: any): string {
    if (!score) return 'Sin Evaluar';
    if (score >= 90) return 'Sobresaliente';
    if (score >= 70) return 'Bueno';
    if (score >= 60) return 'Suficiente';
    return 'Insuficiente';
  }

  getIconForEvalType(type: string): string {
    switch (type) {
      case 'homework': return 'edit_document';
      case 'exam': return 'assignment';
      case 'project': return 'architecture';
      case 'attendance': return 'how_to_reg';
      default: return 'task';
    }
  }

  getTypeName(type: string): string {
    switch (type) {
      case 'homework': return 'Tarea';
      case 'exam': return 'Examen';
      case 'project': return 'Proyecto';
      case 'attendance': return 'Asistencia';
      default: return 'Actividad';
    }
  }
}
