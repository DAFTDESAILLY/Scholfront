import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { ApiNotificationService, ApiNotification } from '../../core/services/api-notification.service';
import { Subscription } from 'rxjs';

interface NavItem {
    label: string;
    icon: string;
    route: string;
    badge?: string;
}

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        RouterLinkActive,
        MatListModule,
        MatIconModule,
        MatButtonModule,
        MatTooltipModule,
        MatBadgeModule,
        MatMenuModule
    ],
    templateUrl: './sidebar.component.html',
    styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
    isCollapsed = false;
    unreadCount = 0;
    notifications: ApiNotification[] = [];
    private subscriptions = new Subscription();

    navItems: NavItem[] = [
        { label: 'Tablero', icon: 'dashboard', route: '/dashboard' },
        { label: 'Académico', icon: 'school', route: '/contexts' },
        { label: 'Periodos', icon: 'date_range', route: '/periods' },
        { label: 'Materias', icon: 'library_books', route: '/subjects' },
        { label: 'Grupos', icon: 'class', route: '/groups' },
        { label: 'Estudiantes', icon: 'people', route: '/students' },
        { label: 'Asistencia', icon: 'event_available', route: '/evaluations/attendance' },
        { label: 'Evaluaciones', icon: 'assignment', route: '/evaluations/definitions' },
        { label: 'Calificaciones', icon: 'grade', route: '/evaluations/grading' },
        { label: 'Planeación', icon: 'edit_calendar', route: '/planning' },
        { label: 'Consentimientos', icon: 'privacy_tip', route: '/consents' },
        { label: 'Registros', icon: 'description', route: '/records' }
    ];

    constructor(private notificationService: ApiNotificationService) { }

    ngOnInit() {
        this.subscriptions.add(
            this.notificationService.unreadCount$.subscribe(count => {
                this.unreadCount = count;
            })
        );
        this.subscriptions.add(
            this.notificationService.notifications$.subscribe(notifs => {
                this.notifications = notifs;
            })
        );
        this.notificationService.loadNotifications();
    }

    ngOnDestroy() {
        this.subscriptions.unsubscribe();
    }

    toggleSidebar() {
        this.isCollapsed = !this.isCollapsed;
    }

    markAsRead(notification: ApiNotification) {
        if (!notification.isRead) {
            this.notificationService.markAsRead(notification.id).subscribe();
        }
    }

    markAllAsRead(event: Event) {
        event.stopPropagation();
        this.notificationService.markAllAsRead().subscribe();
    }
}
