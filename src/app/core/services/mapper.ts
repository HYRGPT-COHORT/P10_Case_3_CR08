import { Injectable } from '@angular/core';
import { Project, ProjectResponse } from '../../models/project.model';
import { Issue, IssueResponse } from '../../models/issue.model';
import { User } from '../../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class MapperService {
  
  /**
   * Map backend ProjectResponse to frontend Project model
   */
  mapProject(response: ProjectResponse): Project {
    return {
      id: response.id,
      name: response.projectName,
      description: response.description,
      startDate: new Date(response.startDate),
      endDate: new Date(response.endDate),
      ownerId: response.projectOwner
    };
  }

  /**
   * Map backend IssueResponse to frontend Issue model
   */
  mapIssue(response: IssueResponse): Issue {
    console.log('🔄 Mapping issue response:', response);
    console.log('🔄 Assignee ID:', response.assignee);
    console.log('🔄 Assignee Name:', response.assigneeName);
    console.log('🔄 Assignee Email:', response.assigneeEmail);
    console.log('🔄 Assignee Profile:', response.assigneeProfile);

    // ✅ Build assignee User object (only if assignee ID exists)
    const assignee: User | undefined = response.assignee ? {
      id: response.assignee,
      username: response.assigneeName || 'Unknown User',
      email: response.assigneeEmail || '',
      profilePicture: response.assigneeProfile || undefined
    } as User : undefined;

    // ✅ Build createdBy User object (only if createdBy ID exists)
    const createdBy: User | undefined = response.createdBy ? {
      id: response.createdBy,
      username: response.createdByName || 'Unknown User',
      email: response.createdByEmail || '',
      profilePicture: response.createdByProfile || undefined
    } as User : undefined;

    const mappedIssue: Issue = {
      id: response.id,
      summary: response.summary,
      description: response.description,
      status: response.status,
      priority: response.priority,
      dueDate: response.dueDate ? new Date(response.dueDate) : undefined,
      project: response.project,
      projectName: response.projectName,
      
      // ✅ Assignee as User object
      assignee: assignee,
      
      // ✅ CreatedBy as User object + ID
      createdBy: createdBy,
      createdById: response.createdBy,
      
      createdAt: new Date(response.createdOn),
      updatedAt: response.lastUpdated ? new Date(response.lastUpdated) : undefined,
      sprint: response.sprint,
      storyPoint: response.storyPoint,
      tags: response.tags,
      type: response.type
    };

    console.log('✅ Mapped issue:', mappedIssue);
    console.log('✅ Mapped assignee object:', mappedIssue.assignee);
    console.log('✅ Assignee username:', mappedIssue.assignee?.username);

    return mappedIssue;
  }

  /**
   * Map multiple projects
   */
  mapProjects(responses: ProjectResponse[]): Project[] {
    return responses.map(r => this.mapProject(r));
  }

  /**
   * Map multiple issues
   */
  mapIssues(responses: IssueResponse[]): Issue[] {
    return responses.map(r => this.mapIssue(r));
  }
}
