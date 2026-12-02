import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { Login } from './features/auth/pages/login/login';
import { authGuard } from './core/guards/auth.guard';
import { permissionGuard } from './core/guards/permission.guard';
import { guestGuard } from './core/guards/guest.guard';
import { Permissions } from './core/constants/permissions';
import { AccessDenied } from './features/auth/pages/access-denied/access-denied';

export const routes: Routes = [

    {
  path: 'login',
  component: Login
},

  {
    path: '',
    component: MainLayout,

    children: [

{
  path: '',
  redirectTo: 'login',
  pathMatch: 'full'
},

      {
        path: 'dashboard',

        loadComponent: () =>
          import(
            './features/dashboard/pages/dashboard/dashboard'
          ).then(m => m.Dashboard)
      },

      {
        path: 'equipment/categories',

        loadComponent: () =>
          import(
            './features/equipment/categories/pages/category-list/category-list'
          ).then(m => m.CategoryList)
      },

      {
        path: 'equipment/categories/create',

        loadComponent: () =>
          import(
            './features/equipment/categories/pages/create-category/create-category'
          ).then(m => m.CreateCategory)
      },

      {
        path: 'equipment/categories/edit/:id',

        loadComponent: () =>
          import(
            './features/equipment/categories/pages/edit-category/edit-category'
          ).then(m => m.EditCategory)
      }

    ]

  },

  {
    path: '**',
    redirectTo: 'dashboard'
  }

];