import { curriculumReference, seededStudent, seededTutor } from '@/lib/seed';
import type {
  DetailedMasteryReport,
  EvidenceBySubSkill,
  EvidenceQuote,
  LatestMasteryReport,
  SessionRecord,
  SubSkillSnapshot,
  StudentLearningProfile,
  RecommendedStrategy,
} from '@/lib/types';

function makeEvidence(
  id: string,
  selected_text: string,
  note: string,
): EvidenceQuote {
  return { id, selected_text, note };
}

function buildEvidenceBySubSkill(): EvidenceBySubSkill[] {
  return [
    {
      sub_skill_id: '2.NBT.ADD.3',
      sub_skill_name: 'Add within 100 using place value strategies',
      status: 'developing',
      evidence: [
        makeEvidence(
          'place-value-1',
          '713.',
          'Starter output notices a likely place value misconception.',
        ),
        makeEvidence(
          'place-value-3',
          '50 and 9, so 59.',
          'Later work suggests the student can use a place value strategy.',
        ),
      ],
    },
    {
      sub_skill_id: '2.NBT.ADD.7',
      sub_skill_name: 'Explain strategies using place value language',
      status: 'developing',
      evidence: [
        makeEvidence(
          'language-1',
          'Because each digit means tens or ones, not just the number by itself.',
          'The student articulates the strategy, but the tutor still asks for support.',
        ),
      ],
    },
  ];
}

function buildSubSkillSnapshots(
  evidenceBySubSkill: EvidenceBySubSkill[],
): SubSkillSnapshot[] {
  return curriculumReference.sub_skills.map(subSkill => {
    const match = evidenceBySubSkill.find(
      entry => entry.sub_skill_id === subSkill.id,
    );

    return {
      id: subSkill.id,
      name: subSkill.name,
      status: match?.status ?? 'not_assessed',
      evidence_count: match?.evidence.length ?? 0,
    };
  });
}

/**
 * Builds mock student learning profile
 * @returns Mock StudentLearningProfile object
 * @todo Replace with AI analysis using prompt from AI_PROMPTS.md
 * @see {@link file://./AI_PROMPTS.md} for AI prompt template
 *
 * This mock data demonstrates the expected format from AI transcript analysis.
 * The AI should analyze the session transcript and generate a one-sentence description
 * of how the student learns most effectively.
 */
function buildMockLearningProfile(): StudentLearningProfile {
  return {
    learning_style:
      'The student learns most effectively by explicitly decomposing numbers into their place value components (tens and ones) to move past the misconception of treating digits as isolated single values.',
  };
}

/**
 * Builds mock recommended tutoring strategy
 * @returns Mock RecommendedStrategy object with practice problems
 * @todo Replace with AI analysis using prompt from AI_PROMPTS.md
 * @see {@link file://./AI_PROMPTS.md} for AI prompt template and expected output format
 *
 * This mock data demonstrates the expected format from AI transcript analysis.
 * The AI should generate:
 * - A strategy name and description
 * - A specific prompt the tutor can use verbatim
 * - An explanation of why the strategy works
 * - 2 practice problems with correct answers
 */
function buildMockRecommendedStrategy(): RecommendedStrategy {
  return {
    strategy_name: 'Partial Sums Decomposition',
    strategy_description:
      'Implement the Partial Sums method to help the student visualize how multi-digit numbers are composed of separate units.',
    tutor_prompt:
      "Before we add, can you show me the 'hidden' numbers inside 58 and 24 by breaking them into tens and ones?",
    why_it_works:
      'This reinforces the student\'s own realization that digits represent specific values, preventing "digit-stacking" errors like 7+3 becoming 713.',
    practice_problems: [
      {
        problem:
          'Solve 58 + 24 by first adding the tens (50 + 20) and then adding the ones (8 + 4).',
        correct_answer: '70 + 12 = 82.',
      },
      {
        problem:
          'A baker has 26 chocolate cookies and 37 vanilla cookies; use the "tens and ones" strategy to find the total.',
        correct_answer: '50 + 13 = 63 cookies.',
      },
    ],
  };
}

export function generateMasteryReport(session: SessionRecord): {
  summary: LatestMasteryReport;
  detailed: DetailedMasteryReport;
} {
  const createdAt = new Date().toISOString();
  const reportId = `report-${Date.now()}`;
  const evidenceBySubSkill = buildEvidenceBySubSkill();
  const subSkills = buildSubSkillSnapshots(evidenceBySubSkill);

  const summary: LatestMasteryReport = {
    report_id: reportId,
    tutor_id: session.tutor_id,
    student_id: session.student_id,
    session_count: 1,
    overall_summary:
      'Starter output is intentionally thin. It tags a couple of likely sub-skills and leaves most of the product and mastery decisions open.',
    created_at: createdAt,
    cluster: curriculumReference.cluster,
    sub_skills: subSkills,
    student_profile: seededStudent,
    tutor_profile: seededTutor,
  };

  const detailed: DetailedMasteryReport = {
    report_id: reportId,
    tutor_id: session.tutor_id,
    student_id: session.student_id,
    session_count: 1,
    overall_summary: summary.overall_summary,
    created_at: createdAt,
    cluster: curriculumReference.cluster,
    curriculum: curriculumReference,
    sessions: [
      {
        session_id: session.session_id,
        session_date: session.session_date,
        transcript: session.transcript,
        evidence_by_sub_skill: evidenceBySubSkill,
        learning_profile: buildMockLearningProfile(),
        recommended_strategy: buildMockRecommendedStrategy(),
      },
    ],
    student_profile: seededStudent,
    tutor_profile: seededTutor,
  };

  return { summary, detailed };
}
