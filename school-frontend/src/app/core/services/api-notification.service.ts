import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ApiNotification {
    id: number;
    userId: number;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error' | 'agenda';
    isRead: boolean;
    actionUrl?: string;
    createdAt: Date;
}

@Injectable({
    providedIn: 'root'
})
export class ApiNotificationService {
    private apiUrl = `${environment.apiUrl}/notifications`;

    private notificationsSubject = new BehaviorSubject<ApiNotification[]>([]);
    public notifications$ = this.notificationsSubject.asObservable();

    private unreadCountSubject = new BehaviorSubject<number>(0);
    public unreadCount$ = this.unreadCountSubject.asObservable();

    constructor(private http: HttpClient) { }

    loadNotifications(): void {
        this.http.get<ApiNotification[]>(this.apiUrl).subscribe(notifications => {
            this.notificationsSubject.next(notifications);
            this.updateUnreadCount(notifications);
        });
    }

    private updateUnreadCount(notifications: ApiNotification[]): void {
        const count = notifications.filter(n => !n.isRead).length;
        this.unreadCountSubject.next(count);
    }

    markAsRead(id: number): Observable<any> {
        return this.http.patch(`${this.apiUrl}/${id}/read`, {}).pipe(
            tap(() => {
                const current = this.notificationsSubject.value;
                const updated = current.map(n => n.id === id ? { ...n, isRead: true } : n);
                this.notificationsSubject.next(updated);
                this.updateUnreadCount(updated);
            })
        );
    }

    markAllAsRead(): Observable<any> {
        return this.http.patch(`${this.apiUrl}/read-all`, {}).pipe(
            tap(() => {
                const current = this.notificationsSubject.value;
                const updated = current.map(n => ({ ...n, isRead: true }));
                this.notificationsSubject.next(updated);
                this.updateUnreadCount(updated);
            })
        );
    }
}
