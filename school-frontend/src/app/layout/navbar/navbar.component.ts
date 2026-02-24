import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { Subject as RxSubject, Observable, combineLatest, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, map } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import { StudentsService } from '../../core/services/students.service';
import { GroupsService } from '../../core/services/groups.service';
import { SubjectsService } from '../../core/services/subjects.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [
        CommonModule,
        MatToolbarModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatBadgeModule,
        MatProgressSpinnerModule,
        RouterLink
    ],
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
    @Output() toggleSidenav = new EventEmitter<void>();

    // Mock data for UI - In a real app this would come from services
    notifications = 3;
    user = {
        name: 'Maestra',
        avatar: 'assets/avatar-placeholder.png' // Ensure this exists or use a generic icon
    };

    // Search state
    private searchSubject = new RxSubject<string>();
    searchResults$: Observable<{ students: any[], groups: any[], subjects: any[] }> | null = null;
    isSearching = false;
    showResults = false;

    constructor(
        public authService: AuthService,
        private studentsService: StudentsService,
        private groupsService: GroupsService,
        private subjectsService: SubjectsService
    ) {
        // basic user name sync if available
        const currentUser = this.authService.getCurrentUser();
        if (currentUser) {
            this.user.name = currentUser.email || 'Maestra';
        }
    }

    ngOnInit() {
        this.searchResults$ = this.searchSubject.pipe(
            debounceTime(300),
            distinctUntilChanged(),
            switchMap(term => {
                if (!term || !term.trim()) {
                    this.showResults = false;
                    this.isSearching = false;
                    return of({ students: [], groups: [], subjects: [] });
                }

                this.isSearching = true;
                this.showResults = true;
                const termLower = term.toLowerCase().trim();

                return combineLatest([
                    this.studentsService.search(termLower).pipe(
                        map(students => students.slice(0, 5))
                    ),
                    this.groupsService.getAll().pipe(
                        map(groups => groups.filter(g =>
                            g.name && g.name.toLowerCase().includes(termLower)
                        ).slice(0, 5))
                    ),
                    this.subjectsService.getAll().pipe(
                        map(subjects => subjects.filter(s =>
                            s.name && s.name.toLowerCase().includes(termLower)
                        ).slice(0, 5))
                    )
                ]).pipe(
                    map(([students, groups, subjects]) => {
                        this.isSearching = false;
                        return { students, groups, subjects };
                    })
                );
            })
        );
    }

    onSearch(event: Event) {
        const value = (event.target as HTMLInputElement).value;
        this.searchSubject.next(value);
    }

    onSearchFocus(event: Event) {
        const value = (event.target as HTMLInputElement).value;
        if (value.trim()) {
            this.showResults = true;
        }
    }

    onSearchBlur() {
        this.showResults = false;
    }

    closeSearch() {
        this.showResults = false;
    }

    onLogout() {
        this.authService.logout();
    }
}
