import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatDividerModule,
        MatTabsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSnackBarModule,
        MatChipsModule
    ],
    templateUrl: './profile.component.html',
    styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
    user: any = null;

    // Formularios
    passwordForm: FormGroup;
    infoForm: FormGroup;

    // Estados UI
    isEditMode = false;
    hideCurrentPassword = true;
    hideNewPassword = true;
    hideConfirmPassword = true;

    constructor(
        private authService: AuthService,
        private fb: FormBuilder,
        private snackBar: MatSnackBar
    ) {
        this.passwordForm = this.fb.group({
            currentPassword: ['', [Validators.required]],
            newPassword: ['', [Validators.required, Validators.minLength(6)]],
            confirmPassword: ['', [Validators.required]]
        }, { validators: this.passwordMatchValidator });

        this.infoForm = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(3)]],
            email: ['', [Validators.required, Validators.email]]
        });
    }

    passwordMatchValidator(g: FormGroup) {
        return g.get('newPassword')?.value === g.get('confirmPassword')?.value
            ? null : { 'mismatch': true };
    }

    ngOnInit(): void {
        this.user = this.authService.getCurrentUser();
        // Inicializar formulario con datos actuales
        if (this.user) {
            this.infoForm.patchValue({
                name: this.user.name || '',
                email: this.user.email || ''
            });
        }
    }

    toggleEditMode(): void {
        this.isEditMode = !this.isEditMode;
        if (!this.isEditMode && this.user) {
            // Revert changes if cancelled
            this.infoForm.patchValue({
                name: this.user.name || '',
                email: this.user.email || ''
            });
        }
    }

    onSaveInfo(): void {
        if (this.infoForm.valid && this.user?.id) {
            const updatePayload = {
                name: this.infoForm.value.name,
                email: this.infoForm.value.email
            };

            this.authService.updateUser(this.user.id, updatePayload).subscribe({
                next: (res) => {
                    this.snackBar.open('Información actualizada exitosamente. Inicie sesión nuevamente para ver todos los cambios reflejados.', 'Cerrar', {
                        duration: 5000,
                        panelClass: ['success-snackbar']
                    });
                    this.user.name = updatePayload.name;
                    this.user.email = updatePayload.email;
                    this.isEditMode = false;
                },
                error: (err) => {
                    console.error('Error updating profile info', err);
                    this.snackBar.open('Error al actualizar información.', 'Cerrar', {
                        duration: 3000,
                        panelClass: ['error-snackbar']
                    });
                }
            });
        }
    }

    logout(): void {
        this.authService.logout();
    }

    getRoleLabel(role: string): string {
        switch (role?.toLowerCase()) {
            case 'admin': return 'Administrador';
            case 'teacher': return 'Profesor';
            case 'student': return 'Estudiante';
            case 'parent': return 'Padre / Tutor';
            default: return role || 'Usuario';
        }
    }

    onChangePassword() {
        if (this.passwordForm.valid && this.user?.id) {
            const updatePayload = {
                password: this.passwordForm.value.newPassword
            };

            this.authService.updateUser(this.user.id, updatePayload).subscribe({
                next: (res) => {
                    this.snackBar.open('Contraseña actualizada exitosamente', 'Cerrar', {
                        duration: 3000,
                        panelClass: ['success-snackbar']
                    });
                    this.passwordForm.reset();
                    // Reset visibility states
                    this.hideCurrentPassword = true;
                    this.hideNewPassword = true;
                    this.hideConfirmPassword = true;
                },
                error: (err) => {
                    console.error('Error updating profile password', err);
                    this.snackBar.open('Error al actualizar contraseña. Verifica tus datos.', 'Cerrar', {
                        duration: 3000,
                        panelClass: ['error-snackbar']
                    });
                }
            });
        }
    }
}
