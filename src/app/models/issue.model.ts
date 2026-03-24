import { IssueStatus } from '../enums/issue-status.enum';
import { IssuePriority } from '../enums/issue-priority.enum';
import { User } from './user.model';
import { Project } from './project.model';

export interface IssueResponse {
  id: number;
  summary: string;
  project: number;
  projectName: string;
  description: string;
  priority: IssuePriority;
  status: IssueStatus;
  
  assignee: number;
  assignee1: null;
  assigneeName: string;
  assigneeEmail: string;
  assigneeProfile?: string;  
  
  createdBy: number;
  createdByName: string;
  createdByEmail: string;
  createdByProfile?: string;  
  
  sprint: string | null;
  storyPoint: number | null;
  tags: string | null;
  type: string;
  createdOn: string;
  lastUpdated: string | null;
  dueDate: string | null;
}


export interface Issue {
  id: number;
  summary: string;
  project: number;
  projectName: string;
  description: string;
  priority: IssuePriority;
  status: IssueStatus;
  type: string;
  
  // ✅ Only assignee (as User object), no assigneeId
  assignee?: User;
  
  // ✅ Only createdBy (as User object) + createdById
  createdById: number;
  createdBy?: User;
  
  sprint: string | null;
  storyPoint: number | null;
  tags: string | null;
  createdAt: Date;
  updatedAt?: Date;
  dueDate?: Date;
  issueKey?: string;
}



// ✅ DTO for creating new issue
export interface CreateIssueDto {
  summary: string;              // Match backend field name
  project: number;              // Match backend field name (project ID)
  projectName: string;          // Match backend field name
  description: string;
  priority: IssuePriority;
  assigneeId: number ;   // Match backend field name (assignee ID)
  status: IssueStatus;
  sprint: string | null;
  storyPoint: number | null;
  createdBy: number;            // Match backend field name (creator ID)
  tags: string;
  type: string;                 // Match backend field name
  dueDate: string | null;       // Send as string (yyyy-MM-dd)
}

// ✅ DTO for updating existing issue
export interface UpdateIssueDto {
  summary?: string;
  description?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  assigneeId?: number | null;   // Match backend field name (assignee ID)
  assignee?: User;      // Match backend field name (assignee ID)
  sprint?: string | null;
  storyPoint?: number | null;
  tags?: string;
  dueDate?: string | null;
  type?: string;                 // Send as string (yyyy-MM-dd)
}

// ✅ Filters for querying issues
export interface IssueFilters {
  status?: IssueStatus;
  priority?: IssuePriority;
  project?: number;
  assigneeId?: number | null;
  assignee?: User;
  createdBy?: number;
  type?: string;
  sprint?: string;
  search?: string;
  tags?: string;
}

// ✅ Extended Issue with additional stats (if needed)
export interface IssueWithDetails extends Issue {
  projectDetails?: Project;
  commentsCount?: number;
  attachmentsCount?: number;
}
