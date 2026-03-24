import { User } from './user.model';

// ✅ Backend Response (what API returns)
export interface ProjectResponse {
  id: number;
  projectName: string;
  description: string;  // Optional since backend might not have it yet
  startDate: string;     // Backend sends as string (LocalDate)
  endDate: string;       // Backend sends as string (LocalDate)
  projectOwner: number;  // Just ID, not full User object
}

// ✅ Frontend Model (what we use in components)
export interface Project {
  id: number;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  owner?: User;          // We'll populate this if needed
  ownerId: number;
  createdAt?: Date;
  updatedAt?: Date;
  issueCount?: number;
}

export interface CreateProjectDto {
  projectName: string;   // Match backend field name
  description: string;
  startDate: string;     // Send as string (yyyy-MM-dd)
  endDate: string;       // Send as string (yyyy-MM-dd)
}

export interface UpdateProjectDto {
  projectName?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
}

