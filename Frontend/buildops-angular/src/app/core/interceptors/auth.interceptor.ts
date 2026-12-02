import { inject } from '@angular/core';

import { HttpInterceptorFn } from
  '@angular/common/http';

import { AuthService } from
  '../services/auth.service';

import { API_BASE_URL } from
  '../config/api.config';

export const authInterceptor: HttpInterceptorFn =
  (request, next) => {

    const authService = inject(AuthService);

    const apiUrl = API_BASE_URL.replace(/\/+$/, '');

    const isApiRequest =
      request.url === apiUrl ||
      request.url.startsWith(`${apiUrl}/`);

    const isLoginRequest =
      request.url === `${apiUrl}/auth/login`;

    if (!isApiRequest || isLoginRequest) {
      return next(request);
    }

    const token = authService.getToken();

    if (!token) {
      return next(request);
    }

    const authenticatedRequest = request.clone({

      setHeaders: {

        Authorization: `Bearer ${token}`

      }

    });

    return next(authenticatedRequest);

  };