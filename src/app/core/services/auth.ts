import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { tap, catchError, map, switchMap } from 'rxjs/operators';

import { User } from '../../models/user.model';
import { UserRole } from '../../enums/user-role.enum';
import { LoginRequest, SignupRequest, AuthResponse } from '../../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'http://localhost:9090/users';
  
  private http = inject(HttpClient);
  private router = inject(Router);

  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;

  constructor() {
    const storedUser = this.getUserFromStorage();
    this.currentUserSubject = new BehaviorSubject<User | null>(storedUser);
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  signup(userData: SignupRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(this.API_URL, userData, { withCredentials: true })
      .pipe(
        // ✅ Fetch full user details after signup
        switchMap(response => {
          console.log('✅ Signup response:', response);
          // Fetch full user profile including avatar
          return this.getUserById(response.id).pipe(
            map(user => {
              if (user) {
                this.handleAuthSuccessWithUser(user);
              }
              return response; // Return original response for compatibility
            })
          );
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('Signup error:', error);
          
          let errorMessage = 'Signup failed. Please try again.';
          
          if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.status === 0) {
            errorMessage = 'Cannot connect to server. Please check your connection.';
          }
          
          return throwError(() => new Error(errorMessage));
        })
      );
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/login`, credentials, { 
        withCredentials: true 
      })
      .pipe(
        // ✅ Fetch full user details after login
        switchMap(response => {
          console.log('✅ Login response:', response);
          // Fetch full user profile including avatar
          return this.getUserById(response.id).pipe(
            map(user => {
              if (user) {
                this.handleAuthSuccessWithUser(user);
              }
              return response; // Return original response for compatibility
            })
          );
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('Login error:', error);
          
          let errorMessage = 'Login failed. Please try again.';
          
          if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.status === 0) {
            errorMessage = 'Cannot connect to server. Please check your connection.';
          }
          
          return throwError(() => new Error(errorMessage));
        })
      );
  }

  logout(): void {
    this.http.post(`${this.API_URL}/logout`, {}, {
      withCredentials: true
    }).subscribe({
      next: () => {
        this.clearUserFromStorage();
        this.currentUserSubject.next(null);
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Logout error:', error);
        this.clearUserFromStorage();
        this.currentUserSubject.next(null);
        this.router.navigate(['/auth/login']);
      }
    });
  }

  isAuthenticated(): boolean {
    return this.currentUserValue !== null;
  }

  getCurrentUser(): User | null {
    return this.currentUserValue;
  }

  hasRole(role: UserRole): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  hasAnyRole(roles: UserRole[]): boolean {
    const user = this.getCurrentUser();
    return user && user.role ? roles.includes(user.role) : false;
  }

  navigateToDashboard(): void {
    const user = this.getCurrentUser();
    if (!user) {
      this.router.navigate(['/auth/login']);
      return;
    }

    const dashboardRoute = user.role === UserRole.PROJECT_OWNER 
      ? '/dashboard/owner' 
      : '/dashboard/assignee';
    
    this.router.navigate([dashboardRoute]);
  }

  getDashboardRoute(): string {
    const user = this.getCurrentUser();
    if (!user) {
      return '/auth/login';
    }

    return user.role === UserRole.PROJECT_OWNER 
      ? '/dashboard/owner' 
      : '/dashboard/assignee';
  }

  /**
   * Get users by role
   * Used for dropdowns like Project Owner selection
   */
  getUsersByRole(role: string): Observable<User[]> {
    return this.http.get<AuthResponse[]>(`${this.API_URL}?role=${role}`, {
      withCredentials: true
    })
      .pipe(
        map(responses => {
          console.log('✅ Raw users by role response:', responses);
          
          // Map AuthResponse[] to User[]
          const users = responses.map(response => ({
            id: response.id,
            username: response.name,
            name: response.name,
            email: response.email,
            role: this.mapBackendRole(response.role),
            profile: response.profile
          }));
          
          console.log('✅ Mapped users by role:', users);
          return users;
        }),
        catchError(error => {
          console.error('❌ Error loading users by role:', error);
          return of([]);
        })
      );
  }

  /**
   * Get all users (admin functionality)
   */
  getAllUsers(): Observable<User[]> {
    return this.http.get<AuthResponse[]>(this.API_URL, {
      withCredentials: true
    })
      .pipe(
        map(responses => {
          console.log('✅ Raw all users response:', responses);
          
          const users = responses.map(response => ({
            id: response.id,
            username: response.name,
            name: response.name,
            email: response.email,
            role: this.mapBackendRole(response.role),
            profile: response.profile
          }));
          
          console.log('✅ Mapped all users:', users);
          return users;
        }),
        catchError(error => {
          console.error('❌ Error loading all users:', error);
          return of([]);
        })
      );
  }

  /**
   * Get user by ID
   */
  getUserById(userId: number): Observable<User | null> {
    return this.http.get<AuthResponse>(`${this.API_URL}/${userId}`, {
      withCredentials: true
    })
      .pipe(
        map(response => {
          console.log('✅ Raw user by ID response:', response);
          
          const user: User = {
            id: response.id,
            username: response.name,
            email: response.email,
            role: this.mapBackendRole(response.role),
            profile: response.profile  // ✅ Profile URL included
          };
          
          console.log('✅ Mapped user by ID:', user);
          return user;
        }),
        catchError(error => {
          console.error('❌ Error loading user by ID:', error);
          return of(null);
        })
      );
  }

  /**
   * Search users by name or email
   */
  searchUsers(searchTerm: string): Observable<User[]> {
    return this.http.get<AuthResponse[]>(`${this.API_URL}/search?q=${encodeURIComponent(searchTerm)}`, {
      withCredentials: true
    })
      .pipe(
        map(responses => {
          const users = responses.map(response => ({
            id: response.id,
            username: response.name,
            name: response.name,
            email: response.email,
            role: this.mapBackendRole(response.role),
            profile: response.profile  // ✅ Include profile in search results
          }));
          
          return users;
        }),
        catchError(error => {
          console.error('❌ Error searching users:', error);
          return of([]);
        })
      );
  }

  // ============ PRIVATE HELPER METHODS ============

  // ✅ New method: Handle auth success with full User object
  private handleAuthSuccessWithUser(user: User): void {
    console.log('✅ Storing user with profile:', user);
    this.saveUserToStorage(user);
    this.currentUserSubject.next(user);
  }

  // ⚠️ Deprecated: Use handleAuthSuccessWithUser instead
  private handleAuthSuccess(response: AuthResponse): void {
    const user: User = {
      id: response.id,
      username: response.name,
      email: response.email,
      role: this.mapBackendRole(response.role),
      profile: response.profile
    };
    
    this.saveUserToStorage(user);
    this.currentUserSubject.next(user);
  }

  private mapBackendRole(backendRole: string): UserRole {
    switch (backendRole) {
      case 'PROJECT_OWNER':
        return UserRole.PROJECT_OWNER;
      case 'ASSIGNEE':
        return UserRole.ASSIGNEE;
      default:
        return UserRole.ASSIGNEE;
    }
  }

  private saveUserToStorage(user: User): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  private getUserFromStorage(): User | null {
    try {
      const userJson = localStorage.getItem('currentUser');
      return userJson ? JSON.parse(userJson) : null;
    } catch (error) {
      console.error('Failed to parse user from storage:', error);
      return null;
    }
  }

  private clearUserFromStorage(): void {
    localStorage.removeItem('currentUser');
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred during authentication';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = error.error?.message || 
                    error.error?.error || 
                    `Server error: ${error.status}`;
    }

    console.error('Auth Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
