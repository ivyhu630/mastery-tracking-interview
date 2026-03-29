# Tutor Dashboard - Documentation

## Overview

MVP dashboard for math tutors to quickly understand student mastery profile and prepare for the next session in under 5 minutes.

## Current Features

### Layout

- **Left Sidebar**
  - Student Information card (purple gradient)
  - Current Curriculum with all sub-skills and progress tracking
- **Main Content Area**
  - Lesson Plan card with **nested collapsible subsections**

### Student Information (Sidebar)

- Name (from `student_profile.student_name`)
- Grade (from `student_profile.grade_level`)
- Focus Area (from `cluster.cluster`)
- Sticky positioning for easy reference during scrolling

### Current Curriculum (Sidebar)

- Lists all sub-skills with status badges (developing, secure, not_assessed)
- Progress bar at bottom of each skill showing evidence collection progress (green gradient)
- Empty gray bar background for skills without evidence
- Visual indication of mastery progress

### Lesson Plan (Main Content)

The Lesson Plan is a single card containing **four nested collapsible subsections**. Each subsection can be independently expanded/collapsed:

#### 1. Student Learning Insight

- AI-generated analysis of how the student learns best
- One-sentence summary based on transcript analysis
- Data source: `learning_profile.learning_style`

#### 2. Latest Session Observations

- Common misconceptions observed in the latest session
- Includes session date in title (e.g., "Latest Session Observations (Apr 24, 2025)")
- Bulleted list of observations
- Data source: `curriculum.tutor_moves.common_misconceptions`

#### 3. Recommended Strategy

- AI-generated tutoring strategy with:
  - Strategy name and description
  - **"Try Saying"** prompt (copy-pasteable for tutor, highlighted with green accent)
  - Explanation of why the strategy works
  - **Practice Problems** section with 2 problems and correct answers
- Data source: `recommended_strategy` object

#### 4. Session Focus

Shows specific skills for the upcoming session:

- **Skills to Reinforce** (RefreshCcw icon)
  - Displays first 2 skills with "developing" status
  - Each skill shown as a compact card with name and status badge
- **New Area to Introduce** (Sparkles icon)
  - Displays 1 new skill from "not_assessed" skills (selected by lowest ID)
  - Compact card with name and status badge

## Code Architecture

### Components

- **`app/dashboard/page.tsx`** - Main dashboard component
  - Fetches data from API endpoints
  - Manages sidebar collapse state
  - Renders nested collapsible sections
- **`app/dashboard/TutorCheatSheet.tsx`** - Reusable skill card component
  - Used in Session Focus section
  - Displays skill name and status badge
- **`app/dashboard/dashboard.css`** - Styles with CSS custom properties

### Utilities & Constants

- **`lib/utils.ts`** - Utility functions
  - `formatDate()` - Formats ISO dates to readable strings
- **`lib/constants.ts`** - Centralized constants
  - `EVIDENCE_THRESHOLD` - Evidence count threshold (currently 10)
  - `API_ENDPOINTS` - API route paths
  - `COLORS` - Color palette
  - `UI_CONFIG` - UI configuration (sidebar width, max skills to reinforce)
- **`lib/lesson-plan-utils.ts`** - Lesson planning logic
  - `deriveSessionFocus()` - Determines which skills to focus on
  - Business logic separated from UI components

### Data Flow

1. Dashboard fetches from two API endpoints:
   - `/api/public-reports/latest` - Summary report with sub-skill snapshots
   - `/api/public-reports/latest/detailed` - Detailed report with session data
2. `deriveSessionFocus()` analyzes sub-skills and selects:
   - 2 developing skills for reinforcement
   - 1 new not_assessed skill to introduce
3. Components render data with collapsible sections

## Assumptions

### Data & Thresholds

1. **Evidence Threshold**: `EVIDENCE_THRESHOLD = 10` (defined in `lib/constants.ts`)
   - 10 pieces of evidence = skill mastery complete
   - Used to calculate progress percentage
   - TODO: Replace with actual threshold from curriculum/standards

2. **Skill Selection Logic** (in `lib/lesson-plan-utils.ts`)
   - **Developing skills**: Select first 2 skills with status "developing"
   - **New skill**: Select 1 skill with status "not_assessed", sorted by lowest ID (alphabetically)
   - Assumes skill IDs are ordered by learning sequence (e.g., "2.NBT.ADD.1", "2.NBT.ADD.2")
   - Maximum skills to reinforce: Configurable via `UI_CONFIG.MAX_SKILLS_TO_REINFORCE`

3. **Student/Tutor Data**
   - Currently uses seeded data from `lib/seed.ts`
   - Student and tutor profiles included in API response for dynamic display
   - No hardcoded names/grades in dashboard component

### UI/UX Assumptions

1. All subsections default to expanded state (`defaultExpanded: true`)
2. Sidebar is sticky and scrolls independently
3. Collapsible sections use CSS Grid for smooth animations (not maxHeight hack)
4. Purple (#6B5CE7) for primary branding
5. Green gradient for progress bars
6. Icons from Lucide React library (RefreshCcw, Sparkles)

## Sub-Skill ID Format

Format: `{grade}.{domain}.{topic}.{sequence}`

Example: `2.NBT.ADD.3`

- **2** = Grade 2
- **NBT** = Number & Operations in Base Ten
- **ADD** = Addition
- **3** = Sub-skill priority/sequence

## Technical Notes

### API Endpoints Used

- `GET /api/public-reports/latest?tutor_id={id}&student_id={id}`
- `GET /api/public-reports/latest/detailed?tutor_id={id}&student_id={id}`

### Key Dependencies

- Next.js 15.4.8
- React 19.1.0
- lucide-react ^1.7.0 (for icons)

### Icons Used

- `RefreshCcw` - Skills to Reinforce
- `Sparkles` - New Area to Introduce

### Browser Tab

- Page title: "Tutor Dashboard"

## Color Palette (CSS Custom Properties)

All colors defined in `:root` of `dashboard.css`:

- Primary Purple: `--color-primary-purple` (#6B5CE7)
- Green Progress: `--color-progress-green-start` (#22c55e) → `--color-progress-green-end` (#4ade80)
- Progress Track: `--color-progress-track` (#e5e7eb)
- Text Primary: `--color-text-primary` (#1a1a2e)
- Text Secondary: `--color-text-secondary` (#374151)
- Text Muted: `--color-text-muted` (#6b7280)
- Background Light: `--color-bg-light` (#f9fafb)
- Border Light: `--color-border-light` (#e5e7eb)

### Status Badge Colors

- Developing: `--color-status-developing-bg` (#fef3c7) / `--color-status-developing-text` (#92400e)
- Not Assessed: `--color-status-not-assessed-bg` (#dbeafe) / `--color-status-not-assessed-text` (#1e40af)
- Secure: `--color-status-secure-bg` (#d1fae5) / `--color-status-secure-text` (#065f46)
