import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, throwError, of } from 'rxjs';
import { Issue, IssueResponse, CreateIssueDto, UpdateIssueDto, IssueFilters } from '../../../models/issue.model';
import { environment } from '../../../../environments/environment';
import { MapperService } from '../../../core/services/mapper';

@Injectable({
  providedIn: 'root',
})
export class IssueService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private mapperService: MapperService 
  ) {}

  /**
   * Get issue by ID
   */
  getIssueById(issueId: number): Observable<Issue | null> {
    return this.http.get<IssueResponse>(`${this.apiUrl}/issues/${issueId}`)
      .pipe(
        map(response => {
          console.log('📥 Raw issue response:', response);
          const mapped = this.mapperService.mapIssue(response);
          console.log('✅ Mapped issue:', mapped);
          return mapped;
        }),
        catchError(error => {
          console.error('❌ Error fetching issue:', error);
          return of(null);
        })
      );
  }

  getIssuesByOwner(ownerId: number): Observable<Issue[]> {
    return this.http.get<any>(`${this.apiUrl}/issues/owner/${ownerId}`)
      .pipe(
        map(response => {
          console.log('📥 Raw owner issues response:', response);
          
          // ✅ Extract the nested 'issues' array from the response object
          const issuesArray = response.issues || response || [];
          
          console.log('✅ Issues array extracted:', issuesArray);
          
          // ✅ Now map the array using MapperService
          return issuesArray.map((r: IssueResponse) => this.mapperService.mapIssue(r));
        }),
        catchError(error => {
          console.error('❌ Error fetching owner issues:', error);
          return of([]);
        })
      );
  }

  /**
   * Get all issues
   */
  getIssues(filters?: IssueFilters): Observable<Issue[]> {
    let params = new HttpParams();

    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = (filters as any)[key];
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get<IssueResponse[]>(`${this.apiUrl}/issues`, { params })
      .pipe(
        map(responses => {
          console.log('✅ Issues fetched:', responses);
          return responses.map(r => this.mapperService.mapIssue(r));
        }),
        catchError(error => {
          console.error('❌ Error fetching issues:', error);
          return of([]);
        })
      );
  }

  /**
   * Create new issue
   */
  createIssue(issueData: any): Observable<Issue> {
    const currentUserId = this.getCurrentUserId();

    const payload: CreateIssueDto = {
      summary: issueData.summary,
      project: issueData.projectId,
      projectName: issueData.projectName,
      description: issueData.description || '',
      priority: issueData.priority,
      assigneeId: issueData.assigneeId ,
      status: issueData.status,
      sprint: this.formatSprint(issueData.sprint),
      storyPoint: issueData.storyPoint || null,
      createdBy: currentUserId,
      tags: this.formatTags(issueData.tags),
      type: issueData.type,
      dueDate: issueData.dueDate || null
    };

    console.log('📤 Creating issue with payload:', payload);

    return this.http.post<IssueResponse>(`${this.apiUrl}/issues`, payload)
      .pipe(
        map(response => {
          console.log('✅ Issue created:', response);
          return this.mapperService.mapIssue(response);
        }),
        catchError(error => {
          console.error('❌ Error creating issue:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Update issue
   */
  updateIssue(issueId: number, updateData: UpdateIssueDto): Observable<Issue> {
    return this.http.put<IssueResponse>(`${this.apiUrl}/issues/${issueId}`, updateData)
      .pipe(
        map(response => {
          console.log('✅ Issue updated:', response);
          return this.mapperService.mapIssue(response);
        }),
        catchError(error => {
          console.error('❌ Error updating issue:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Update issue status only
   */
  updateIssueStatus(issueId: number, status: string): Observable<Issue> {
    return this.http.patch<IssueResponse>(`${this.apiUrl}/issues/${issueId}/status`, { status })
      .pipe(
        map(response => {
          console.log('✅ Issue status updated:', response);
          return this.mapperService.mapIssue(response);
        }),
        catchError(error => {
          console.error('❌ Error updating issue status:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Update issue priority
   */
  updateIssuePriority(issueId: number, priority: string): Observable<Issue> {
    return this.http.patch<IssueResponse>(`${this.apiUrl}/issues/${issueId}/priority`, { priority })
      .pipe(
        map(response => {
          console.log('✅ Issue priority updated:', response);
          return this.mapperService.mapIssue(response);
        }),
        catchError(error => {
          console.error('❌ Error updating issue priority:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Delete issue
   */
  deleteIssue(issueId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/issues/${issueId}`)
      .pipe(
        map(() => {
          console.log('✅ Issue deleted:', issueId);
        }),
        catchError(error => {
          console.error('❌ Error deleting issue:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Get issues for a project (using query param)
   */
  getProjectIssues(projectId: number): Observable<Issue[]> {
    return this.getIssues({ project: projectId });
  }

  /**
   * Get issues by project (using endpoint)
   */
  getIssuesByProject(projectId: number): Observable<Issue[]> {
    return this.http.get<IssueResponse[]>(`${this.apiUrl}/projects/${projectId}/issues`)
      .pipe(
        map(responses => {
          console.log('✅ Project issues fetched:', responses);
          return responses.map(r => this.mapperService.mapIssue(r));
        }),
        catchError(error => {
          console.error('❌ Error fetching project issues:', error);
          return of([]);
        })
      );
  }

  /**
   * Get issues assigned to user
   */
  getAssignedIssues(userId: number): Observable<Issue[]> {
    return this.getIssues({ assigneeId: userId });
  }

  /**
   * Search issues
   */
  searchIssues(searchQuery: string, filters?: any): Observable<Issue[]> {
    let params = new HttpParams().set('query', searchQuery);
    
    if (filters?.projectId) params = params.set('projectId', filters.projectId);
    if (filters?.assigneeId) params = params.set('assigneeId', filters.assigneeId);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.priority) params = params.set('priority', filters.priority);

    return this.http.get<IssueResponse[]>(`${this.apiUrl}/issues/search`, { params })
      .pipe(
        map(responses => {
          console.log('📥 Search results:', responses);
          return responses.map(r => this.mapperService.mapIssue(r));
        }),
        catchError(error => {
          console.error('❌ Error searching issues:', error);
          return of([]);
        })
      );
  }

  /**
   * Get issue statistics for a project
   */
  getProjectIssueStats(projectId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/projects/${projectId}/issue-stats`)
      .pipe(
        map(response => {
          console.log('📊 Project issue stats:', response);
          return response;
        }),
        catchError(error => {
          console.error('❌ Error fetching issue stats:', error);
          return of({
            total: 0,
            todoCount: 0,
            developmentCount: 0,
            testingCount: 0,
            completedCount: 0
          });
        })
      );
  }

  /**
   * Assign issue to user
   */
  assignIssue(issueId: number, assigneeId: number): Observable<Issue> {
    return this.http.patch<IssueResponse>(`${this.apiUrl}/issues/${issueId}/assign`, { assigneeId })
      .pipe(
        map(response => {
          console.log('✅ Issue assigned:', response);
          return this.mapperService.mapIssue(response);
        }),
        catchError(error => {
          console.error('❌ Error assigning issue:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Unassign issue
   */
  unassignIssue(issueId: number): Observable<Issue> {
    return this.http.patch<IssueResponse>(`${this.apiUrl}/issues/${issueId}/unassign`, {})
      .pipe(
        map(response => {
          console.log('✅ Issue unassigned:', response);
          return this.mapperService.mapIssue(response);
        }),
        catchError(error => {
          console.error('❌ Error unassigning issue:', error);
          return throwError(() => error);
        })
      );
  }

  // ========== PRIVATE HELPER METHODS ==========

  /**
   * Generate issue key (e.g., PROJ-123)
   */
  private generateIssueKey(projectName: string, issueId: number): string {
    const projectKey = projectName
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 4);
    
    return `${projectKey}-${issueId}`;
  }

  /**
   * Format tags (remove special characters, keep only alphanumeric)
   */
  private formatTags(tags: string | null | undefined): string {
    if (!tags) return '';
    
    return tags
      .split(',')
      .map(tag => tag.trim().replace(/[^a-zA-Z0-9\s]/g, ''))
      .filter(tag => tag.length > 0)
      .join(', ');
  }

  /**
   * Format sprint as "Sprint X" or "Backlog"
   */
  private formatSprint(sprint: number | string | null | undefined): string {
    if (!sprint || sprint === 'Backlog' || sprint === 'backlog') {
      return 'Backlog';
    }
    
    const sprintNum = typeof sprint === 'string' ? parseInt(sprint) : sprint;
    
    if (isNaN(sprintNum) || sprintNum <= 0) {
      return 'Backlog';
    }
    
    return `Sprint ${sprintNum}`;
  }

  /**
   * Get current user ID from localStorage
   */
  private getCurrentUserId(): number {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      try {
        const user = JSON.parse(currentUser);
        return user.userId || user.id;
      } catch (e) {
        console.error('Error parsing current user:', e);
      }
    }
    
    console.warn('⚠️ No current user found, using default ID 1');
    return 1; // Fallback - handle this properly in production
  }
}
