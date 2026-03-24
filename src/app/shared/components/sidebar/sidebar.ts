import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../../core/services/auth';
import { ProjectService } from '../../../features/projects/services/project';
import { IssueService } from '../../../features/issues/services/issue';
import { User } from '../../../models/user.model';
import { UserRole } from '../../../enums/user-role.enum';
import { Project } from '../../../models/project.model';
import { Issue } from '../../../models/issue.model';
import { DashboardService } from '../../../core/services/dashboard';

export interface SidebarMenuItem {
  label: string;
  icon: string;
  route: string;
  active?: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  profile?: string;
  projectsCreated?: number;
  issuesCreated?: number;
  issuesAssigned?: number;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class SidebarComponent implements OnInit, OnDestroy {
  @Input() menuItems: SidebarMenuItem[] = [];
  @Input() userProfile: UserProfile | null = null;
  
  currentUser: User | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private projectService: ProjectService,
    private issueService: IssueService,
    private router: Router,
    private dashboardService: DashboardService
  ) {}

  ngOnInit(): void {
      this.loadCurrentUser();
    this.updateActiveMenuItem();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load current user and their stats
   */
  private loadCurrentUser(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
        if (user) {
          this.userProfile = {
            name: user.username,
            email: user.email,
            profile: user.profile
          };
          this.loadUserStats(user);
        }
      });
  }

  /**
   * Load stats based on user role
   */
  private loadUserStats(user: User): void {
  if (user.role === UserRole.PROJECT_OWNER) {
    // ✅ Load projects created by owner
    this.projectService.getProjectsByOwner(user.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe((projects: Project[]) => {
        if (this.userProfile) {
          this.userProfile.projectsCreated = projects.length;
          console.log('✅ Projects created:', projects.length);
        }
      });

    // ✅ FIX: Use getIssuesByOwner instead of getIssues
    this.issueService.getIssuesByOwner(user.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe((issues: Issue[]) => {
        if (this.userProfile) {
          this.userProfile.issuesCreated = issues.length;
          console.log('✅ Issues created:', issues.length);
        }
      });

  } else if (user.role === UserRole.ASSIGNEE) {
    // ✅ FIX: Use DashboardService for consistent endpoint
    // Option 1: If you have access to DashboardService
    this.dashboardService.getAssignedIssues(user.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe((issues: Issue[]) => {
        if (this.userProfile) {
          this.userProfile.issuesAssigned = issues.length;
          console.log('✅ Issues assigned:', issues.length);
        }
      });
    
    // Option 2: Or keep using IssueService (should work with query param)
    // this.issueService.getAssignedIssues(user.id)
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe((issues: Issue[]) => {
    //     if (this.userProfile) {
    //       this.userProfile.issuesAssigned = issues.length;
    //       console.log('✅ Issues assigned:', issues.length);
    //     }
    //   });
  }
}

  /**
   * Check if user is Project Owner
   */
  isOwner(): boolean {
    return this.currentUser?.role === UserRole.PROJECT_OWNER;
  }

  /**
   * Check if user is Assignee/Member
   */
  isAssignee(): boolean {
    return this.currentUser?.role === UserRole.ASSIGNEE;
  }

  /**
   * Update active menu item based on current route
   */
  private updateActiveMenuItem(): void {
    const currentRoute = this.router.url;
    this.menuItems.forEach(item => {
      item.active = currentRoute.includes(item.route);
    });
  }

  /**
   * Navigate to menu item
   */
  onMenuItemClick(item: SidebarMenuItem): void {
    this.menuItems.forEach(menuItem => menuItem.active = false);
    item.active = true;
    this.router.navigate([item.route]);
  }

  /**
   * Handle logout
   */
  onLogout(): void {
    this.authService.logout();
  }

  /**
   * Get user initials for avatar fallback
   */
  getUserInitials(): string {
    if (!this.userProfile?.name) return 'U';
    const names = this.userProfile.name.split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names[1][0]).toUpperCase();
    }
    return names[0].substring(0, 2).toUpperCase();
  }
}
