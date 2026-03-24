export enum IssueStatus {
  TO_DO = 'TO_DO',
  DEVELOPMENT = 'DEVELOPMENT',
  TESTING = 'TESTING',
  COMPLETED = 'COMPLETED'
}

export const ISSUE_STATUS_DISPLAY: Record<IssueStatus, string> = {
  [IssueStatus.TO_DO]: 'To Do',
  [IssueStatus.DEVELOPMENT]: 'Development',
  [IssueStatus.TESTING]: 'Testing',
  [IssueStatus.COMPLETED]: 'Completed'
};

export const ISSUE_STATUS_COLORS: Record<IssueStatus, string> = {
  [IssueStatus.TO_DO]: '#ef4444',        // Red
  [IssueStatus.DEVELOPMENT]: '#f59e0b', // Yellow
  [IssueStatus.TESTING]: '#3b82f6',     // Blue
  [IssueStatus.COMPLETED]: '#10b981'    // Green
};
