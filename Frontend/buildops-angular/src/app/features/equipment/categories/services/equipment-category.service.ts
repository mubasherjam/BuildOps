import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  EquipmentCategory,
  CreateEquipmentCategory,
  UpdateEquipmentCategory,
  EquipmentCategorySummary
} from '../models/equipment-category.model';

import { API_BASE_URL } from '../../../../core/config/api.config';

import { PagedResult } from
  '../../../../core/models/pagination.model';

import { EquipmentCategoryQuery } from
  '../models/equipment-category.model';


@Injectable({
  providedIn: 'root'
})
export class EquipmentCategoryService {

  private readonly apiUrl =
    `${API_BASE_URL}/equipment-categories`;

  constructor(private http: HttpClient) {
  }

  create(
    request: CreateEquipmentCategory
  ): Observable<EquipmentCategory> {

    return this.http.post<EquipmentCategory>(
      this.apiUrl,
      request
    );
  }
  getAll(): Observable<EquipmentCategory[]> {

  return this.http.get<EquipmentCategory[]>(
    this.apiUrl
  );

}

getById(id: number): Observable<EquipmentCategory> {

  return this.http.get<EquipmentCategory>(
    `${this.apiUrl}/${id}`
  );

}

update(
  id: number,
  request: UpdateEquipmentCategory
): Observable<EquipmentCategory> {

  return this.http.put<EquipmentCategory>(
    `${this.apiUrl}/${id}`,
    request
  );

}
delete(id: number): Observable<void> {

  return this.http.delete<void>(
    `${this.apiUrl}/${id}`
  );

}

getPaged(
  request: EquipmentCategoryQuery
): Observable<PagedResult<EquipmentCategory>> {

  let params = new HttpParams()
    .set('pageNumber', request.pageNumber)
    .set('pageSize', request.pageSize)
    .set('sortBy', request.sortBy)
    .set('sortDirection', request.sortDirection);

  if (request.search?.trim()) {

    params = params.set(
      'search',
      request.search.trim()
    );

  }

  if (request.isActive !== undefined) {

    params = params.set(
      'isActive',
      request.isActive
    );

  }

  return this.http.get<
    PagedResult<EquipmentCategory>
  >(
    `${this.apiUrl}/paged`,
    { params }
  );

}

getSummary(): Observable<EquipmentCategorySummary> {

  return this.http.get<EquipmentCategorySummary>(
    `${this.apiUrl}/summary`
  );

}

}