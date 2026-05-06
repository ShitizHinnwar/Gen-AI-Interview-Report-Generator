import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../../auth/services/auth.api.js';
import { logout } from '../../auth/services/auth.api.js';
import "../style/home.scss"
import { useAuth } from '../../auth/hooks/useAuth.js';

const Home = () => {
    const [fileName, setFileName] = useState('');
    const [file, setFile] = useState(null);
    const [jobDescription, setJobDescription] = useState('');
    const [selfDescription, setSelfDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [recentReports, setRecentReports] = useState([]);
    
    const navigate = useNavigate();
    const { setAuthUser } = useAuth();
    const recentReportsRef = useRef(null);

    useEffect(() => {
        const fetchRecentReports = async () => {
            try {
                const response = await api.get('/api/interview');
                setRecentReports(response.data.interviewReports);
            } catch (error) {
                console.error("Error fetching recent reports:", error);
            }
        };

        fetchRecentReports();
    }, []);

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setFile(e.target.files[0]);
            setFileName(e.target.files[0].name);
        } else {
            setFile(null);
            setFileName('');
        }
    };

    const handleGenerateReport = async () => {
        if (!file || !jobDescription) {
            alert("Please provide both a job description and a resume.");
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append('resume', file);
        formData.append('jobDescription', jobDescription);
        formData.append('selfDescription', selfDescription);

        try {
            const response = await api.post('/api/interview', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            
            const newReportId = response.data.interviewReport._id;
            navigate(`/interview/${newReportId}`);
        } catch (error) {
            console.error("Error generating report:", error);
            alert("Failed to generate report. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const scrollToRecentReports = () => {
        recentReportsRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleLogout = async () => {
        try {
            await logout();
            setAuthUser(null);
            navigate('/login');
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green';
        if (score >= 60) return 'text-yellow';
        return 'text-red';
    };

    return (
        <main className='home'>
            {/* Top Navigation */}
            <nav className="top-nav">
                <div className="nav-buttons">
                    <button className="nav-btn" onClick={scrollToRecentReports}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                        Recent Reports
                    </button>
                    <button className="nav-btn logout-btn" onClick={handleLogout}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                        Logout
                    </button>
                </div>
            </nav>

            <div className="home-container">
                <header className="home-header">
                    <h1>Prep with <span className="highlight">AI</span></h1>
                    <p>Upload your resume, enter the job description, and get a personalized interview report.</p>
                </header>

                <div className="interview-card">
                    <div className="interview-input-group">
                        <div className='left'>
                            <div className="input-group">
                                <label htmlFor='jobDescription'>Job Description</label>
                                <textarea 
                                    name="jobDescription" 
                                    id='jobDescription' 
                                    placeholder="Paste the job description here..."
                                    value={jobDescription}
                                    onChange={(e) => setJobDescription(e.target.value)}
                                ></textarea>
                            </div>
                        </div>

                        <div className="divider"></div>

                        <div className='right'>
                            <div className="input-group">
                                <label>Your Resume</label>
                                <label className='file-label' htmlFor="resume">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                                    {fileName ? fileName : 'Upload Resume (.pdf)'}
                                </label>
                                <input hidden type='file' name="resume" id="resume" accept=".pdf" onChange={handleFileChange} />
                            </div>

                            <div className="input-group">
                                <label htmlFor='selfDescription'>About Yourself</label>
                                <textarea 
                                    name="selfDescription" 
                                    id="selfDescription" 
                                    placeholder='E.g., I am a recent grad passionate about React...'
                                    value={selfDescription}
                                    onChange={(e) => setSelfDescription(e.target.value)}
                                ></textarea>
                            </div>

                            <button className='generate-btn' onClick={handleGenerateReport} disabled={loading}>
                                {loading ? 'Generating...' : 'Generate Report'}
                                {!loading && <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Recent Reports Section */}
                <div ref={recentReportsRef} className="recent-reports-section">
                    <h2>Recent Reports</h2>
                    
                    {recentReports.length === 0 ? (
                        <div className="no-reports">
                            <p>No recent reports found. Generate one above!</p>
                        </div>
                    ) : (
                        <div className="reports-grid">
                            {recentReports.map(report => (
                                <div 
                                    key={report._id} 
                                    className="report-card"
                                    onClick={() => navigate(`/interview/${report._id}`)}
                                >
                                    <div className="report-card-header">
                                        <h3>{report.title || "Software Engineer"}</h3>
                                        <span className={`score-badge ${getScoreColor(report.matchScore)}`}>
                                            {report.matchScore}% Match
                                        </span>
                                    </div>
                                    <div className="report-card-footer">
                                        <div className="date">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                                            {formatDate(report.createdAt)}
                                        </div>
                                        <span className="view-link">View Report &rarr;</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}

export default Home;