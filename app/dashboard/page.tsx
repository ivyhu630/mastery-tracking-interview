'use client';

import { useEffect, useState, use } from 'react';
import { RefreshCcw, Sparkles } from 'lucide-react';
import './dashboard.css';
import { deriveSessionFocus } from '@/lib/lesson-plan-utils';
import { formatDate } from '@/lib/utils';
import { EVIDENCE_THRESHOLD, API_ENDPOINTS } from '@/lib/constants';
import { TutorCheatSheet } from './TutorCheatSheet';
import type {
  LatestMasteryReport,
  DetailedMasteryReport,
  SubSkillSnapshot,
} from '@/lib/types';

interface DashboardData {
  latest: LatestMasteryReport;
  detailed: DetailedMasteryReport;
}

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}

function CollapsibleSection({
  title,
  children,
  defaultExpanded = true,
}: CollapsibleSectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <section className='dashboard-card'>
      <h2 onClick={() => setIsExpanded(!isExpanded)}>
        <span>{title}</span>
        <button className={`collapse-toggle ${isExpanded ? '' : 'collapsed'}`}>
          ▼
        </button>
      </h2>
      <div className={`collapsible-content ${isExpanded ? '' : 'collapsed'}`}>
        <div>{children}</div>
      </div>
    </section>
  );
}

export default function TutorDashboard({
  searchParams,
}: {
  searchParams: Promise<{ tutor_id?: string; student_id?: string }>;
}) {
  const params = use(searchParams);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const tutorId = params.tutor_id;
  const studentId = params.student_id;

  useEffect(() => {
    document.title = 'Tutor Dashboard';
  }, []);

  useEffect(() => {
    if (!tutorId || !studentId) {
      setError('Missing tutor_id or student_id in URL parameters');
      setLoading(false);
      return;
    }

    async function fetchData() {
      try {
        const [latestRes, detailedRes] = await Promise.all([
          fetch(
            `${API_ENDPOINTS.LATEST_REPORT}?tutor_id=${tutorId}&student_id=${studentId}`,
          ),
          fetch(
            `${API_ENDPOINTS.DETAILED_REPORT}?tutor_id=${tutorId}&student_id=${studentId}`,
          ),
        ]);

        if (!latestRes.ok || !detailedRes.ok) {
          throw new Error('Failed to fetch reports');
        }

        const latest = await latestRes.json();
        const detailed = await detailedRes.json();

        setData({ latest, detailed });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [tutorId, studentId]);

  if (loading) {
    return (
      <main className='dashboard-container'>
        <div className='loading'>Loading dashboard...</div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className='dashboard-container'>
        <div className='error-card'>
          <h2>Error</h2>
          <p>{error || 'No data available'}</p>
          <p className='hint'>
            Try: /dashboard?tutor_id=2025-t27049&student_id=2025-s12123
          </p>
        </div>
      </main>
    );
  }

  const lastSession = data.detailed.sessions[0];

  // Derive session focus using helper function
  const { skillsToReinforce, newSkill } = deriveSessionFocus(
    data.latest.sub_skills,
  );

  return (
    <main className='dashboard-container'>
      <header className='dashboard-header'>
        <h1>Tutor Dashboard</h1>
      </header>

      <div className='dashboard-layout'>
        {/* Sidebar */}
        <aside
          className={`dashboard-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}
        >
          <button
            className='sidebar-toggle'
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={
              sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
            }
          >
            {sidebarCollapsed ? '▶' : '◀'}
          </button>

          <div className='sidebar-content'>
            {/* Student Info */}
            <section className='dashboard-card student-info'>
              <h2>Student Information</h2>
              <div className='info-grid'>
                <div className='info-item'>
                  <label>Name</label>
                  <p>{data.latest.student_profile.student_name}</p>
                </div>
                <div className='info-item'>
                  <label>Grade</label>
                  <p>{data.latest.student_profile.grade_level}</p>
                </div>
                <div className='info-item'>
                  <label>Focus Area</label>
                  <p>{data.latest.cluster.cluster}</p>
                </div>
              </div>
            </section>

            {/* Current Curriculum */}
            <section className='curriculum-section'>
              <h2>Current Curriculum</h2>
              <div className='curriculum-list'>
                {data.latest.sub_skills.map((skill: SubSkillSnapshot) => {
                  // Calculate progress percentage based on evidence threshold
                  const progress = Math.min(
                    (skill.evidence_count / EVIDENCE_THRESHOLD) * 100,
                    100,
                  );

                  return (
                    <div key={skill.id} className='curriculum-item'>
                      <div className='curriculum-item-content'>
                        <span className='curriculum-item-name'>
                          {skill.name}
                        </span>
                        <span
                          className={`curriculum-status-badge status-${skill.status}`}
                        >
                          {skill.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div
                        className='curriculum-progress-bar'
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </aside>

        {/* Main Content */}
        <div className='dashboard-main'>
          {/* Lesson Plan */}
          <section className='dashboard-card'>
            <h2>Lesson Plan</h2>

            {/* Student Learning Insight */}
            {lastSession.learning_profile && (
              <CollapsibleSection
                title='Student Learning Insight'
                defaultExpanded={true}
              >
                <div className='insight-item'>
                  <p className='insight-text'>
                    {lastSession.learning_profile.learning_style}
                  </p>
                </div>
              </CollapsibleSection>
            )}

            {/* Lastest Session Observations */}
            {data.detailed.curriculum.tutor_moves && (
              <CollapsibleSection
                title={`Latest Session Observations (${formatDate(lastSession.session_date)})`}
                defaultExpanded={true}
              >
                <div className='tutor-moves'>
                  <ul>
                    {data.detailed.curriculum.tutor_moves.common_misconceptions.map(
                      (misconception: string, index: number) => (
                        <li key={index}>{misconception}</li>
                      ),
                    )}
                  </ul>
                </div>
              </CollapsibleSection>
            )}

            {/* Recommended Strategy */}
            {lastSession.recommended_strategy && (
              <CollapsibleSection
                title={`Recommended Strategy: ${lastSession.recommended_strategy.strategy_name}`}
                defaultExpanded={true}
              >
                <div className='strategy-content'>
                  <div className='strategy-item'>
                    <strong>Strategy</strong>
                    <p>
                      {lastSession.recommended_strategy.strategy_description}
                    </p>
                  </div>
                  <div className='strategy-item strategy-prompt'>
                    <strong>Try Saying</strong>
                    <p className='tutor-prompt'>
                      "{lastSession.recommended_strategy.tutor_prompt}"
                    </p>
                  </div>
                  <div className='strategy-item'>
                    <strong>Why It Works</strong>
                    <p>{lastSession.recommended_strategy.why_it_works}</p>
                  </div>
                </div>

                {/* Practice Problems */}
                {lastSession.recommended_strategy.practice_problems &&
                  lastSession.recommended_strategy.practice_problems.length >
                    0 && (
                    <div className='practice-problems'>
                      <h4>Practice Problems</h4>
                      {lastSession.recommended_strategy.practice_problems.map(
                        (problem, idx) => (
                          <div key={idx} className='practice-problem-item'>
                            <div className='problem-label'>
                              Problem {idx + 1}
                            </div>
                            <p className='problem-text'>{problem.problem}</p>
                            <div className='problem-answer'>
                              <strong>Answer:</strong> {problem.correct_answer}
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  )}
              </CollapsibleSection>
            )}

            {/* Session Focus Skills */}
            <CollapsibleSection title='Session Focus' defaultExpanded={true}>
              {skillsToReinforce.length > 0 && (
                <div className='focus-skills'>
                  <div className='focus-label'>
                    <RefreshCcw
                      size={16}
                      style={{ display: 'inline', marginRight: '0.5rem' }}
                    />
                    Skills to Reinforce
                  </div>
                  {skillsToReinforce.map(skill => (
                    <TutorCheatSheet
                      key={skill.id}
                      skill={skill}
                      mode='reinforce'
                    />
                  ))}
                </div>
              )}

              {newSkill && (
                <div className='focus-skills'>
                  <div className='focus-label'>
                    <Sparkles
                      size={16}
                      style={{ display: 'inline', marginRight: '0.5rem' }}
                    />
                    New Area to Introduce
                  </div>
                  <TutorCheatSheet skill={newSkill} mode='introduce' />
                </div>
              )}
            </CollapsibleSection>
          </section>
        </div>
      </div>
    </main>
  );
}
