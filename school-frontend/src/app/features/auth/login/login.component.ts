import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { OnInit } from '@angular/core';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink,
        MatCardModule,
        MatInputModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatCheckboxModule
    ],
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
    loginForm: FormGroup;
    hidePassword = true;
    isRemembered = false;

    constructor(
        private fb: FormBuilder,
        private authService: AuthService,
        private router: Router,
        private notificationService: NotificationService
    ) {
        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(6)]],
            rememberMe: [false]
        });

        // Detectar si cambian los campos manualmente para volver a habilitar el ojito
        this.loginForm.get('password')?.valueChanges.subscribe(() => {
            if (this.isRemembered && this.loginForm.get('password')?.dirty) {
                this.isRemembered = false;
            }
        });
    }

    ngOnInit() {
        const savedEmail = localStorage.getItem('rememberedEmail');
        const savedPassword = localStorage.getItem('rememberedPassword'); // Nota: btoa/atob por simplicidad básica

        if (savedEmail && savedPassword) {
            this.loginForm.patchValue({
                email: savedEmail,
                password: atob(savedPassword),
                rememberMe: true
            });
            this.isRemembered = true;
            this.hidePassword = true;
        }
    }

    onSubmit() {
        if (this.loginForm.valid) {
            const formValues = this.loginForm.value;

            // Manejar Recordarme
            if (formValues.rememberMe) {
                localStorage.setItem('rememberedEmail', formValues.email);
                localStorage.setItem('rememberedPassword', btoa(formValues.password));
            } else {
                localStorage.removeItem('rememberedEmail');
                localStorage.removeItem('rememberedPassword');
            }

            this.authService.login(formValues).subscribe({
                next: (response) => {
                    console.log('✅ Login exitoso:', response);
                    console.log('✅ Token guardado');

                    // Verificar que el usuario se puede obtener
                    const currentUser = this.authService.getCurrentUser();
                    console.log('✅ Usuario actual:', currentUser);

                    this.notificationService.success('Login exitoso');
                    this.router.navigate(['/dashboard']);
                },
                error: (err) => {
                    console.error('❌ Error en login:', err);
                    this.notificationService.error('Error al iniciar sesión');
                }
            });
        } else {
            this.notificationService.error('Por favor completa todos los campos correctamente');
        }
    }
}