import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { SidebarComponent, UserProfile } from '../../../../shared/components/sidebar/sidebar';
import { AuthService } from '../../../../core/services/auth';
import { IssueService } from '../../services/issue';
import { DashboardService } from '../../../../core/services/dashboard';
import { Issue, UpdateIssueDto } from '../../../../models/issue.model';
import { IssueStatus } from '../../../../enums/issue-status.enum';
import { IssuePriority } from '../../../../enums/issue-priority.enum';
import { ToastService } from '../../../../core/services/toast'; 


@Component({
  selector: 'app-assignee-issue-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    SidebarComponent
  ],
  templateUrl: './assignee-issue-detail.html',
  styleUrl: './assignee-issue-detail.css'
})
export class AssigneeIssueDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // User Profile for Sidebar
  userProfile: UserProfile = {
    name: '',
    email: '',
    issuesAssigned: 0
  };

  // ✅ Menu Items for Assignee (removed Profile)
  menuItems = [
    {
      label: 'My Issues',
      icon: 'fas fa-tasks',
      route: '/dashboard/assignee',
      active: false
    }
  ];

  // Issue Data
  issue: Issue | null = null;
  issueId: number = 0;
  isLoading = true;
  isSaving = false;

  // Status Management
  originalStatus: IssueStatus = IssueStatus.TO_DO;
  selectedStatus: IssueStatus = IssueStatus.TO_DO;
  hasStatusChanged = false;

  // Status Options for Dropdown
  statusOptions = [
    { value: IssueStatus.TO_DO, label: 'To Do' },
    { value: IssueStatus.DEVELOPMENT, label: 'Development' },
    { value: IssueStatus.TESTING, label: 'Testing' },
    { value: IssueStatus.COMPLETED, label: 'Completed' }
  ];

  // Enums for Template
  IssueStatus = IssueStatus;
  IssuePriority = IssuePriority;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private issueService: IssueService,
    private dashboardService: DashboardService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadUserProfile();
    this.loadIssueDetails();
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
        issuesAssigned: 0
      };

      
    }
  }

  /**
   * Load issue details
   */
  private loadIssueDetails(): void {
    const id = this.route.snapshot.paramMap.get('id');
    
    if (!id) {
      console.error('❌ No issue ID provided');
      this.router.navigate(['/dashboard/assignee']);
      return;
    }

    this.issueId = parseInt(id, 10);

    this.issueService.getIssueById(this.issueId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (issue) => {
          console.log('✅ Issue loaded:', issue);
          
          if (!issue) {
            console.error('❌ Issue not found');
            this.router.navigate(['/dashboard/assignee']);
            return;
          }

          this.issue = issue;
          this.originalStatus = issue.status;
          this.selectedStatus = issue.status;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('❌ Error loading issue:', error);
          this.isLoading = false;
          this.router.navigate(['/dashboard/assignee']);
        }
      });
  }

  /**
   * Handle status change
   */
  onStatusChange(): void {
    this.hasStatusChanged = this.selectedStatus !== this.originalStatus;
    console.log('Status changed:', this.selectedStatus, 'Has changed:', this.hasStatusChanged);
  }

  /**
   * Save issue updates
   */
  onSaveUpdates(): void {
    if (!this.issue || !this.hasStatusChanged) {
      return;
    }

    this.isSaving = true;

    const updateDto: UpdateIssueDto = {
      status: this.selectedStatus
    };

    this.issueService.updateIssue(this.issueId, updateDto)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updated) => {
          console.log('✅ Issue updated successfully:', updated);
          this.issue = updated;
          this.originalStatus = updated.status;
          this.selectedStatus = updated.status;
          this.hasStatusChanged = false;
          this.isSaving = false;

          this.toastService.success('Issue status updated successfully!');

        },
        error: (error) => {
          console.error('❌ Error updating issue:', error);
          this.isSaving = false;
          this.toastService.error('Failed to update issue status. Please try again.');}
      });
  }

  /**
   * Navigate back to dashboard
   */
  goBackToDashboard(): void {
    this.router.navigate(['/dashboard/assignee']);
  }

  /**
   * Get priority display color
   */
  getPriorityColor(priority: IssuePriority): string {
    switch (priority) {
      case IssuePriority.HIGH:
        return '#ef4444';
      case IssuePriority.MEDIUM:
        return '#f59e0b';
      case IssuePriority.LOW:
        return '#10b981';
      default:
        return '#6b7280';
    }
  }

  /**
   * Format date for display
   */
  formatDate(date: string | Date | null): string {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    });
  }

  /**
   * Format datetime for display
   */
  formatDateTime(date: string | Date | null | undefined): string {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    }) + ' | ' + d.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}
