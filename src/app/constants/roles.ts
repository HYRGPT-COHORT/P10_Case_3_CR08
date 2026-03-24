import { UserRole } from '../enums/user-role.enum';

export const ROLE_CONFIG = {
  [UserRole.PROJECT_OWNER]: {
    label: 'Project Owner',
    description: 'Can create and manage projects and issues',
    permissions: [
      'create_project',
      'edit_project',
      'delete_project',
      'create_issue',
      'edit_issue',
      'delete_issue',
      'assign_issue',
      'view_all_projects'
    ]
  },
  [UserRole.ASSIGNEE]: {
    label: 'Issue Assignee',
    description: 'Can work on assigned issues',
    permissions: [
      'view_assigned_issues',
      'update_issue_status',
      'add_comment'
    ]
  }
};

export const ROLE_DISPLAY_NAMES: Record<UserRole, string> = {
  [UserRole.PROJECT_OWNER]: 'Project Owner',
  [UserRole.ASSIGNEE]: 'Assignee'
};

export const ROLE_ROUTES = {
  [UserRole.PROJECT_OWNER]: '/dashboard/project-owner',
  [UserRole.ASSIGNEE]: '/dashboard/assignee'
};

export function hasPermission(role: UserRole, permission: string): boolean {
  const roleConfig = ROLE_CONFIG[role];
  return roleConfig?.permissions.includes(permission as any) ?? false;
}

export function canAccessRoute(role: UserRole, route: string): boolean {
  const roleRoute = ROLE_ROUTES[role];
  return route.startsWith(roleRoute);
}
