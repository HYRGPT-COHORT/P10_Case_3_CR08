import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { SidebarComponent, SidebarMenuItem, UserProfile } from '../../../../shared/components/sidebar/sidebar';
import { DashboardHeaderComponent } from '../../../../shared/components/dashboard-header/dashboard-header';
import { KanbanBoardComponent } from '../../../../shared/components/kanban-board/kanban-board';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state';
import { Issue } from '../../../../models/issue.model';
import { DashboardService } from '../../../../core/services/dashboard';
import { AuthService } from '../../../../core/services/auth';
import { IssueStatus } from '../../../../enums/issue-status.enum';


@Component({
  selector: 'app-assignee-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    SidebarComponent,
    DashboardHeaderComponent,
    KanbanBoardComponent,
    EmptyStateComponent
  ],
  templateUrl: './assignee-dashboard.html',
  styleUrl: './assignee-dashboard.css'
})
export class AssigneeDashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // User Data
  userProfile: UserProfile = {
    name: '',
    email: '',
    issuesAssigned: 0
  };

  // Menu Items for Assignee
  menuItems: SidebarMenuItem[] = [
    {
      label: 'My Issues',
      icon: 'fas fa-tasks',
      route: '/dashboard/assignee',
      active: true
    },  ];

  // Issues Data
  issues: Issue[] = [];
  filteredIssues: Issue[] = [];
  isLoading = true;
  searchText = '';

  

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserProfile();
    this.loadAssignedIssues();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load user profile data
   */
  private loadUserProfile(): void {
    const currentUser = this.authService.getCurrentUser();
    console.log('👤 Current Assignee User:', currentUser);
    
    if (currentUser) {
      this.userProfile = {
        name: currentUser.username || 'User',
        email: currentUser.email || '',
        profile: currentUser.profile,
        issuesAssigned: 0
      };
    } else {
      console.warn('⚠️ No current user found!');
    }
  }

  /**
   * Load assigned issues
   */
  private loadAssignedIssues(): void {
    const currentUser = this.authService.getCurrentUser();
    console.log('🔍 Loading assigned issues for user:', currentUser);
    
    if (!currentUser) {
      console.warn('⚠️ No current user - cannot load issues');
      this.isLoading = false;
      return;
    }

    console.log('📡 Calling getAssignedIssues with userId:', currentUser.id);
    
    this.dashboardService.getAssignedIssues(currentUser.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (issues) => {
          console.log('✅ Issues loaded successfully:', issues);
          console.log('📊 Total assigned issues:', issues.length);
          this.issues = issues;
          this.filteredIssues = issues;
          // this.calculateStats();
          this.updateUserProfile();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('❌ Error loading issues:', error);
          this.isLoading = false;
        }
      });
  }

  /**
   * Calculate issue statistics
   */
  /*private calculateStats(): void {
    this.stats = {
      todo: this.issues.filter(i => i.status === IssueStatus.TO_DO).length,
      development: this.issues.filter(i => i.status === IssueStatus.DEVELOPMENT).length,
      testing: this.issues.filter(i => i.status === IssueStatus.TESTING).length,
      completed: this.issues.filter(i => i.status === IssueStatus.COMPLETED).length,
      total: this.issues.length
    };
  }*/

  /**
   * Update user profile with issue count
   */
  private updateUserProfile(): void {
    this.userProfile.issuesAssigned = this.issues.length;
  }

  /**
   * Handle search input
   */
  onSearchChange(searchText: string): void {
    this.searchText = searchText.toLowerCase();
    
    if (!this.searchText) {
      this.filteredIssues = this.issues;
      return;
    }

    this.filteredIssues = this.issues.filter(issue =>
      issue.summary.toLowerCase().includes(this.searchText) ||
      (issue.description && issue.description.toLowerCase().includes(this.searchText))
    );
  }

  /**
   * Handle issue card click
   */
  onIssueClick(issue: Issue): void {
    this.router.navigate(['/issues/assignee', issue.id]);
  }

  /**
   * Calculate completion percentage
   */
  /*getCompletionPercentage(): number {
    if (this.stats.total === 0) return 0;
    return Math.round((this.stats.completed / this.stats.total) * 100);
  }*/
}
