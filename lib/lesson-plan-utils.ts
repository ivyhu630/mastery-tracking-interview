import type { SubSkillSnapshot } from "@/lib/types";
import { UI_CONFIG } from "@/lib/constants";

/**
 * Result of deriving session focus from sub-skill statuses
 */
export interface SessionFocus {
  /** Skills with "developing" status that should be reinforced (max 2) */
  skillsToReinforce: SubSkillSnapshot[];
  /** Next new skill to introduce from "not_assessed" skills, or null if none available */
  newSkill: SubSkillSnapshot | null;
}

/**
 * Derives which skills to focus on in the next tutoring session
 *
 * This function implements the lesson planning logic by:
 * 1. Selecting up to 2 "developing" skills for reinforcement
 * 2. Selecting 1 new "not_assessed" skill to introduce (if available)
 *
 * Business Rules:
 * - Developing skills are prioritized for reinforcement before introducing new concepts
 * - Maximum of 2 developing skills are selected (based on UI_CONFIG.MAX_SKILLS_TO_REINFORCE)
 * - New skills are selected in ID order (assumes IDs follow curriculum sequence, e.g., "2.NBT.ADD.1", "2.NBT.ADD.2")
 * - If no developing skills exist, only a new skill will be shown
 * - If no not_assessed skills exist, only developing skills will be shown
 *
 * @param subSkills - All sub-skills with their current statuses from the mastery report
 * @returns SessionFocus object containing skills to reinforce and new skill to introduce
 *
 * @example
 * ```ts
 * const subSkills = [
 *   { id: "2.NBT.ADD.1", name: "Understand place value", status: "secure", evidence_count: 12 },
 *   { id: "2.NBT.ADD.2", name: "Compose numbers", status: "developing", evidence_count: 3 },
 *   { id: "2.NBT.ADD.3", name: "Add within 100", status: "developing", evidence_count: 2 },
 *   { id: "2.NBT.ADD.4", name: "Subtract within 100", status: "not_assessed", evidence_count: 0 },
 * ];
 *
 * const focus = deriveSessionFocus(subSkills);
 * // Result:
 * // {
 * //   skillsToReinforce: [2.NBT.ADD.2, 2.NBT.ADD.3],
 * //   newSkill: 2.NBT.ADD.4
 * // }
 * ```
 */
export function deriveSessionFocus(
  subSkills: SubSkillSnapshot[]
): SessionFocus {
  // Select developing skills for reinforcement
  const developingSkills = subSkills.filter(
    (skill) => skill.status === "developing"
  );

  // Take first N developing skills (configurable via UI_CONFIG)
  const skillsToReinforce = developingSkills.slice(0, UI_CONFIG.MAX_SKILLS_TO_REINFORCE);

  // Select new skill: lowest ID from not_assessed
  // Assumption: Skill IDs are ordered by learning sequence (e.g., "2.NBT.ADD.1", "2.NBT.ADD.2")
  const notAssessedSkills = subSkills.filter(
    (skill) => skill.status === "not_assessed"
  );

  const newSkill = notAssessedSkills.length > 0
    ? notAssessedSkills.sort((a, b) => a.id.localeCompare(b.id))[0]
    : null;

  return {
    skillsToReinforce,
    newSkill,
  };
}
