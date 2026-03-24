export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me'
  },

  // User endpoints
  USERS: {
    BASE: '/users',
    BY_ID: (id: number) => `/users/${id}`,
    PROFILE: '/users/profile'
  },

  // Project endpoints
  PROJECTS: {
    BASE: '/projects',
    BY_ID: (id: number) => `/projects/${id}`,
    MY_PROJECTS: '/projects/my-projects',
    STATS: (id: number) => `/projects/${id}/stats`
  },

  // Issue endpoints
  ISSUES: {
    BASE: '/issues',
    BY_ID: (id: number) => `/issues/${id}`,
    BY_PROJECT: (projectId: number) => `/issues/project/${projectId}`,
    MY_ISSUES: '/issues/my-issues',
    ASSIGNED_TO_ME: '/issues/assigned-to-me',
    UPDATE_STATUS: (id: number) => `/issues/${id}/status`
  }
} as const;
