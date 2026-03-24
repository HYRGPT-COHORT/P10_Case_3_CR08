import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil, forkJoin } from 'rxjs';

import { Project } from '../../models/project.model';
import { Issue } from '../../models/issue.model';
import { IssueStatus } from '../../enums/issue-status.enum';
import { SidebarComponent, SidebarMenuItem, UserProfile } from '../../shared/components/sidebar/sidebar';
import { DashboardHeaderComponent } from '../../shared/components/dashboard-header/dashboard-header';
import { KanbanBoardComponent } from '../../shared/components/kanban-board/kanban-board';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state';
import { DashboardService } from '../../core/services/dashboard';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [
    CommonModule,
    SidebarComponent,
    DashboardHeaderComponent,
    KanbanBoardComponent,
    EmptyStateComponent
  ],
  templateUrl: './project-details.html',
  styleUrl: './project-details.css'
})
export class ProjectDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  projectId!: number;

  // User Data
  userProfile: UserProfile = {
    name: '',
    email: '',
    projectsCreated: 0,
    issuesCreated: 0
  };

  // Menu Items
  menuItems: SidebarMenuItem[] = [
    {
      label: 'My Projects',
      icon: 'fas fa-folder',
      route: '/dashboard/owner',
      active: false
    },
    {
      label: 'All Issues',
      icon: 'fas fa-tasks',
      route: '/issues',
      active: false
    },
    {
      label: 'Create Project',
      icon: 'fas fa-plus-circle',
      route: '/projects/create',
      active: false
    }
  ];

  // Project and Issues Data
  project: Project | null = null;
  issues: Issue[] = [];
  filteredIssues: Issue[] = [];
  isLoading = true;
  searchText = '';

  // Statistics
  stats = {
    todo: 0,
    development: 0,
    testing: 0,
    completed: 0,
    total: 0
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dashboardService: DashboardService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadUserProfile();
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.projectId = +params['id'];
      this.loadProjectData();
    });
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
    if (currentUser) {
      this.userProfile = {
        name: currentUser.username || 'User',
        email: currentUser.email || '',
        profile: currentUser.profile,
        projectsCreated: 0,
        issuesCreated: 0
      };

      
    }
  }

  /**
   * Load project and issues data
   */
  private loadProjectData(): void {
    this.isLoading = true;

    forkJoin({
      project: this.dashboardService.getProjectById(this.projectId),
      issues: this.dashboardService.getProjectIssues(this.projectId)
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ project, issues }) => {
          this.project = project;
          this.issues = issues;
          this.filteredIssues = issues;
          this.calculateStats();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading project data:', error);
          this.isLoading = false;
        }
      });
  }

  /**
   * Calculate issue statistics
   */
  private calculateStats(): void {
    this.stats = {
      todo: this.issues.filter(i => i.status === IssueStatus.TO_DO).length,
      development: this.issues.filter(i => i.status === IssueStatus.DEVELOPMENT).length,
      testing: this.issues.filter(i => i.status === IssueStatus.TESTING).length,
      completed: this.issues.filter(i => i.status === IssueStatus.COMPLETED).length,
      total: this.issues.length
    };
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
    this.router.navigate([`/issues/owner/${issue.id}`]);
  }

  /**
   * Navigate back to dashboard
   */
  onBackToDashboard(): void {
    this.router.navigate(['/dashboard/owner']);
  }

  /**
   * Navigate to create issue
   */
  onCreateIssue(): void {
    this.router.navigate(['/issues/create'], {
      queryParams: { projectId: this.projectId }
    });
  }

  /**
   * Format date for display
   */
  formatDate(date: Date): string {
    const d = new Date(date);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  }

  /**
   * Calculate completion percentage
   */
  getCompletionPercentage(): number {
    if (this.stats.total === 0) return 0;
    return Math.round((this.stats.completed / this.stats.total) * 100);
  }
}
