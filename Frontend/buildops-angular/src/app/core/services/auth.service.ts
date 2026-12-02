import {
  Injectable,
  inject,
  signal
} from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Router } from '@angular/router';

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

  private readonly router = inject(Router);

  private readonly apiUrl =
    `${API_BASE_URL}/auth`;

  private readonly storageKey =
    'buildops_auth';

  private logoutTimer:
    ReturnType<typeof setTimeout> | null = null;

  private readonly currentUserState =
    signal<LoginResponse | null>(
      this.restoreSession()
    );

  readonly currentUser =
    this.currentUserState.asReadonly();

  constructor() {

    const user = this.currentUserState();

    if (user) {

      this.scheduleLogout(user.expiresAt);

    }

  }

  login(
    request: LoginRequest
  ): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(

      `${this.apiUrl}/login`,

      request

    ).pipe(

      tap(response => {

        sessionStorage.setItem(

          this.storageKey,

          JSON.stringify(response)

        );

        this.currentUserState.set(response);

        this.scheduleLogout(response.expiresAt);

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

      return null;

    }

    return user.accessToken || null;

  }

  isAuthenticated(): boolean {

    return this.getToken() !== null;

  }

  hasRole(role: string): boolean {

    const user = this.currentUserState();

    return this.isAuthenticated() &&

      (user?.roles?.includes(role) ?? false);

  }

  hasPermission(permission: string): boolean {

    const user = this.currentUserState();

    return this.isAuthenticated() &&

      (user?.permissions?.includes(permission) ?? false);

  }

  hasAnyPermission(
    permissions: string[]
  ): boolean {

    return permissions.some(permission =>

      this.hasPermission(permission)

    );

  }

  hasAllPermissions(
    permissions: string[]
  ): boolean {

    return this.isAuthenticated() &&

      permissions.every(permission =>

        this.hasPermission(permission)

      );

  }

  logout(): void {

    this.clearLogoutTimer();

    sessionStorage.removeItem(
      this.storageKey
    );

    this.currentUserState.set(null);

  }

  private scheduleLogout(
    expiresAt: string
  ): void {

    this.clearLogoutTimer();

    const expiry = Date.parse(expiresAt);

    const remainingTime = expiry - Date.now();

    if (
      !Number.isFinite(remainingTime) ||
      remainingTime <= 0
    ) {

      this.expireSession();

      return;

    }

    this.logoutTimer = setTimeout(() => {

      this.expireSession();

    }, remainingTime);

  }

  private expireSession(): void {

    this.logout();

    this.router.navigate(['/login'], {

      queryParams: {

        reason: 'expired'

      },

      replaceUrl: true

    });

  }

  private clearLogoutTimer(): void {

    if (this.logoutTimer !== null) {

      clearTimeout(this.logoutTimer);

      this.logoutTimer = null;

    }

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

    }

    catch {

      sessionStorage.removeItem(
        this.storageKey
      );

      return null;

    }

  }

}