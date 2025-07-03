export enum Role {
  ADMIN = 'admin',
  DOCTOR = 'doctor',
  USER = 'user',
}

export interface UserRole {
  _id?: string;
  name: Role;
  permissions?: string[];
  createdAt?: Date;
  updatedAt?: Date;
} 