import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { api } from '../../auth/services/auth.api.js';
import '../style/interview.scss';

const Interview = () => {
    const { interviewId } = useParams();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchInterviewReport = async () => {
            try {
                // Adjust this endpoint according to your backend API route for fetching a specific report
                const response = await api.get(`/api/interview/${interviewId}`);
                setReport(response.data.interviewReport);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching interview report:", err);
                setError("Failed to load the interview report.");
                setLoading(false);
            }
        };

        if (interviewId) {
            fetchInterviewReport();
        }
    }, [interviewId]);

    if (loading) {
        return (
            <div className="interview-page loading">
                <div className="loader"></div>
                <p>Generating your personalized interview report...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="interview-page loading">
                <p className="text-red">{error}</p>
            </div>
        );
    }

    if (!report) return null;

    const {
        title,
        matchScore,
        skillGaps = [],
        preparationPlan = [],
        technicalQuestions = [],
        behavioralQuestions = []
    } = report;

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green';
        if (score >= 60) return 'text-yellow';
        return 'text-red';
    };

    return (
        <main className="interview-page">
            <div className="report-container">
                <header className="report-header">
                    <div>
                        <h1>Interview Prep Report</h1>
                        <p className="job-title">Role: <span>{title || 'Software Engineer'}</span></p>
                    </div>
                    <div className="score-badge">
                        <span className="score-label">Match Score</span>
                        <span className={`score-value ${getScoreColor(matchScore)}`}>{matchScore}%</span>
                    </div>
                </header>

                {skillGaps.length > 0 && (
                    <section className="report-section">
                        <h2>Skill Gaps Identified</h2>
                        <div className="gaps-grid">
                            {skillGaps.map((gap, index) => (
                                <div key={index} className={`gap-card severity-${gap.severity}`}>
                                    <span className="gap-skill">{gap.skill}</span>
                                    <span className="gap-severity">{gap.severity} severity</span>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {preparationPlan.length > 0 && (
                    <section className="report-section">
                        <h2>Preparation Plan</h2>
                        <div className="plan-timeline">
                            {preparationPlan.map((plan, index) => (
                                <div key={index} className="plan-day">
                                    <div className="day-marker">Day {plan.day}</div>
                                    <div className="day-content">
                                        <h3>{plan.focus}</h3>
                                        <ul>
                                            {plan.tasks.map((task, tIndex) => (
                                                <li key={tIndex}>{task}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {technicalQuestions.length > 0 && (
                    <section className="report-section">
                        <h2>Technical Questions</h2>
                        <div className="questions-list">
                            {technicalQuestions.map((q, index) => (
                                <div key={index} className="question-card">
                                    <h3 className="question-text">Q{index + 1}: {q.question}</h3>
                                    <div className="question-details">
                                        <div className="intention">
                                            <strong>Interviewer's Intention:</strong>
                                            <p>{q.intention}</p>
                                        </div>
                                        <div className="answer">
                                            <strong>Suggested Answer:</strong>
                                            <p>{q.answer}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {behavioralQuestions.length > 0 && (
                    <section className="report-section">
                        <h2>Behavioral Questions</h2>
                        <div className="questions-list">
                            {behavioralQuestions.map((q, index) => (
                                <div key={index} className="question-card">
                                    <h3 className="question-text">Q{index + 1}: {q.question}</h3>
                                    <div className="question-details">
                                        <div className="intention">
                                            <strong>Interviewer's Intention:</strong>
                                            <p>{q.intention}</p>
                                        </div>
                                        <div className="answer">
                                            <strong>Suggested Answer (STAR method):</strong>
                                            <p>{q.answer}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
};

export default Interview;