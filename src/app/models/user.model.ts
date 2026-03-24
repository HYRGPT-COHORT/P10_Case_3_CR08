import { UserRole } from '../enums/user-role.enum';

export interface User {
  id: number;
  username: string;
  email: string;
  role?: UserRole;
  profile?: string;   // Optional field for user profile picture
}

export interface CreateUserDto {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  profile?: string;
  issuesAssigned?: number;   // For Assignee
}

export interface UpdateUserDto {
  username?: string;
  email?: string;
  password?: string;
}
