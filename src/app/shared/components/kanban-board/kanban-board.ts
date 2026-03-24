import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Issue } from '../../../models/issue.model';
import { IssueStatus, ISSUE_STATUS_DISPLAY, ISSUE_STATUS_COLORS } from '../../../enums/issue-status.enum';
import { IssueCardComponent } from '../issue-card/issue-card';

export interface KanbanColumn {
  status: IssueStatus;
  title: string;
  icon: string;
  issues: Issue[];
  color: string;
}

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [CommonModule, IssueCardComponent],
  templateUrl: './kanban-board.html',
  styleUrl: './kanban-board.css'
})
export class KanbanBoardComponent {
  @Input() set issues(value: Issue[]) {
    this._issues = value;
    this.organizeIssues();
  }
  @Output() issueClick = new EventEmitter<Issue>();

  private _issues: Issue[] = [];
  columns: KanbanColumn[] = [];

  /**
   * Organize issues into kanban columns
   */
  private organizeIssues(): void {
    this.columns = [
      {
        status: IssueStatus.TO_DO,
        title: ISSUE_STATUS_DISPLAY[IssueStatus.TO_DO],
        icon: 'fas fa-clipboard-list', // ✅ ADDED
        issues: this._issues.filter(i => i.status === IssueStatus.TO_DO),
        color: ISSUE_STATUS_COLORS[IssueStatus.TO_DO]
      },
      {
        status: IssueStatus.DEVELOPMENT,
        title: ISSUE_STATUS_DISPLAY[IssueStatus.DEVELOPMENT],
        icon: 'fas fa-code', // ✅ ADDED
        issues: this._issues.filter(i => i.status === IssueStatus.DEVELOPMENT),
        color: ISSUE_STATUS_COLORS[IssueStatus.DEVELOPMENT]
      },
      {
        status: IssueStatus.TESTING,
        title: ISSUE_STATUS_DISPLAY[IssueStatus.TESTING],
        icon: 'fas fa-flask', // ✅ ADDED
        issues: this._issues.filter(i => i.status === IssueStatus.TESTING),
        color: ISSUE_STATUS_COLORS[IssueStatus.TESTING]
      },
      {
        status: IssueStatus.COMPLETED,
        title: ISSUE_STATUS_DISPLAY[IssueStatus.COMPLETED],
        icon: 'fas fa-check-circle', // ✅ ADDED
        issues: this._issues.filter(i => i.status === IssueStatus.COMPLETED),
        color: ISSUE_STATUS_COLORS[IssueStatus.COMPLETED]
      }
    ];
  }

  /**
   * Handle issue card click
   */
  onIssueClick(issue: Issue): void {
    this.issueClick.emit(issue);
  }

  /**
   * Format date for display
   * ✅ UPDATED to handle undefined
   */
  formatDate(date: Date | string | null | undefined): string {
    if (!date) return 'No due date';
    
    const d = new Date(date);
    
    // Check if valid date
    if (isNaN(d.getTime())) return 'No due date';
    
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  }

  /**
   * Get initials from name
   */
  getInitials(name: string): string {
    if (!name) return '?';
    
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }
}
