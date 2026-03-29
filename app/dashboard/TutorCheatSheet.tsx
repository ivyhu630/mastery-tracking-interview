import type { SubSkillSnapshot } from '@/lib/types';

/**
 * Props for TutorCheatSheet component
 */
interface TutorCheatSheetProps {
  /** The sub-skill to display */
  skill: SubSkillSnapshot;
  /** Display mode indicating whether skill should be reinforced or introduced */
  mode: 'reinforce' | 'introduce';
}

/**
 * TutorCheatSheet - Displays a compact card for a single sub-skill
 *
 * This component is used in the Session Focus section of the dashboard to show:
 * - Skills that need reinforcement (developing status)
 * - New skills to introduce (not_assessed status)
 *
 * The component displays:
 * - Skill name
 * - Current mastery status badge (developing/not_assessed/secure)
 *
 * @param props - Component props
 * @param props.skill - Sub-skill data including name, status, and evidence count
 * @param props.mode - Display mode ('reinforce' for developing skills, 'introduce' for new skills)
 *
 * @example
 * ```tsx
 * <TutorCheatSheet
 *   skill={{
 *     id: "2.NBT.ADD.3",
 *     name: "Add within 100 using place value strategies",
 *     status: "developing",
 *     evidence_count: 2
 *   }}
 *   mode="reinforce"
 * />
 * ```
 */
export function TutorCheatSheet({ skill, mode }: TutorCheatSheetProps) {
  return (
    <div className={`skill-card skill-card--${mode}`}>
      <div className='skill-header'>
        <h4>{skill.name}</h4>
        <span className={`status-badge status-${skill.status}`}>
          {skill.status.replace('_', ' ')}
        </span>
      </div>
    </div>
  );
}
