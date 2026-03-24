import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { SidebarComponent, UserProfile } from '../../../../shared/components/sidebar/sidebar';
import { DashboardHeaderComponent } from '../../../../shared/components/dashboard-header/dashboard-header';
import { AuthService } from '../../../../core/services/auth';
import { ProjectService } from '../../services/project';
import { DashboardService } from '../../../../core/services/dashboard';
import { User } from '../../../../models/user.model';
import { ToastService } from '../../../../core/services/toast';


@Component({
  selector: 'app-create-project',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    SidebarComponent,
    DashboardHeaderComponent
  ],
  templateUrl: './create-project.html',
  styleUrl: './create-project.css'
})
export class CreateProjectComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // User Profile for Sidebar
  userProfile: UserProfile = {
    name: '',
    email: '',
    projectsCreated: 0,
    issuesCreated: 0
  };

  // Current logged-in user
  currentUser: User | null = null;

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
      active: true
    },
    {
      label: 'Create Issue',
      icon: 'fas fa-ticket-alt',
      route: '/issues/create',
      active: false
    }
  ];

  // Form
  createProjectForm!: FormGroup;
  isSubmitting = false;
  errorMessage = '';

  // Min/Max dates for validation
  minStartDate: string;
  maxEndDate: string;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private projectService: ProjectService,
    private dashboardService: DashboardService,
    private toastService: ToastService
  ) {
    // Set date constraints
    const today = new Date();
    this.minStartDate = this.formatDateForInput(today);
    
    const maxDate = new Date();
    maxDate.setFullYear(maxDate.getFullYear() + 10);
    this.maxEndDate = this.formatDateForInput(maxDate);
  }

  ngOnInit(): void {
    this.initializeForm();
    this.loadUserProfile();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Initialize the reactive form
   */
  private initializeForm(): void {
    this.createProjectForm = this.fb.group({
      projectName: [
        '',
        [
          Validators.required,
          Validators.maxLength(150),
          this.projectNameValidator
        ]
      ],
      projectOwner: [{ value: '', disabled: true }, Validators.required], // ✅ Disabled
      projectOwnerName: [{ value: '', disabled: true }], // ✅ Display name (read-only)
      startDate: ['', Validators.required],
      endDate: ['', Validators.required]
    }, {
      validators: this.dateRangeValidator
    });
  }

  /**
   * Custom validator for project name
   * Allows only letters, numbers, spaces, and special chars: - / | .
   */
  private projectNameValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const projectNamePattern = /^[a-zA-Z0-9\s\-\/\|\.]+$/;
    
    if (!projectNamePattern.test(control.value)) {
      return { invalidCharacters: true };
    }

    return null;
  }

  /**
   * Custom validator to ensure end date is not before start date
   */
  private dateRangeValidator(group: AbstractControl): ValidationErrors | null {
    const startDate = group.get('startDate')?.value;
    const endDate = group.get('endDate')?.value;

    if (!startDate || !endDate) {
      return null;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      return { dateRangeInvalid: true };
    }

    return null;
  }

  /**
   * Load user profile data
   */
  private loadUserProfile(): void {
    const currentUser = this.authService.getCurrentUser();
    
    if (currentUser) {
      this.currentUser = currentUser;

      this.userProfile = {
        name: currentUser.username || 'User',
        email: currentUser.email || '',
        profile: currentUser.profile,
        projectsCreated: 0,
        issuesCreated: 0
      };

      // ✅ Auto-fill owner fields
      this.createProjectForm.patchValue({
        projectOwner: currentUser.id,
        projectOwnerName: currentUser.username
      });

      console.log('✅ Owner auto-filled:', currentUser.username);

      
    }
  }

  /**
   * Handle form submission
   */
  onSubmit(): void {
    if (this.createProjectForm.invalid || this.isSubmitting) {
      this.markFormGroupTouched(this.createProjectForm);
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    // ✅ Use getRawValue() to get disabled field values
    const formValue = this.createProjectForm.getRawValue();

    const projectData = {
      name: formValue.projectName,
      ownerId: formValue.projectOwner, // ✅ Get the disabled field value
      startDate: formValue.startDate,
      endDate: formValue.endDate
    };

    console.log('📤 Creating project:', projectData);

    this.projectService.createProject(projectData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (createdProject) => {
          console.log('✅ Project created successfully:', createdProject);
          this.isSubmitting = false;
          
          // Show success message (you can use a toast notification instead)
          this.toastService.success('Project created successfully!');
          
          // Redirect to owner dashboard
          this.router.navigate(['/dashboard/owner']);
        },
        error: (error: any) => {
          console.error('❌ Error creating project:', error);
          this.isSubmitting = false;
          
          // Extract error message from server response
          this.errorMessage = error?.error?.message || 
                             error?.message || 
                             'Failed to create project. Please try again.';
        }
      });
  }

  /**
   * Reset form to initial state
   */
  onReset(): void {
    this.createProjectForm.reset();
    
    // ✅ Re-fill owner fields after reset
    if (this.currentUser) {
      this.createProjectForm.patchValue({
        projectOwner: this.currentUser.id,
        projectOwnerName: this.currentUser.username
      });
    }
    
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
   * Format date for input field (YYYY-MM-DD)
   */
  private formatDateForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Get form control for template
   */
  get f() {
    return this.createProjectForm.controls;
  }

  /**
   * Check if field has error
   */
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.createProjectForm.get(fieldName);
    return !!(field?.hasError(errorType) && (field?.dirty || field?.touched));
  }

  /**
   * Check if form has date range error
   */
  hasDateRangeError(): boolean {
    const form = this.createProjectForm;
    return !!(form.hasError('dateRangeInvalid') && 
             (form.get('startDate')?.touched || form.get('endDate')?.touched));
  }

  /**
   * Get owner display name for template
   */
  getOwnerDisplayName(): string {
    return this.currentUser?.username || 'Loading...';
  }
}
