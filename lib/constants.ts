/**
 * Application-wide constants for the tutor dashboard
 */

/**
 * Evidence threshold for skill mastery completion
 * @description Number of pieces of evidence required to consider a skill fully mastered
 * @todo Replace with actual threshold from curriculum/standards when available
 */
export const EVIDENCE_THRESHOLD = 10;

/**
 * API endpoints for mastery reports
 */
export const API_ENDPOINTS = {
  LATEST_REPORT: '/api/public-reports/latest',
  DETAILED_REPORT: '/api/public-reports/latest/detailed',
  GENERATE_REPORT: '/api/internal-api/mastery-reports/generate',
} as const;

/**
 * Color palette for the dashboard UI
 * These values should match the CSS custom properties in dashboard.css
 */
export const COLORS = {
  // Primary colors
  PRIMARY_PURPLE: '#6B5CE7',

  // Progress colors
  PROGRESS_GREEN_START: '#22c55e',
  PROGRESS_GREEN_END: '#4ade80',
  PROGRESS_TRACK_GRAY: '#e5e7eb',

  // Text colors
  TEXT_PRIMARY: '#1a1a2e',
  TEXT_MUTED: '#6b7280',
  TEXT_SECONDARY: '#374151',

  // Background colors
  BG_LIGHT: '#f9fafb',
  BG_WHITE: '#ffffff',

  // Border colors
  BORDER_LIGHT: '#e5e7eb',

  // Status badge colors
  STATUS_DEVELOPING_BG: '#fef3c7',
  STATUS_DEVELOPING_TEXT: '#92400e',
  STATUS_NOT_ASSESSED_BG: '#dbeafe',
  STATUS_NOT_ASSESSED_TEXT: '#1e40af',
  STATUS_SECURE_BG: '#d1fae5',
  STATUS_SECURE_TEXT: '#065f46',

  // Strategy prompt colors
  STRATEGY_PROMPT_BG: '#f0fdf4',
  STRATEGY_PROMPT_TEXT: '#166534',
  STRATEGY_PROMPT_BORDER: '#22c55e',

  // Error colors
  ERROR_BG: '#fef2f2',
  ERROR_BORDER: '#fca5a5',
  ERROR_TEXT: '#dc2626',
} as const;

/**
 * Default UI state configurations
 */
export const UI_CONFIG = {
  /** Default expanded state for collapsible sections */
  DEFAULT_EXPANDED: true,

  /** Sidebar width in pixels when expanded */
  SIDEBAR_WIDTH: 320,

  /** Sidebar width in pixels when collapsed */
  SIDEBAR_COLLAPSED_WIDTH: 60,

  /** Maximum number of developing skills to show in session focus */
  MAX_SKILLS_TO_REINFORCE: 2,
} as const;
