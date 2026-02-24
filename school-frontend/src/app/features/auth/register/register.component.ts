import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink,
        MatCardModule,
        MatInputModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule
    ],
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
    registerForm: FormGroup;
    hidePassword = true;

    constructor(
        private fb: FormBuilder,
        private authService: AuthService,
        private router: Router,
        private notificationService: NotificationService
    ) {
        this.registerForm = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(3)]],
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(6)]]
        });
    }

    onSubmit() {
        if (this.registerForm.valid) {
            this.authService.register(this.registerForm.value).subscribe({
                next: () => {
                    this.authService.login({
                        email: this.registerForm.value.email,
                        password: this.registerForm.value.password
                    }).subscribe({
                        next: () => {
                            this.notificationService.success('Registro exitoso. ¡Bienvenido!');
                            this.router.navigate(['/dashboard']);
                        },
                        error: () => {
                            this.notificationService.success('Registro exitoso. Por favor, inicia sesión.');
                            this.router.navigate(['/auth/login']);
                        }
                    });
                },
                error: (err) => {
                    // Error handled by interceptor
                }
            });
        }
    }

    /**
     * Calcula la fortaleza de la contraseña basada en:
     * - Longitud mínima de 8 caracteres
     * - Contiene mayúsculas
     * - Contiene minúsculas
     * - Contiene números
     * - Contiene caracteres especiales
     */
    getPasswordStrength(): 'weak' | 'medium' | 'strong' {
        const password = this.registerForm.get('password')?.value || '';
        
        if (!password || password.length === 0) {
            return 'weak';
        }

        let strength = 0;

        // Longitud adecuada (8+ caracteres)
        if (password.length >= 8) strength++;
        
        // Contiene mayúsculas
        if (/[A-Z]/.test(password)) strength++;
        
        // Contiene minúsculas
        if (/[a-z]/.test(password)) strength++;
        
        // Contiene números
        if (/[0-9]/.test(password)) strength++;
        
        // Contiene caracteres especiales
        if (/[^A-Za-z0-9]/.test(password)) strength++;

        // Clasificar fortaleza
        if (strength <= 2) return 'weak';
        if (strength <= 3) return 'medium';
        return 'strong';
    }

    /**
     * Retorna la etiqueta de fortaleza de contraseña en español
     */
    getPasswordStrengthLabel(): string {
        const strength = this.getPasswordStrength();
        const labels: Record<'weak' | 'medium' | 'strong', string> = {
            weak: 'Débil',
            medium: 'Media',
            strong: 'Fuerte'
        };
        return labels[strength];
    }
}
