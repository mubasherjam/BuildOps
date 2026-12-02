import { Component, OnInit, inject, signal, computed, DestroyRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { Subject, debounceTime, distinctUntilChanged, switchMap, catchError, finalize, EMPTY } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EquipmentCategoryService } from '../../services/equipment-category.service';
import { EquipmentCategory, EquipmentCategoryQuery } from '../../models/equipment-category.model';
import { AuthService } from
  '../../../../../core/services/auth.service';

import { Permissions } from
  '../../../../../core/constants/permissions';
  
@Component({
  selector: 'app-category-list',
  imports: [
    RouterLink,
    DatePipe,
    ReactiveFormsModule,
    MatPaginatorModule
  ],
  templateUrl: './category-list.html',
  styleUrl: './category-list.scss'
})
export class CategoryList implements OnInit {

  

  private readonly categoryService =
    inject(EquipmentCategoryService);

  private readonly destroyRef =
    inject(DestroyRef);

  private readonly loadRequests =
    new Subject<void>();

  // Category data

  categories = signal<EquipmentCategory[]>([]);

  totalCount = signal(0);

  // Summary cards

  totalCategories = signal(0);

  activeCategories = signal(0);

  inactiveCategories = signal(0);

  // Pagination

  pageNumber = signal(1);

  pageSize = signal(10);

  // Searching and filtering

  searchControl = new FormControl(
    '',
    { nonNullable: true }
  );

  private searchTerm = '';

  statusFilter =
    signal<'all' | 'active' | 'inactive'>('all');

  sortBy = signal('id');

  sortDirection =
    signal<'asc' | 'desc'>('desc');

  // UI state

  isLoading = signal(false);

  errorMessage = signal('');

  successMessage = signal('');

  // Delete operation

  isDeleting = signal(false);

  deleteError = signal('');

  selectedCategory =
    signal<EquipmentCategory | null>(null);

  ngOnInit(): void {

    this.initializeDataLoading();

    this.initializeSearch();

    this.loadCategories();

    this.loadSummary();

  }

  private initializeDataLoading(): void {

    this.loadRequests
      .pipe(

        switchMap(() => {

          this.isLoading.set(true);

          this.errorMessage.set('');

          const request: EquipmentCategoryQuery = {

            pageNumber: this.pageNumber(),

            pageSize: this.pageSize(),

            search: this.searchTerm,

            sortBy: this.sortBy(),

            sortDirection: this.sortDirection(),

            isActive:
              this.statusFilter() === 'all'
                ? undefined
                : this.statusFilter() === 'active'

          };

          return this.categoryService
            .getPaged(request)
            .pipe(

              catchError(
                (error: HttpErrorResponse) => {

                  this.errorMessage.set(
                    error.error?.detail ||
                    'Unable to load categories.'
                  );

                  return EMPTY;

                }
              ),

              finalize(() => {
                this.isLoading.set(false);
              })

            );

        }),

        takeUntilDestroyed(this.destroyRef)

      )
      .subscribe(response => {

        this.categories.set(response.items);

        this.totalCount.set(response.totalCount);

        // Handle an empty page after deletion.

        if (
          response.items.length === 0 &&
          this.pageNumber() > 1
        ) {

          this.pageNumber.set(
            Math.max(1, response.totalPages)
          );

          this.loadCategories();

        }

      });

  }

  private initializeSearch(): void {

    this.searchControl.valueChanges
      .pipe(

        debounceTime(400),

        distinctUntilChanged(),

        takeUntilDestroyed(this.destroyRef)

      )
      .subscribe(value => {

        this.searchTerm = value.trim();

        this.pageNumber.set(1);

        this.loadCategories();

      });

  }

  loadCategories(): void {

    this.loadRequests.next();

  }

loadSummary(): void {

  this.categoryService.getSummary()
    .pipe(
      takeUntilDestroyed(this.destroyRef)
    )
    .subscribe({

      next: response => {

        this.totalCategories.set(
          response.totalCategories
        );

        this.activeCategories.set(
          response.activeCategories
        );

        this.inactiveCategories.set(
          response.inactiveCategories
        );

      },

      error: () => {
        // Keep the previous summary if loading fails.
      }

    });

}

  onStatusChange(event: Event): void {

    const value =
      (event.target as HTMLSelectElement).value;

    if (
      value === 'all' ||
      value === 'active' ||
      value === 'inactive'
    ) {

      this.statusFilter.set(value);

      this.pageNumber.set(1);

      this.loadCategories();

    }

  }

  onSortChange(event: Event): void {

    const value =
      (event.target as HTMLSelectElement).value;

    switch (value) {

      case 'name-asc':

        this.sortBy.set('name');
        this.sortDirection.set('asc');

        break;

      case 'name-desc':

        this.sortBy.set('name');
        this.sortDirection.set('desc');

        break;

      case 'oldest':

        this.sortBy.set('createdat');
        this.sortDirection.set('asc');

        break;

      default:

        this.sortBy.set('id');
        this.sortDirection.set('desc');

        break;

    }

    this.pageNumber.set(1);

    this.loadCategories();

  }

  onPageChange(event: PageEvent): void {

    this.pageNumber.set(
      event.pageIndex + 1
    );

    this.pageSize.set(
      event.pageSize
    );

    this.loadCategories();

  }

  resetFilters(): void {

    this.searchControl.setValue(
      '',
      { emitEvent: false }
    );

    this.searchTerm = '';

    this.statusFilter.set('all');

    this.sortBy.set('id');

    this.sortDirection.set('desc');

    this.pageNumber.set(1);

    this.loadCategories();

  }

  refresh(): void {

    this.loadCategories();

    this.loadSummary();

  }

  openDeleteDialog(
    category: EquipmentCategory
  ): void {

    if (this.isDeleting()) {
      return;
    }

    this.successMessage.set('');

    this.deleteError.set('');

    this.selectedCategory.set(category);

  }

  closeDeleteDialog(): void {

    if (this.isDeleting()) {
      return;
    }

    this.selectedCategory.set(null);

    this.deleteError.set('');

  }

  confirmDelete(): void {

    const category = this.selectedCategory();

    if (!category || this.isDeleting()) {
      return;
    }

    this.isDeleting.set(true);

    this.deleteError.set('');

    this.categoryService.delete(category.id)
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {
          this.isDeleting.set(false);
        })

      )
      .subscribe({

        next: () => {

          this.selectedCategory.set(null);

          this.successMessage.set(
            `Category "${category.name}" deleted successfully.`
          );

          this.loadCategories();

          this.loadSummary();
        },
        error: (error: HttpErrorResponse) => {

          this.deleteError.set(
            error.error?.detail ||
            'Unable to delete category.'
          );
        } 
      });
  }
  private readonly authService =
  inject(AuthService);

readonly canView = computed(() =>
  this.authService.hasPermission(
    Permissions.EquipmentCategories.View
  )
);
readonly canCreate = computed(() =>
  this.authService.hasPermission(
    Permissions.EquipmentCategories.Create
  )
);
readonly canEdit = computed(() =>
  this.authService.hasPermission(
    Permissions.EquipmentCategories.Edit
  )
);
readonly canDelete = computed(() =>
  this.authService.hasPermission(
    Permissions.EquipmentCategories.Delete
  )
);
}