export const APP_CONSTANTS = {
  // Local storage keys
  STORAGE_KEYS: {
    TOKEN: 'its_auth_token',
    USER: 'its_user',
    THEME: 'its_theme',
    REMEMBER_ME: 'its_remember_me'
  },

  // Token configuration
  TOKEN: {
    HEADER_NAME: 'Authorization',
    PREFIX: 'Bearer ',
    REFRESH_BUFFER_MINUTES: 5
  },

  // Pagination defaults
  PAGINATION: {
    DEFAULT_PAGE: 0,
    DEFAULT_PAGE_SIZE: 10,
    PAGE_SIZE_OPTIONS: [5, 10, 20, 50]
  },

  // Date formats
  DATE_FORMATS: {
    DISPLAY: 'MMM dd, yyyy',
    DISPLAY_WITH_TIME: 'MMM dd, yyyy HH:mm',
    ISO: 'yyyy-MM-dd',
    API: 'yyyy-MM-ddTHH:mm:ss'
  },

  // Validation rules
  VALIDATION: {
    USERNAME_MIN_LENGTH: 3,
    USERNAME_MAX_LENGTH: 50,
    PASSWORD_MIN_LENGTH: 6,
    PASSWORD_MAX_LENGTH: 100,
    EMAIL_PATTERN: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    PROJECT_NAME_MIN_LENGTH: 3,
    PROJECT_NAME_MAX_LENGTH: 100,
    ISSUE_TITLE_MIN_LENGTH: 5,
    ISSUE_TITLE_MAX_LENGTH: 200
  },

  // UI Configuration
  UI: {
    TOAST_DURATION: 3000,
    DEBOUNCE_TIME: 300,
    LOADING_DELAY: 200
  },

  // HTTP Configuration
  HTTP: {
    TIMEOUT: 30000, // 30 seconds
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000
  }
} as const;
