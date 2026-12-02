import { Component, inject, signal, DestroyRef } from '@angular/core';
import { FormBuilder,ReactiveFormsModule,Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../../core/services/auth.service';
import { ActivatedRoute } from '@angular/router';
@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule
  ],

  templateUrl: './login.html',

  styleUrl: './login.scss'
})
export class Login {

  private readonly fb = inject(FormBuilder);

  private readonly authService =
    inject(AuthService);

  private readonly router = inject(Router);

  private readonly destroyRef =
    inject(DestroyRef);
private readonly route =
  inject(ActivatedRoute);

readonly sessionExpired =
  this.route.snapshot.queryParamMap
    .get('reason') === 'expired';
  isLoading = signal(false);

  showPassword = signal(false);

  errorMessage = signal('');

  readonly loginForm =
    this.fb.nonNullable.group({

      email: [
        '',
        [
          Validators.required,
          Validators.email
        ]
      ],

      password: [
        '',
        Validators.required
      ]

    });

  get email() {
    return this.loginForm.controls.email;
  }

  get password() {
    return this.loginForm.controls.password;
  }

  togglePassword(): void {

    this.showPassword.update(
      value => !value
    );

  }

  login(): void {

    if (this.isLoading()) {
      return;
    }

    this.errorMessage.set('');

    if (this.loginForm.invalid) {

      this.loginForm.markAllAsTouched();

      return;

    }

    const value = this.loginForm.getRawValue();

    this.isLoading.set(true);

    this.loginForm.disable();

    this.authService.login({

      email: value.email.trim(),

      password: value.password

    })
    .pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => {

        this.isLoading.set(false);

        this.loginForm.enable();

      })

    )
    .subscribe({

     next: () => {

  const returnUrl =
    this.route.snapshot.queryParamMap
      .get('returnUrl');

  const safeReturnUrl =

    returnUrl &&

    returnUrl.startsWith('/') &&

    !returnUrl.startsWith('//') &&

    !returnUrl.includes('\\') &&

    !returnUrl.startsWith('/login')

      ? returnUrl

      : '/dashboard';

  this.router.navigateByUrl(
    safeReturnUrl,
    { replaceUrl: true }
  );

},

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(

          error.status === 401

            ? 'Invalid credentials or account unavailable.'

            : 'Unable to sign in. Please try again.'

        );

      }

    });

  }

}