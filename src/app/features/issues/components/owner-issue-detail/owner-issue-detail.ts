import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil, forkJoin } from 'rxjs';
import { SidebarComponent, UserProfile } from '../../../../shared/components/sidebar/sidebar';
import { AuthService } from '../../../../core/services/auth';
import { IssueService } from '../../services/issue';
import { ProjectService } from '../../../projects/services/project';
import { DashboardService } from '../../../../core/services/dashboard';
import { Issue, UpdateIssueDto } from '../../../../models/issue.model';
import { User } from '../../../../models/user.model';
import { Project } from '../../../../models/project.model';
import { IssueStatus } from '../../../../enums/issue-status.enum';
import { IssuePriority } from '../../../../enums/issue-priority.enum';
import { IssueType } from '../../../../enums/issue-type.enum';
import { ToastService } from '../../../../core/services/toast';

@Component({
  selector: 'app-owner-issue-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    SidebarComponent
  ],
  templateUrl: './owner-issue-detail.html',
  styleUrl: './owner-issue-detail.css'
})
export class OwnerIssueDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // User Profile for Sidebar
  userProfile: UserProfile = {
    name: '',
    email: '',
    projectsCreated: 0,
    issuesCreated: 0
  };

  // Menu Items for Owner
  menuItems = [
    {
      label: 'Project Dashboard',
      icon: 'fas fa-th-large',
      route: '/dashboard/owner',
      active: false
    },
    {
      label: 'Create Project',
      icon: 'fas fa-plus-circle',
      route: '/projects/create',
      active: false
    },
    {
      label: 'Create Issue',
      icon: 'fas fa-ticket-alt',
      route: '/issues/create',
      active: false
    }
  ];

  // Issue Data
  issue: Issue | null = null;
  issueId: number = 0;
  isLoading = true;
  isSaving = false;
  isEditMode = false;

  // Form
  editIssueForm!: FormGroup;

  // Dropdown Data
  assignees: User[] = [];
  projects: Project[] = [];
  
  // Dropdown Options
  typeOptions = [
    { value: IssueType.STORY, label: 'Story' },
    { value: IssueType.TASK, label: 'Task' },
    { value: IssueType.BUG, label: 'Bug' },
    { value: IssueType.FEATURE, label: 'Feature' },
    { value: IssueType.SUB_TASK, label: 'Sub-Task' }
  ];

  priorityOptions = [
    { value: IssuePriority.LOW, label: 'Low' },
    { value: IssuePriority.MEDIUM, label: 'Medium' },
    { value: IssuePriority.HIGH, label: 'High' }
  ];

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
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private issueService: IssueService,
    private projectService: ProjectService,
    private dashboardService: DashboardService,
    private toastService: ToastService
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadUserProfile();
    this.loadDropdownData();
    this.loadIssueDetails();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Initialize the form
   */
  private initializeForm(): void {
    this.editIssueForm = this.fb.group({
      summary: ['', [Validators.required, Validators.maxLength(150)]],
      type: ['', Validators.required],
      project: ['', Validators.required],
      description: ['', Validators.maxLength(500)],
      priority: ['', Validators.required],
      assignee: [''],
      tags: ['', Validators.maxLength(100)],
      storyPoint: [''],
      sprint: [''],
      status: ['', Validators.required],
      dueDate: ['']
    });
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
   * Load dropdown data
   */
  private loadDropdownData(): void {
    forkJoin({
      projects: this.projectService.getAllProjects(),
      assignees: this.authService.getUsersByRole('ASSIGNEE')
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ projects, assignees }) => {
          this.projects = projects;
          this.assignees = assignees;
        },
        error: (error) => console.error('Error loading dropdown data:', error)
      });
  }

  /**
   * Load issue details
   */
  private loadIssueDetails(): void {
    const id = this.route.snapshot.paramMap.get('id');
    
    if (!id) {
      console.error('❌ No issue ID provided');
      this.router.navigate(['/dashboard/owner']);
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
            this.router.navigate(['/dashboard/owner']);
            return;
          }

          this.issue = issue;
          this.populateForm(issue);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('❌ Error loading issue:', error);
          this.isLoading = false;
          this.router.navigate(['/dashboard/owner']);
        }
      });
  }

  /**
   * Populate form with issue data
   */
  private populateForm(issue: Issue): void {
  this.editIssueForm.patchValue({
    summary: issue.summary,
    type: issue.type,
    project: issue.project,
    description: issue.description || '',
    priority: issue.priority,
    assignee: issue.assignee?.id || null,
    tags: issue.tags || '',
    storyPoint: issue.storyPoint || '',
    sprint: issue.sprint || '',
    status: issue.status,
    dueDate: issue.dueDate ? new Date(issue.dueDate).toISOString().split('T')[0] : ''
  });

  // Disable form initially
  this.editIssueForm.disable();
}

  /**
   * Toggle edit mode
   */
  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
    
    if (this.isEditMode) {
      this.editIssueForm.enable();
    } else {
      this.editIssueForm.disable();
      // Reset to original values
      if (this.issue) {
        this.populateForm(this.issue);
      }
    }
  }

  /**
   * Save issue updates
   */
  onSaveUpdates(): void {
    if (this.editIssueForm.invalid || !this.issue) {
      this.markFormGroupTouched(this.editIssueForm);
      return;
    }

    this.isSaving = true;

    const formValue = this.editIssueForm.value;
    
    const updateDto: UpdateIssueDto = {
      summary: formValue.summary,
      type: formValue.type,
      description: formValue.description,
      priority: formValue.priority,
      assignee: formValue.assignee,
      tags: formValue.tags,
      storyPoint: formValue.storyPoint ? Number(formValue.storyPoint) : null,
      sprint: formValue.sprint,
      status: formValue.status,
      dueDate: formValue.dueDate
    };

    this.issueService.updateIssue(this.issueId, updateDto)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updated) => {
          console.log('✅ Issue updated successfully:', updated);
          this.issue = updated;
          this.populateForm(updated);
          this.isEditMode = false;
          this.isSaving = false;
          this.toastService.success('Issue updated successfully!');

        },
        error: (error) => {
          console.error('❌ Error updating issue:', error);
          this.isSaving = false;
          this.toastService.error('Failed to update issue. Please try again.');
        }
      });
  }

  /**
   * Cancel edit mode
   */
  onCancelEdit(): void {
    this.toggleEditMode();
  }

  /**
   * Navigate back to dashboard
   */
  goBackToDashboard(): void {
    this.router.navigate(['/dashboard/owner']);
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
   * Get assignee name
   */
  getAssigneeName(assignee: number | User | null | undefined): string {
  console.log('🔍 Getting assignee name for:', assignee);
  console.log('🔍 Available assignees:', this.assignees);
  
  if (!assignee) return 'Unassigned';
  
  // Handle if it's a number (ID) or User object
  const assigneeId = typeof assignee === 'number' ? assignee : assignee.id;
  
  const assigneeObj = this.assignees.find(a => a.id === assigneeId);
  console.log('🔍 Found assignee object:', assigneeObj);
  
  return assigneeObj?.username || 'Unknown';
}

  /**
   * Get project name
   */
  getProjectName(projectId: number): string {
    const project = this.projects.find(p => p.id === projectId);
    return project?.name || 'Unknown Project';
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

  /**
   * Mark all form fields as touched
   */
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Get form control for template
   */
  get f() {
    return this.editIssueForm.controls;
  }

  /**
   * Check if field has error
   */
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.editIssueForm.get(fieldName);
    return !!(field?.hasError(errorType) && (field?.dirty || field?.touched));
  }
}
