import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, throwError, of } from 'rxjs';
import { Project, ProjectResponse } from '../../../models/project.model';
import { MapperService } from '../../../core/services/mapper';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private apiUrl = 'http://localhost:9090';

  constructor(
    private http: HttpClient,
    private mapper: MapperService
  ) {}

  /**
   * Create new project
   */
  createProject(projectData: any): Observable<Project> {
    const payload = {
      projectName: projectData.name,
      projectOwner: projectData.ownerId,
      startDate: projectData.startDate,
      endDate: projectData.endDate,
      description: projectData.description || ''
    };

    return this.http.post<ProjectResponse>(`${this.apiUrl}/projects`, payload)
      .pipe(
        map(response => {
          console.log('✅ Project created:', response);
          return this.mapper.mapProject(response);
        }),
        catchError(error => {
          console.error('❌ Error creating project:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Get project by ID
   */
  getProjectById(projectId: number): Observable<Project | null> {
    return this.http.get<ProjectResponse>(`${this.apiUrl}/projects/${projectId}`)
      .pipe(
        map(response => {
          console.log('📥 Raw project response:', response);
          const mapped = this.mapper.mapProject(response);
          console.log('✅ Mapped project:', mapped);
          return mapped;
        }),
        catchError(error => {
          console.error('❌ Error fetching project:', error);
          return of(null);
        })
      );
  }

  /**
   * Get all projects
   */
  getAllProjects(): Observable<Project[]> {
    return this.http.get<ProjectResponse[]>(`${this.apiUrl}/projects`)
      .pipe(
        map(response => {
          console.log('📥 Raw projects response:', response);
          const mapped = this.mapper.mapProjects(response);
          console.log('✅ Mapped projects:', mapped);
          return mapped;
        }),
        catchError(error => {
          console.error('❌ Error fetching projects:', error);
          return of([]);
        })
      );
  }

  /**
   * Get projects by owner ID
   */
  getProjectsByOwner(ownerId: number): Observable<Project[]> {
    return this.http.get<ProjectResponse[]>(`${this.apiUrl}/projects/owner/${ownerId}`)
      .pipe(
        map(response => {
          console.log('📥 Raw owner projects response:', response);
          const mapped = this.mapper.mapProjects(response);
          console.log('✅ Mapped owner projects:', mapped);
          return mapped;
        }),
        catchError(error => {
          console.error('❌ Error fetching owner projects:', error);
          return of([]);
        })
      );
  }

  /**
   * Update project
   */
  updateProject(projectId: number, projectData: any): Observable<Project> {
    const payload = {
      name: projectData.name,
      ownerId: projectData.ownerId,
      startDate: projectData.startDate,
      endDate: projectData.endDate,
      description: projectData.description || ''
    };

    return this.http.put<ProjectResponse>(`${this.apiUrl}/projects/${projectId}`, payload)
      .pipe(
        map(response => {
          console.log('✅ Project updated:', response);
          return this.mapper.mapProject(response);
        }),
        catchError(error => {
          console.error('❌ Error updating project:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Delete project
   */
  deleteProject(projectId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/projects/${projectId}`)
      .pipe(
        map(() => {
          console.log('✅ Project deleted:', projectId);
        }),
        catchError(error => {
          console.error('❌ Error deleting project:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Get project statistics
   */
  getProjectStats(projectId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/projects/${projectId}/stats`)
      .pipe(
        map(response => {
          console.log('📊 Project stats:', response);
          return response;
        }),
        catchError(error => {
          console.error('❌ Error fetching project stats:', error);
          return of({
            totalIssues: 0,
            todoCount: 0,
            developmentCount: 0,
            testingCount: 0,
            completedCount: 0,
            totalMembers: 0
          });
        })
      );
  }

  /**
   * Get project members
   */
  getProjectMembers(projectId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/projects/${projectId}/members`)
      .pipe(
        map(response => {
          console.log('👥 Project members:', response);
          return response;
        }),
        catchError(error => {
          console.error('❌ Error fetching project members:', error);
          return of([]);
        })
      );
  }

  /**
   * Add member to project
   */
  addProjectMember(projectId: number, userId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/projects/${projectId}/members`, { userId })
      .pipe(
        map(response => {
          console.log('✅ Member added to project:', response);
          return response;
        }),
        catchError(error => {
          console.error('❌ Error adding member to project:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Remove member from project
   */
  removeProjectMember(projectId: number, userId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/projects/${projectId}/members/${userId}`)
      .pipe(
        map(() => {
          console.log('✅ Member removed from project');
        }),
        catchError(error => {
          console.error('❌ Error removing member from project:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Search projects
   */
  searchProjects(searchQuery: string, filters?: any): Observable<Project[]> {
    let url = `${this.apiUrl}/projects/search?query=${encodeURIComponent(searchQuery)}`;
    
    if (filters?.ownerId) {
      url += `&ownerId=${filters.ownerId}`;
    }
    if (filters?.status) {
      url += `&status=${filters.status}`;
    }
    if (filters?.startDate) {
      url += `&startDate=${filters.startDate}`;
    }
    if (filters?.endDate) {
      url += `&endDate=${filters.endDate}`;
    }

    return this.http.get<ProjectResponse[]>(url)
      .pipe(
        map(response => {
          console.log('📥 Search results:', response);
          return this.mapper.mapProjects(response);
        }),
        catchError(error => {
          console.error('❌ Error searching projects:', error);
          return of([]);
        })
      );
  }

  /**
   * Get projects with issue counts
   */
  getProjectsWithIssueCounts(ownerId?: number): Observable<any[]> {
    const url = ownerId 
      ? `${this.apiUrl}/projects/with-counts?ownerId=${ownerId}`
      : `${this.apiUrl}/projects/with-counts`;

    return this.http.get<any[]>(url)
      .pipe(
        map(response => {
          console.log('📊 Projects with issue counts:', response);
          return response;
        }),
        catchError(error => {
          console.error('❌ Error fetching projects with counts:', error);
          return of([]);
        })
      );
  }

  /**
   * Archive project
   */
  archiveProject(projectId: number): Observable<Project> {
    return this.http.patch<ProjectResponse>(`${this.apiUrl}/projects/${projectId}/archive`, {})
      .pipe(
        map(response => {
          console.log('✅ Project archived:', response);
          return this.mapper.mapProject(response);
        }),
        catchError(error => {
          console.error('❌ Error archiving project:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Unarchive project
   */
  unarchiveProject(projectId: number): Observable<Project> {
    return this.http.patch<ProjectResponse>(`${this.apiUrl}/projects/${projectId}/unarchive`, {})
      .pipe(
        map(response => {
          console.log('✅ Project unarchived:', response);
          return this.mapper.mapProject(response);
        }),
        catchError(error => {
          console.error('❌ Error unarchiving project:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Get project activity/timeline
   */
  getProjectActivity(projectId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/projects/${projectId}/activity`)
      .pipe(
        map(response => {
          console.log('📜 Project activity:', response);
          return response;
        }),
        catchError(error => {
          console.error('❌ Error fetching project activity:', error);
          return of([]);
        })
      );
  }

  /**
   * Export project data
   */
  exportProject(projectId: number, format: 'csv' | 'excel' | 'pdf' = 'csv'): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/projects/${projectId}/export?format=${format}`, {
      responseType: 'blob'
    })
      .pipe(
        map(response => {
          console.log('✅ Project exported');
          return response;
        }),
        catchError(error => {
          console.error('❌ Error exporting project:', error);
          return throwError(() => error);
        })
      );
  }
}
