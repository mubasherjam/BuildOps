
import { Routes } from '@angular/router';

import { MainLayout } from
  './layout/main-layout/main-layout';

import { Login } from
  './features/auth/pages/login/login';

import { authGuard } from
  './core/guards/auth.guard';

import { permissionGuard } from
  './core/guards/permission.guard';

import { guestGuard } from
  './core/guards/guest.guard';

import { Permissions } from
  './core/constants/permissions';

import { AccessDenied } from
  './features/auth/pages/access-denied/access-denied';

export const routes: Routes = [

  // Public Routes

  {
    path: 'login',

    component: Login,

    canActivate: [guestGuard]
  },

  // Protected Routes

  {
    path: '',

    component: MainLayout,

    canActivate: [authGuard],

    canActivateChild: [authGuard],

    children: [

      // Default Route

      {
        path: '',

        redirectTo: 'dashboard',

        pathMatch: 'full'
      },

      // Dashboard

      {
        path: 'dashboard',

        loadComponent: () =>
          import(
            './features/dashboard/pages/dashboard/dashboard'
          ).then(m => m.Dashboard)
      },

      // Equipment Category List

      {
        path: 'equipment/categories',

        canActivate: [permissionGuard],

        data: {

          permission:
            Permissions.EquipmentCategories.View

        },

        loadComponent: () =>
          import(
            './features/equipment/categories/pages/category-list/category-list'
          ).then(m => m.CategoryList)
      },

      // Create Equipment Category

      {
        path: 'equipment/categories/create',

        canActivate: [permissionGuard],

        data: {

          permission:
            Permissions.EquipmentCategories.Create

        },

        loadComponent: () =>
          import(
            './features/equipment/categories/pages/create-category/create-category'
          ).then(m => m.CreateCategory)
      },

      // Edit Equipment Category

      {
        path: 'equipment/categories/edit/:id',

        canActivate: [permissionGuard],

        data: {

          permission:
            Permissions.EquipmentCategories.Edit

        },

        loadComponent: () =>
          import(
            './features/equipment/categories/pages/edit-category/edit-category'
          ).then(m => m.EditCategory)
      },

      // Access Denied

      {
        path: 'access-denied',

        component: AccessDenied
      }

    ]

  },

  // Wildcard Route

  {
    path: '**',

    redirectTo: 'dashboard'
  }

];
