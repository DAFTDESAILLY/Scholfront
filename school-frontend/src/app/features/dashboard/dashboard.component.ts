import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatGridListModule } from '@angular/material/grid-list';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { DashboardService, DashboardStats, RecentActivity } from '../../core/services/dashboard.service';
import { HelpIconComponent } from '../../shared/components/help-icon/help-icon.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatGridListModule,
    RouterLink
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  activities: RecentActivity[] = [];
  user = { name: '' };
  today = new Date();

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService
  ) {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && currentUser.name) {
      this.user.name = currentUser.name;
    }
  }

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    console.log('🔄 Cargando datos del dashboard...');
    
    this.dashboardService.getStats()
      .pipe(
        catchError(error => {
          console.error('❌ Error al cargar estadísticas:', error);
          console.warn('⚠️ No se pudieron cargar las estadísticas del dashboard. Mostrando valores por defecto.');
          
          // Retornar stats vacíos como fallback
          return of({
            totalStudents: 0,
            totalGroups: 0,
            totalSubjects: 0,
            activePeriods: 0
          });
        })
      )
      .subscribe({
        next: (data) => {
          console.log('✅ Estadísticas recibidas en componente:', data);
          this.stats = data;
        },
        error: (err) => {
          console.error('❌ Error inesperado al suscribirse:', err);
          this.stats = {
            totalStudents: 0,
            totalGroups: 0,
            totalSubjects: 0,
            activePeriods: 0
          };
        }
      });

    this.dashboardService.getRecentActivity()
      .pipe(
        catchError(error => {
          console.warn('No se pudo cargar la actividad reciente. Backend no disponible.');
          return of([]);
        })
      )
      .subscribe(data => this.activities = data);
  }
}
