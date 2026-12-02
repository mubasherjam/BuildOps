import { inject } from '@angular/core';

import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { Router } from '@angular/router';

import {
  catchError,
  throwError
} from 'rxjs';

import { AuthService } from
  '../services/auth.service';

import { API_BASE_URL } from
  '../config/api.config';

export const authInterceptor: HttpInterceptorFn =
  (request, next) => {

    const authService = inject(AuthService);

    const router = inject(Router);

    const apiUrl =
      API_BASE_URL.replace(/\/+$/, '');

    const isApiRequest =
      request.url === apiUrl ||
      request.url.startsWith(`${apiUrl}/`);

    const isLoginRequest =
      request.url === `${apiUrl}/auth/login`;

    if (!isApiRequest || isLoginRequest) {

      return next(request);

    }

    const token = authService.getToken();

    const authenticatedRequest = token

      ? request.clone({

          setHeaders: {

            Authorization: `Bearer ${token}`

          }

        })

      : request;

    return next(authenticatedRequest).pipe(

      catchError((error: HttpErrorResponse) => {

        if (error.status === 401) {

          const returnUrl = router.url;

          authService.logout();

          if (!router.url.startsWith('/login')) {

            router.navigate(['/login'], {

              queryParams: {

                returnUrl: returnUrl

              },

              replaceUrl: true

            });

          }

        }

        else if (error.status === 403) {

          if (router.url !== '/access-denied') {

            router.navigate(['/access-denied']);

          }

        }

        return throwError(() => error);

      })

    );

  };