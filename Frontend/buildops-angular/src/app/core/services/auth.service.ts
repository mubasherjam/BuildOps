import {
  Injectable,
  inject,
  signal
} from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Observable, tap } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';

import {
  LoginRequest,
  LoginResponse
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${API_BASE_URL}/auth`;

  private readonly storageKey =
    'buildops_auth';

  private readonly currentUserState =
    signal<LoginResponse | null>(
      this.restoreSession()
    );

  readonly currentUser =
    this.currentUserState.asReadonly();

  login(
    request: LoginRequest
  ): Observable<LoginResponse> {

    return this.http
      .post<LoginResponse>(
        `${this.apiUrl}/login`,
        request
      )
      .pipe(

        tap(response => {

          sessionStorage.setItem(
            this.storageKey,
            JSON.stringify(response)
          );

          this.currentUserState.set(response);

        })

      );

  }

  getToken(): string | null {

    const user = this.currentUserState();

    if (!user) {
      return null;
    }

    const expiry = Date.parse(user.expiresAt);

    if (
      !Number.isFinite(expiry) ||
      expiry <= Date.now()
    ) {
      this.logout();
      return null;
    }

    return user.accessToken;

  }

  isAuthenticated(): boolean {

    return this.getToken() !== null;

  }

  logout(): void {

    sessionStorage.removeItem(
      this.storageKey
    );

    this.currentUserState.set(null);

  }

  private restoreSession(): LoginResponse | null {

    try {

      const stored = sessionStorage.getItem(
        this.storageKey
      );

      if (!stored) {
        return null;
      }

      const user =
        JSON.parse(stored) as LoginResponse;

      const expiry = Date.parse(user.expiresAt);

      if (
        !user.accessToken ||
        !Number.isFinite(expiry) ||
        expiry <= Date.now()
      ) {

        sessionStorage.removeItem(
          this.storageKey
        );

        return null;

      }

      return user;

    } catch {

      sessionStorage.removeItem(
        this.storageKey
      );

      return null;

    }

  }

  hasRole(role: string): boolean {

  const user = this.currentUser();

  if (!user || !this.getToken()) {
    return false;
  }

  return user.roles?.includes(role) ?? false;

}

hasPermission(permission: string): boolean {

  const user = this.currentUser();

  if (!user || !this.getToken()) {
    return false;
  }

  return user.permissions?.includes(permission) ?? false;

}

hasAnyPermission(permissions: string[]): boolean {

  return permissions.some(permission =>
    this.hasPermission(permission)
  );

}

hasAllPermissions(permissions: string[]): boolean {

  return permissions.every(permission =>
    this.hasPermission(permission)
  );

}

}