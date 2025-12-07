import React, { useState, useRef, useEffect } from 'react';

// --- Helper Components & Services ---
// By including these directly in the file, we resolve the import errors.

const LoadingSpinner = () => (
    <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-400"></div>
    </div>
);

const API_BASE_URL = 'http://localhost:5001/api';

const apiCall = async (endpoint, options) => {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`API call to ${endpoint} failed:`, error);
        throw error;
    }
};

const analyzeResume = (data) => {
    return apiCall('/screen', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
};


// --- Main ResumeScreener Component ---

const ResumeScreener = () => {
    const [jobDescription, setJobDescription] = useState('');
    const [resumeText, setResumeText] = useState('');
    const [screeningResult, setScreeningResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    const resultRef = useRef(null);
    
    useEffect(() => {
        if (screeningResult && resultRef.current) {
            resultRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [screeningResult]);

    const handleScreening = async () => {
        if (!jobDescription.trim() || !resumeText.trim()) {
            setError('Please provide both a job description and the resume text.');
            return;
        }
        setIsLoading(true);
        setError('');
        setScreeningResult(null);

        try {
            const result = await analyzeResume({ jobDescription, resumeText });
            setScreeningResult(result);
        } catch (err) {
            console.error('Screening Error:', err);
            setError(err.message || 'Failed to get screening results. Please check the server and try again.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const ScoreCircle = ({ score = 0 }) => {
        const radius = 50;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (score / 100) * circumference;

        let strokeColor = 'stroke-red-500';
        if (score >= 75) strokeColor = 'stroke-green-500';
        else if (score >= 50) strokeColor = 'stroke-yellow-500';

        return (
            <div className="relative flex items-center justify-center w-32 h-32">
                <svg className="transform -rotate-90" width="120" height="120" viewBox="0 0 120 120">
                    <circle className="text-slate-700" strokeWidth="10" stroke="currentColor" fill="transparent" r="50" cx="60" cy="60" />
                    <circle
                        className={`${strokeColor} transition-all duration-1000 ease-in-out`}
                        strokeWidth="10"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        fill="transparent"
                        r="50"
                        cx="60"
                        cy="60"
                    />
                </svg>
                <span className="absolute text-3xl font-bold text-white">{score}%</span>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white text-center">AI Resume Screener</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col space-y-2">
                    <label htmlFor="job-desc" className="font-semibold text-slate-300">Job Description</label>
                    <textarea
                        id="job-desc"
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        placeholder="Paste the full job description here..."
                        className="w-full h-64 p-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                    />
                </div>
                <div className="flex flex-col space-y-2">
                    <label htmlFor="resume-text" className="font-semibold text-slate-300">Resume Text</label>
                    <textarea
                        id="resume-text"
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                        placeholder="Paste the candidate's full resume text here..."
                        className="w-full h-64 p-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                    />
                </div>
            </div>
            <div className="text-center">
                <button
                    onClick={handleScreening}
                    disabled={isLoading}
                    className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 disabled:bg-slate-500 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                >
                    {isLoading ? 'Analyzing...' : 'Analyze Fit'}
                </button>
            </div>
            
            {error && <p className="text-center text-red-400 mt-4">{error}</p>}
            
            {isLoading && <LoadingSpinner />}
            
            {screeningResult && (
                <div ref={resultRef} className="mt-8 bg-slate-800/50 p-6 rounded-xl border border-slate-700 animate-fade-in">
                    <h3 className="text-xl font-bold text-white mb-4 text-center">Screening Analysis</h3>
                    <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="flex-shrink-0">
                           <ScoreCircle score={screeningResult.matchScore} />
                           <p className="text-white text-center font-bold mt-2">Match Score</p>
                        </div>
                        <div className="flex-grow space-y-4">
                            <div>
                               <h4 className="font-semibold text-indigo-400 mb-1">Summary</h4>
                               <p className="text-slate-300">{screeningResult.summary}</p>
                            </div>
                             <div>
                               <h4 className="font-semibold text-green-400 mb-1">Strengths</h4>
                               <ul className="list-disc list-inside text-slate-300 space-y-1">
                                 {screeningResult.strengths?.map((s, i) => <li key={i}>{s}</li>)}
                               </ul>
                            </div>
                            <div>
                               <h4 className="font-semibold text-yellow-400 mb-1">Gaps</h4>
                               <ul className="list-disc list-inside text-slate-300 space-y-1">
                                 {screeningResult.gaps?.map((g, i) => <li key={i}>{g}</li>)}
                               </ul>
                            </div>
                        </div>
                    </div>
                    <div className="mt-6">
                        <h4 className="font-semibold text-slate-300 mb-2 text-center">Matching Keywords</h4>
                        <div className="flex flex-wrap justify-center gap-2">
                           {screeningResult.matchingKeywords?.map((kw, i) => (
                               <span key={i} className="bg-slate-700 text-indigo-300 text-sm font-medium px-3 py-1 rounded-full">{kw}</span>
                           ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ResumeScreener;

