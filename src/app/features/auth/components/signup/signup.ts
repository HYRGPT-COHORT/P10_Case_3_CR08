import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { ROLE_DISPLAY_NAMES } from '../../../../constants/roles';
import { UserRole } from '../../../../enums/user-role.enum';
import { LoadingService } from '../../../../core/services/loading';
import { APP_CONSTANTS } from '../../../../constants/app-constants';
import { SignupRequest } from '../../../../models/auth.model';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class SignupComponent implements OnInit {
  signupForm!: FormGroup;
  errorMessage: string = '';
  isLoading: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  profilePreviewUrl: string = '';
  showProfilePreview: boolean = false;
  
  // Role options
  roles = [
    { value: UserRole.PROJECT_OWNER, label: ROLE_DISPLAY_NAMES[UserRole.PROJECT_OWNER], description: 'Create and manage projects' },
    { value: UserRole.ASSIGNEE, label: ROLE_DISPLAY_NAMES[UserRole.ASSIGNEE], description: 'Work on assigned issues' }
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private loadingService: LoadingService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Check if already authenticated
    if (this.authService.isAuthenticated()) {
      this.authService.navigateToDashboard();
      return;
    }

    // Initialize form
    this.initializeForm();

    // Subscribe to loading state
    this.loadingService.loading$.subscribe(loading => {
      this.isLoading = loading;
    });
  }

  /**
   * Initialize signup form with validators
   */
  private initializeForm(): void {
    this.signupForm = this.fb.group({
      username: ['', [
        Validators.required,
        Validators.minLength(APP_CONSTANTS.VALIDATION.USERNAME_MIN_LENGTH),
        Validators.maxLength(APP_CONSTANTS.VALIDATION.USERNAME_MAX_LENGTH)
      ]],
      email: ['', [
        Validators.required,
        Validators.email,
        Validators.pattern(APP_CONSTANTS.VALIDATION.EMAIL_PATTERN)
      ]],
      profileUrl: ['', [  // ✅ Added profile URL field
        Validators.pattern(/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp|svg)$/i)
      ]],
      password: ['', [
        Validators.required,
        Validators.minLength(APP_CONSTANTS.VALIDATION.PASSWORD_MIN_LENGTH),
        Validators.maxLength(APP_CONSTANTS.VALIDATION.PASSWORD_MAX_LENGTH)
      ]],
      confirmPassword: ['', [Validators.required]],
      role: [UserRole.ASSIGNEE, [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });

     this.signupForm.get('profileUrl')?.valueChanges.subscribe(url => {
      this.onProfileUrlChange(url);
    });
  }

  /**
   * Custom validator to check if passwords match
   */
  private passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    
    return password === confirmPassword ? null : { passwordMismatch: true };
  }
  onProfileUrlChange(url: string): void {
    if (url && this.signupForm.get('profileUrl')?.valid) {
      this.profilePreviewUrl = url;
      this.showProfilePreview = true;
    } else {
      this.showProfilePreview = false;
    }
  }

  // ✅ Handle preview image error
  onProfileImageError(): void {
    this.showProfilePreview = false;
  }


  /**
   * Handle form submission
   */
  onSubmit(): void {
  if (this.signupForm.invalid) {
    return;
  }

  this.isLoading = true;
  this.errorMessage = '';

  const userData: SignupRequest = {
    name: this.signupForm.value.username,
    email: this.signupForm.value.email,
    password: this.signupForm.value.password,
    role: this.signupForm.value.role,
    profile: this.signupForm.value.profileUrl  
  };

  this.authService.signup(userData).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.authService.navigateToDashboard();
      },
      error: (error: Error) => {
        this.errorMessage = error.message;
        this.isLoading = false;
      }
    });
  }



  /**
   * Toggle password visibility
   */
  togglePasswordVisibility(field: 'password' | 'confirmPassword'): void {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  /**
   * Mark all form fields as touched to show validation errors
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
   * Check if field has error
   */
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.signupForm.get(fieldName);
    return !!(field && field.hasError(errorType) && (field.dirty || field.touched));
  }

  /**
   * Get error message for field
   */
  getErrorMessage(fieldName: string): string {
    const field = this.signupForm.get(fieldName);
    
    if (!field || !field.errors || !field.touched) {
      return '';
    }

    if (field.hasError('required')) {
      return `${this.getFieldLabel(fieldName)} is required`;
    }

    if (field.hasError('email') || field.hasError('pattern')) {
      return 'Please enter a valid email address';
    }

    if (field.hasError('minlength')) {
      const minLength = field.errors['minlength'].requiredLength;
      return `${this.getFieldLabel(fieldName)} must be at least ${minLength} characters`;
    }

    if (field.hasError('maxlength')) {
      const maxLength = field.errors['maxlength'].requiredLength;
      return `${this.getFieldLabel(fieldName)} must not exceed ${maxLength} characters`;
    }

    return 'Invalid input';
  }

  /**
   * Check if passwords match
   */
  hasPasswordMismatch(): boolean {
    const confirmPassword = this.signupForm.get('confirmPassword');
    return !!(confirmPassword?.touched && this.signupForm.hasError('passwordMismatch'));
  }

  /**
   * Get field label for error messages
   */
  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      username: 'Username',
      email: 'Email',
      profileUrl: 'Profile Picture URL',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      role: 'Role'
    };
    return labels[fieldName] || fieldName;
  }

  /**
   * Navigate to login page
   */
  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
