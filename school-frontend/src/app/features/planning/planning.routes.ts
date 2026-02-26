import { Routes } from '@angular/router';
import { PlanningListComponent } from './components/planning-list/planning-list.component';
import { PlanningEditorComponent } from './components/planning-editor/planning-editor.component';

export const PLANNING_ROUTES: Routes = [
    {
        path: '',
        component: PlanningListComponent,
    },
    {
        path: 'new',
        component: PlanningEditorComponent,
    },
    {
        path: 'edit/:id',
        component: PlanningEditorComponent,
    },
];
