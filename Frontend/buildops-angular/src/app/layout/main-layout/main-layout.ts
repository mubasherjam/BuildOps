import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';

import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

interface NavigationItem {
  label: string;
  icon: string;
  route: string;
  enabled: boolean;
}

@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatTooltipModule
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss'
})
export class MainLayout {

  private readonly breakpointObserver =
    inject(BreakpointObserver);

  readonly isMobile = toSignal(
    this.breakpointObserver
      .observe('(max-width: 767px)')
      .pipe(map(result => result.matches)),
    { initialValue: false }
  );

  readonly sidebarCollapsed = signal(false);

  readonly mobileMenuOpen = signal(false);

  readonly sidebarOpened = computed(
    () => !this.isMobile() || this.mobileMenuOpen()
  );

  readonly navigationItems: NavigationItem[] = [

    {
      label: 'Dashboard',
      icon: 'dashboard',
      route: '/dashboard',
      enabled: true
    },

    {
      label: 'Equipment Categories',
      icon: 'category',
      route: '/equipment/categories',
      enabled: true
    },

    {
      label: 'Equipment',
      icon: 'construction',
      route: '/equipment',
      enabled: false
    },

    {
      label: 'Rentals',
      icon: 'assignment',
      route: '/rentals',
      enabled: false
    },

    {
      label: 'Maintenance',
      icon: 'build',
      route: '/maintenance',
      enabled: false
    },

    {
      label: 'Inventory',
      icon: 'inventory_2',
      route: '/inventory',
      enabled: false
    },

    {
      label: 'Procurement',
      icon: 'shopping_cart',
      route: '/procurement',
      enabled: false
    },

    {
      label: 'Projects',
      icon: 'engineering',
      route: '/projects',
      enabled: false
    },

    {
      label: 'Employees',
      icon: 'groups',
      route: '/employees',
      enabled: false
    },

    {
      label: 'Finance',
      icon: 'payments',
      route: '/finance',
      enabled: false
    },

    {
      label: 'Reports',
      icon: 'bar_chart',
      route: '/reports',
      enabled: false
    },

    {
      label: 'Administration',
      icon: 'admin_panel_settings',
      route: '/administration',
      enabled: false
    }

  ];

  toggleSidebar(): void {

    if (this.isMobile()) {

      this.mobileMenuOpen.update(value => !value);

    } else {

      this.sidebarCollapsed.update(value => !value);

    }

  }

  closeMobileMenu(): void {

    this.mobileMenuOpen.set(false);

  }

}