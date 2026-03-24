import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Subject, takeUntil, forkJoin } from 'rxjs';
import { SidebarComponent, UserProfile } from '../../../../shared/components/sidebar/sidebar';
import { DashboardHeaderComponent } from '../../../../shared/components/dashboard-header/dashboard-header';
import { AuthService } from '../../../../core/services/auth';
import { IssueService } from '../../services/issue';
import { ProjectService } from '../../../projects/services/project';
import { DashboardService } from '../../../../core/services/dashboard';
import { User } from '../../../../models/user.model';
import { Project } from '../../../../models/project.model';
import { IssuePriority } from '../../../../enums/issue-priority.enum';
import { IssueStatus } from '../../../../enums/issue-status.enum';
import { IssueType } from '../../../../enums/issue-type.enum';
import { UserRole } from '../../../../enums/user-role.enum';
import { ToastService } from '../../../../core/services/toast';
/**
 * Interface for user statistics
 */
interface UserStats {
  projectsCreated: number;
  issuesCreated: number;
}

/**
 * Interface for dropdown options
 */
interface DropdownOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-create-issue',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    SidebarComponent,
    DashboardHeaderComponent
  ],
  templateUrl: './create-issue.html',
  styleUrl: './create-issue.css'
})
export class CreateIssueComponent implements OnInit, OnDestroy {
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
      active: true
    }
  ];

  // Form
  createIssueForm!: FormGroup;
  isSubmitting = false;
  errorMessage = '';

  // Dropdown Data
  projects: Project[] = [];
  assignees: User[] = [];
  typeOptions: DropdownOption[] = [];
  priorityOptions: DropdownOption[] = [];
  statusOptions: DropdownOption[] = [];

  // Loading States
  isLoadingProjects = true;
  isLoadingAssignees = true;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private issueService: IssueService,
    private projectService: ProjectService,
    private dashboardService: DashboardService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.initializeDropdownOptions();
    this.initializeForm();
    this.loadUserProfile();
    this.loadDropdownData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Initialize dropdown options from enums
   */
  private initializeDropdownOptions(): void {
    // Type options
    this.typeOptions = [
      { value: IssueType.STORY, label: 'Story' },
      { value: IssueType.TASK, label: 'Task' },
      { value: IssueType.BUG, label: 'Bug' },
      { value: IssueType.FEATURE, label: 'Feature' },
      { value: IssueType.SUB_TASK, label: 'Sub-Task' }
    ];

    // Priority options
    this.priorityOptions = [
      { value: IssuePriority.LOW, label: 'Low' },
      { value: IssuePriority.MEDIUM, label: 'Medium' },
      { value: IssuePriority.HIGH, label: 'High' }
      ];

    // Status options
    this.statusOptions = [
      { value: IssueStatus.TO_DO, label: 'To do' },
      { value: IssueStatus.DEVELOPMENT, label: 'Development' },
      { value: IssueStatus.TESTING, label: 'Testing' },
      { value: IssueStatus.COMPLETED, label: 'Completed' }
    ];
  }

  /**
   * Initialize the reactive form
   */
  private initializeForm(): void {
    this.createIssueForm = this.fb.group({
      summary: [
        '',
        [
          Validators.required,
          Validators.maxLength(150),
          this.summaryValidator
        ]
      ],
      type: ['', Validators.required],
      project: ['', Validators.required],
      description: ['', Validators.maxLength(500)],
      priority: ['', Validators.required],
      assignee: ['', Validators.required],
      tags: ['', Validators.maxLength(100)],
      storyPoint: ['', this.storyPointValidator],
      sprint: ['', [Validators.pattern(/^[0-9]+$/)]],
      status: ['', Validators.required],
      dueDate: ['']
    });
  }

  /**
   * Custom validator for summary
   * Allows only letters, numbers, spaces, and special chars: - / | .
   */
  private summaryValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const summaryPattern = /^[a-zA-Z0-9\s\-\/\|\.]+$/;
    
    if (!summaryPattern.test(control.value)) {
      return { invalidCharacters: true };
    }

    return null;
  }

  /**
   * Custom validator for story points
   * Only accepts prime numbers
   */
  private storyPointValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const value = parseInt(control.value, 10);

    if (isNaN(value) || value < 1) {
      return { notANumber: true };
    }

    if (!isPrime(value)) {
      return { notPrime: true };
    }

    return null;
  }

  /**
   * Load user profile data
   */
  private loadUserProfile(): void {
    const currentUser = this.authService.getCurrentUser();
    
    if (currentUser) {
      this.userProfile = {
        name: currentUser.username || currentUser.username || 'User',
        email: currentUser.email || '',
        profile: currentUser.profile,
        projectsCreated: 0,
        issuesCreated: 0
      };

      
    }
  }

  /**
   * Load dropdown data (projects and assignees)
   */
  private loadDropdownData(): void {
    forkJoin({
      projects: this.projectService.getAllProjects(),
      allUsers: this.authService.getAllUsers()
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ projects, allUsers }) => {
          console.log('✅ Dropdown data loaded:', { projects, allUsers });
          this.projects = projects;
          this.assignees = allUsers.filter(user => user.role !== UserRole.PROJECT_OWNER);
          this.isLoadingProjects = false;
          this.isLoadingAssignees = false;
        },
        error: (error: Error) => {
          console.error('❌ Error loading dropdown data:', error);
          this.isLoadingProjects = false;
          this.isLoadingAssignees = false;
          this.errorMessage = 'Failed to load form data. Please refresh the page.';
        }
      });
  }

  /**
   * Handle form submission
   */
  // Code Generated by Sidekick is for learning and experimentation purposes only.
onSubmit(): void {
  if (this.createIssueForm.invalid || this.isSubmitting) {
    this.markFormGroupTouched(this.createIssueForm);
    return;
  }

  this.isSubmitting = true;
  this.errorMessage = '';

  const formValue = this.createIssueForm.value;

  // No need for Number() conversion with [ngValue]
  const selectedProject = this.projects.find(p => p.id === formValue.project);
  if (!selectedProject) {
    this.errorMessage = 'Please select a valid project';
    this.isSubmitting = false;
    return;
  }

  if (!formValue.assignee) {
    this.toastService.error('Please select an assignee');
    this.isSubmitting = false;
    return;
  }

  const issueData = {
    summary: formValue.summary,
    projectId: formValue.project,              // Direct use, no conversion needed
    projectName: selectedProject.name,
    description: formValue.description || '',
    priority: formValue.priority,
    assigneeId: formValue.assignee,    // Direct use, no conversion needed
    status: formValue.status,
    sprint: formValue.sprint || null,
    storyPoint: formValue.storyPoint || null,
    tags: formValue.tags || '',
    type: formValue.type,
    dueDate: formValue.dueDate || null
  };
  
  console.log('📤 Submitting issue:', issueData);
  console.log('📦 Selected project:', selectedProject);

  this.issueService.createIssue(issueData)
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (createdIssue) => {
        console.log('✅ Issue created successfully:', createdIssue);
        this.isSubmitting = false;
        this.toastService.success('Issue created successfully!');
        this.router.navigate(['/dashboard/owner']);
      },
      error: (error: any) => {
        console.error('❌ Error creating issue:', error);
        this.isSubmitting = false;
        
        if (error.error?.validationErrors) {
          const errors = error.error.validationErrors
            .map((e: any) => `• ${e.field}: ${e.message}`)
            .join('\n');
          this.errorMessage = `Validation Failed:\n${errors}`;
        } else if (error.error?.message) {
          this.errorMessage = error.error.message;
        } else {
          this.errorMessage = 'Failed to create issue. Please try again.';
        }
      }
    });
}


  /**
   * Reset form to initial state
   */
  onReset(): void {
    this.createIssueForm.reset();
    this.errorMessage = '';
    console.log('🔄 Form reset');
  }

  /**
   * Mark all form fields as touched to trigger validation messages
   */
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  /**
   * Get form control for template
   */
  get f() {
    return this.createIssueForm.controls;
  }

  /**
   * Check if field has error
   */
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.createIssueForm.get(fieldName);
    return !!(field?.hasError(errorType) && (field?.dirty || field?.touched));
  }
  /**
 * Get today's date in yyyy-MM-dd format for date input min attribute
 */
getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}
}

/**
 * Helper function to check if a number is prime
 */
function isPrime(num: number): boolean {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  
  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) {
      return false;
    }
  }
  
  return true;
}
