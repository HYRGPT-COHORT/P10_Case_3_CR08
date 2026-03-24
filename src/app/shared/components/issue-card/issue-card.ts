import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Issue } from '../../../models/issue.model';
import { IssuePriority, ISSUE_PRIORITY_COLORS, ISSUE_PRIORITY_DISPLAY } from '../../../enums/issue-priority.enum';
import { AvatarComponent } from '../avatar/avatar';

@Component({
  selector: 'app-issue-card',
  standalone: true,
  imports: [CommonModule, AvatarComponent],
  templateUrl: './issue-card.html',
  styleUrl: './issue-card.css'
})
export class IssueCardComponent {
  @Input() issue!: Issue;
  @Output() cardClick = new EventEmitter<Issue>();

  /**
   * Get priority color
   */
  getPriorityColor(priority: IssuePriority): string {
    return ISSUE_PRIORITY_COLORS[priority];
  }

  /**
   * Get priority display text
   */
  getPriorityDisplay(priority: IssuePriority): string {
    return ISSUE_PRIORITY_DISPLAY[priority];
  }
  ngOnInit(): void {
  console.log('🔍 Issue Card - Full Issue Object:', this.issue);
  console.log('🔍 Issue Card - Assignee Object:', this.issue.assignee);
  console.log('🔍 Issue Card - Assignee Username:', this.issue.assignee?.username);
}

  /**
   
 * Format date for display (works for any date field)
 */
formatDate(date: Date | undefined): string {
  if (!date) return 'No date';
  const d = new Date(date);
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}
 

  /**
   * Handle card click
   */
  onCardClick(): void {
    this.cardClick.emit(this.issue);
  }

  /**
   * Check if due date is overdue
   */
  isOverdue(): boolean {
    if (!this.issue.dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(this.issue.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  }
}
