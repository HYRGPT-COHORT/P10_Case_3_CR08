/**
 * Issue Type Enum
 * Matches backend IssueType enum
 */
export enum IssueType {
  BUG = 'BUG',
  FEATURE = 'FEATURE',
  TASK = 'TASK',
  STORY = 'STORY',
  SUB_TASK = 'SUB_TASK'
}

/**
 * Display names for issue types
 */
export const ISSUE_TYPE_DISPLAY: Record<IssueType, string> = {
  [IssueType.BUG]: 'Bug',
  [IssueType.FEATURE]: 'Feature',
  [IssueType.TASK]: 'Task',
  [IssueType.STORY]: 'Story',
  [IssueType.SUB_TASK]: 'Sub-Task'
};

/**
 * Colors for issue types
 */
export const ISSUE_TYPE_COLORS: Record<IssueType, string> = {
  [IssueType.BUG]: '#ef4444',        // Red - for bugs
  [IssueType.FEATURE]: '#8b5cf6',    // Purple - for features
  [IssueType.TASK]: '#3b82f6',       // Blue - for tasks
  [IssueType.STORY]: '#10b981',      // Green - for stories
  [IssueType.SUB_TASK]: '#6b7280'    // Gray - for sub-tasks
};

/**
 * Icons for issue types (Font Awesome)
 */
export const ISSUE_TYPE_ICONS: Record<IssueType, string> = {
  [IssueType.BUG]: 'fas fa-bug',
  [IssueType.FEATURE]: 'fas fa-star',
  [IssueType.TASK]: 'fas fa-check-square',
  [IssueType.STORY]: 'fas fa-book',
  [IssueType.SUB_TASK]: 'fas fa-tasks'
};
