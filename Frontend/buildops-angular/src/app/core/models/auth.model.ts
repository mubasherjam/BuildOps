export interface LoginRequest {

  email: string;

  password: string;

}

export interface LoginResponse {

  userId: string;

  fullName: string;

  email: string;

  accessToken: string;

  expiresAt: string;

  roles: string[];

  permissions: string[];

}