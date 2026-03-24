export enum IssuePriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export const ISSUE_PRIORITY_DISPLAY: Record<IssuePriority, string> = {
  [IssuePriority.LOW]: 'Low',
  [IssuePriority.MEDIUM]: 'Medium',
  [IssuePriority.HIGH]: 'High'
};

export const ISSUE_PRIORITY_COLORS: Record<IssuePriority, string> = {
  [IssuePriority.LOW]: '#10b981',   // Green
  [IssuePriority.MEDIUM]: '#f59e0b', // Yellow
  [IssuePriority.HIGH]: '#ef4444'    // Red
};
