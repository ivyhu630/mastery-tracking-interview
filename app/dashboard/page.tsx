"use client";

import { useEffect, useState, use } from "react";
import "./dashboard.css";
import type {
  LatestMasteryReport,
  DetailedMasteryReport,
  SubSkillSnapshot,
} from "@/lib/types";

interface DashboardData {
  latest: LatestMasteryReport;
  detailed: DetailedMasteryReport;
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

  const tutorId = params.tutor_id;
  const studentId = params.student_id;

  useEffect(() => {
    if (!tutorId || !studentId) {
      setError("Missing tutor_id or student_id in URL parameters");
      setLoading(false);
      return;
    }

    async function fetchData() {
      try {
        const [latestRes, detailedRes] = await Promise.all([
          fetch(`/api/public-reports/latest?tutor_id=${tutorId}&student_id=${studentId}`),
          fetch(`/api/public-reports/latest/detailed?tutor_id=${tutorId}&student_id=${studentId}`),
        ]);

        if (!latestRes.ok || !detailedRes.ok) {
          throw new Error("Failed to fetch reports");
        }

        const latest = await latestRes.json();
        const detailed = await detailedRes.json();

        setData({ latest, detailed });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [tutorId, studentId]);

  if (loading) {
    return (
      <main className="dashboard-container">
        <div className="loading">Loading dashboard...</div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="dashboard-container">
        <div className="error-card">
          <h2>Error</h2>
          <p>{error || "No data available"}</p>
          <p className="hint">
            Try: /dashboard?tutor_id=2025-t27049&student_id=2025-s12123
          </p>
        </div>
      </main>
    );
  }

  const lastSession = data.detailed.sessions[0];
  const developingSkills = data.latest.sub_skills.filter(
    (s) => s.status === "developing"
  );
  const notAssessedSkills = data.latest.sub_skills.filter(
    (s) => s.status === "not_assessed"
  );

  // Select 2 developing skills
  const skillsToReinforce = developingSkills.slice(0, 2);

  // Select 1 new skill (lowest ID from not_assessed)
  const newSkill = notAssessedSkills.sort((a, b) =>
    a.id.localeCompare(b.id)
  )[0];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Get student name from detailed report (assuming we'll add it)
  // For now, extract from IDs
  const studentName = studentId?.split("-")[1] || "Student";
  const gradeLevel = data.latest.cluster.grade;

  return (
    <main className="dashboard-container">
      <header className="dashboard-header">
        <h1>Tutor Dashboard</h1>
        <p className="dashboard-subtitle">Quick prep for your next session</p>
      </header>

      {/* Student Info */}
      <section className="dashboard-card student-info">
        <h2>Student Information</h2>
        <div className="info-grid">
          <div className="info-item">
            <label>Name</label>
            <p>Mia Rivera</p>
          </div>
          <div className="info-item">
            <label>Grade</label>
            <p>Grade {gradeLevel}</p>
          </div>
          <div className="info-item">
            <label>Focus Area</label>
            <p>{data.latest.cluster.cluster}</p>
          </div>
        </div>
      </section>

      {/* Last Session Recap */}
      <section className="dashboard-card session-recap">
        <h2>Last Session Recap</h2>
        <p className="session-date">{formatDate(lastSession.session_date)}</p>

        {/* Problem Time Tracking */}
        {lastSession.problem_time_tracking && (
          <div className="problem-list">
            <h3>Problems Covered</h3>
            {lastSession.problem_time_tracking.map((problem) => (
              <div
                key={problem.problem_id}
                className={`problem-item ${problem.struggled ? "struggled" : ""}`}
              >
                <div className="problem-header">
                  <span className="problem-prompt">{problem.problem_prompt}</span>
                  <span className="problem-time">{formatTime(problem.time_seconds)}</span>
                </div>
                {problem.struggled && <span className="struggle-badge">⚠️ Struggled</span>}
              </div>
            ))}
          </div>
        )}

        {/* Struggle Insights */}
        {lastSession.struggle_insights && lastSession.struggle_insights.length > 0 && (
          <div className="insights-section">
            <h3>Key Observations</h3>
            {lastSession.struggle_insights.map((insight, idx) => (
              <div key={idx} className="insight-item">
                <span className="insight-timestamp">{insight.timestamp}</span>
                <p className="insight-text">{insight.insight}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Next Session Lesson Plan */}
      <section className="dashboard-card lesson-plan">
        <h2>Next Session Lesson Plan</h2>

        {skillsToReinforce.length > 0 && (
          <div className="plan-section">
            <h3>🔄 Skills to Reinforce ({skillsToReinforce.length})</h3>
            {skillsToReinforce.map((skill) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                curriculum={data.detailed.curriculum}
                type="developing"
              />
            ))}
          </div>
        )}

        {newSkill && (
          <div className="plan-section">
            <h3>✨ New Area to Introduce</h3>
            <SkillCard
              skill={newSkill}
              curriculum={data.detailed.curriculum}
              type="new"
            />
          </div>
        )}
      </section>
    </main>
  );
}

function SkillCard({
  skill,
  curriculum,
  type,
}: {
  skill: SubSkillSnapshot;
  curriculum: any;
  type: "developing" | "new";
}) {
  const subSkillDetails = curriculum.sub_skills.find(
    (s: any) => s.id === skill.id
  );

  return (
    <div className={`skill-card skill-card--${type}`}>
      <div className="skill-header">
        <h4>{skill.name}</h4>
        <span className={`status-badge status-${skill.status}`}>
          {skill.status.replace("_", " ")}
        </span>
      </div>
      {subSkillDetails && (
        <p className="skill-description">{subSkillDetails.description}</p>
      )}

      {/* Tutor Moves */}
      {type === "developing" && curriculum.tutor_moves && (
        <div className="tutor-moves">
          <div className="move-section">
            <strong>Questions to ask:</strong>
            <ul>
              {curriculum.tutor_moves.questions_to_ask.slice(0, 2).map((q: string, i: number) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>
          <div className="move-section">
            <strong>Scaffolds:</strong>
            <ul>
              {curriculum.tutor_moves.scaffolds.slice(0, 2).map((s: string, i: number) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {type === "new" && curriculum.tutor_moves && (
        <div className="tutor-moves">
          <div className="move-section">
            <strong>Common misconceptions:</strong>
            <ul>
              {curriculum.tutor_moves.common_misconceptions.map((m: string, i: number) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
