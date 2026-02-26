import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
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
    private router = inject(Router);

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
