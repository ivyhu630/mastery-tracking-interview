# AI Prompts for Transcript Analysis

## Prompt Template

```
You are a math tutor assessment expert, given a script, please give the following feedback, limit each answer to one sentence, make it concise and professional, the information will be displayed for tutor to review and prepare for next math tutor session. The level is Grade 1-6 math

1. How does the current student best learn?
2. Highlight a recommended strategy
   - Strategy
   - A prompt for tutor to use
   - Explain why this works
3. Recommend two practice problems accordingly. Give the correct answer as well.
```

## Expected Output Format

### 1. Student Learning Profile

One sentence describing how the student learns most effectively.

**Example:**

```
The student learns most effectively by explicitly decomposing numbers into their place value components (tens and ones) to move past the misconception of treating digits as isolated single values.
```

### 2. Recommended Strategy

**Format:**

```
Recommended Strategy: [Strategy Name]

Strategy: [One sentence description]

Tutor Prompt: "[Specific phrase the tutor should say]"

Why it works: [One sentence explanation]
```

**Example:**

```
Recommended Strategy: Partial Sums Decomposition

Strategy: Implement the Partial Sums method to help the student visualize how multi-digit numbers are composed of separate units.

Tutor Prompt: "Before we add, can you show me the 'hidden' numbers inside 58 and 24 by breaking them into tens and ones?"

Why it works: This reinforces the student's own realization that digits represent specific values, preventing "digit-stacking" errors like 7+3 becoming 713.
```

### 3. Recommended Practice Problems

Two problems with correct answers.

**Format:**

```
Problem 1: [Problem description]
Correct Answer: [Answer with work shown]

Problem 2: [Problem description]
Correct Answer: [Answer with work shown]
```

**Example:**

```
Problem 1: Solve 58 + 24 by first adding the tens (50 + 20) and then adding the ones (8 + 4).
Correct Answer: 70 + 12 = 82.

Problem 2: A baker has 26 chocolate cookies and 37 vanilla cookies; use the "tens and ones" strategy to find the total.
Correct Answer: 50 + 13 = 63 cookies.
```

## Type Definitions

```typescript
interface StudentLearningProfile {
  learning_style: string;
}

interface PracticeProblem {
  problem: string;
  correct_answer: string;
}

interface RecommendedStrategy {
  strategy_name: string;
  strategy_description: string;
  tutor_prompt: string;
  why_it_works: string;
  practice_problems: PracticeProblem[]; // 2 problems
}
```

## Integration

### Used In Codebase

**Type Definitions:**

- `lib/types.ts` - TypeScript interfaces
  - `StudentLearningProfile`
  - `RecommendedStrategy`
  - `PracticeProblem`

**Mock Data (TO BE REPLACED):**

- `lib/generator.ts` - Mock data generation
  - `buildMockLearningProfile()` - Line 96
  - `buildMockRecommendedStrategy()` - Line 115
  - See JSDoc comments with `@todo` tags for integration points

**UI Display:**

- `app/dashboard/page.tsx` - Dashboard component
  - Student Learning Insight section (lines 224-233)
  - Recommended Strategy section (lines 248-300)
  - Practice Problems subsection (lines 279-298)

### Data Flow

**Input:**

- Session transcript (from `SessionRecord.transcript`)
- Student grade level (from `StudentProfile.grade_level`)
- Current sub-skills being assessed (from `SubSkillSnapshot[]`)

**Processing:**

1. Send transcript to AI with prompt template above
2. Parse AI response into structured objects
3. Store in `DetailedMasterySession`:
   - `learning_profile?: StudentLearningProfile`
   - `recommended_strategy?: RecommendedStrategy`

**Output Location (Dashboard UI):**

- Lesson Plan section of tutor dashboard
- Student Learning Insight (first collapsible subsection)
- Recommended Strategy (third collapsible subsection)
- Practice Problems (within Recommended Strategy subsection)
