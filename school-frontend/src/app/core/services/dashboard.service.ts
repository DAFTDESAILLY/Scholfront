import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface DashboardStats {
    totalStudents: number;
    totalGroups: number;
    totalSubjects: number;
    activePeriods: number;
}

export interface RecentActivity {
    id: number;
    description: string;
    date: Date;
    type: 'info' | 'warning' | 'success';
}

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private apiUrl = `${environment.apiUrl}/dashboard`;

    constructor(
        private http: HttpClient
    ) { }

    getStats(): Observable<DashboardStats> {
        return this.http.get<DashboardStats>(`${this.apiUrl}/summary`).pipe(
            catchError(error => {
                console.error('Error fetching dashboard stats:', error);
                return of({
                    totalStudents: 0,
                    totalGroups: 0,
                    totalSubjects: 0,
                    activePeriods: 0
                });
            })
        );
    }

    getRecentActivity(): Observable<RecentActivity[]> {
        return this.http.get<RecentActivity[]>(`${this.apiUrl}/recent-activity`).pipe(
            catchError(error => {
                console.error('Error fetching explicit recent activity:', error);
                return of([
                    { id: 1, description: 'System initialized', date: new Date(), type: 'info' as 'info' }
                ]);
            })
        );
    }
}
