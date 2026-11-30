import { PaginationRequest } from
  '../../../../core/models/pagination.model';

export interface CreateEquipmentCategory {
  name: string;
  description?: string | null;
}

export interface EquipmentCategory {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
}
export interface UpdateEquipmentCategory {

  name: string;

  description: string | null;

  isActive: boolean;

}
export interface EquipmentCategoryQuery
  extends PaginationRequest {

  isActive?: boolean;

}
export interface EquipmentCategorySummary {

  totalCategories: number;

  activeCategories: number;

  inactiveCategories: number;

}