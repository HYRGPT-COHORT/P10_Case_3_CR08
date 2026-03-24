import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth-guard';
import { RoleGuard } from './core/guards/role-guard';
import { UserRole } from './enums/user-role.enum';
import { AssigneeIssueDetailComponent } from './features/issues/components/assignee-issue-detail/assignee-issue-detail';
import { OwnerIssueDetailComponent } from './features/issues/components/owner-issue-detail/owner-issue-detail';

export const routes: Routes = [
  // Default route - redirect to login
  {
    path: '',
    redirectTo: '/auth/login',
    pathMatch: 'full'
  },

  // Auth routes (login, signup)
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/components/login/login').then(m => m.LoginComponent),
        title: 'Login - Issue Tracking System'
      },
      {
        path: 'signup',
        loadComponent: () => import('./features/auth/components/signup/signup').then(m => m.SignupComponent),
        title: 'Sign Up - Issue Tracking System'
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },

  // Dashboard routes (protected by AuthGuard and RoleGuard)
  {
    path: 'dashboard',
    canActivate: [AuthGuard],
    children: [
      // Owner Dashboard
      {
        path: 'owner',
        canActivate: [RoleGuard],
        data: { roles: [UserRole.PROJECT_OWNER] },
        loadComponent: () => import('./features/dashboard/components/owner-dashboard/owner-dashboard').then(m => m.OwnerDashboardComponent),
        title: 'Owner Dashboard - ITS'
      },
      
      // Assignee Dashboard
      {
        path: 'assignee',
        canActivate: [RoleGuard],
        data: { roles: [UserRole.ASSIGNEE] },
        loadComponent: () => import('./features/dashboard/components/assignee-dashboard/assignee-dashboard').then(m => m.AssigneeDashboardComponent),
        title: 'Assignee Dashboard - ITS'
      },
      
      {
        path: '',
        redirectTo: 'owner',
        pathMatch: 'full'
      }
    ]
  },

  // Projects routes (Owner only)
  {
    path: 'projects',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [UserRole.PROJECT_OWNER] },
    children: [
      {
        path: '',
        loadComponent: () => import('./features/projects/components/project-list/project-list').then(m => m.ProjectListComponent),
        title: 'Projects - ITS'
      },
      {
        path: 'create',
        loadComponent: () => import('./features/projects/components/create-project/create-project').then(m => m.CreateProjectComponent),
        title: 'Create Project - ITS'
      },
      {
        path: ':id',
        loadComponent: () => import('./features/project-details/project-details').then(m => m.ProjectDetailsComponent),
        title: 'Project Details - ITS'
      },
      {
        path: ':id/edit',
        loadComponent: () => import('./features/projects/components/edit-project/edit-project').then(m => m.EditProjectComponent),
        title: 'Edit Project - ITS'
      }
    ]
  },

  // Issues routes (Both roles)
  {
    path: 'issues',
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/issues/components/issue-list/issue-list').then(m => m.IssueListComponent),
        title: 'Issues - ITS'
      },
      {
        path: 'create',
        canActivate: [RoleGuard],
        data: { roles: [UserRole.PROJECT_OWNER] },
        loadComponent: () => import('./features/issues/components/create-issue/create-issue').then(m => m.CreateIssueComponent),
        title: 'Create Issue - ITS'
      },
      {
        path: ':id/edit',
        canActivate: [RoleGuard],
        data: { roles: [UserRole.PROJECT_OWNER] },
        loadComponent: () => import('./features/issues/components/edit-issue/edit-issue').then(m => m.EditIssueComponent),
        title: 'Edit Issue - ITS'
      },
      {
        path: 'assignee/:id',
        component: AssigneeIssueDetailComponent,
        canActivate: [AuthGuard],
        title: 'Issue Details - ITS'
      },
      {
        path: 'owner/:id',
        component: OwnerIssueDetailComponent,
        canActivate: [AuthGuard],
        title: 'Issue Details - ITS'
      }
    ]
  },



  // 404 Not Found
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found').then(m => m.NotFoundComponent),
    title: '404 - Page Not Found'
  }
];
