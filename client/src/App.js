import React, { useState, useRef, useEffect } from 'react';
import Auth from './components/Auth';

const UploadIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const BotIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M12 8V4H8" />
        <rect width="16" height="12" x="4" y="8" rx="2" />
        <path d="M2 14h2" />
        <path d="M20 14h2" />
        <path d="M15 13v2" />
        <path d="M9 13v2" />
    </svg>
);

const LoadingSpinner = () => (
    <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-400"></div>
    </div>
);

const API_BASE_URL = 'http://localhost:5001/api';

const analyzeAndRecommend = (data, token) => {
    const headers = {};
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    
    return fetch(`${API_BASE_URL}/analyze-recommend`, {
        method: 'POST',
        headers,
        body: data,
    }).then(async response => {
        if (!response.ok) {
            let errorMessage = `HTTP error! status: ${response.status}`;
            try {
                const errorData = await response.json();
                errorMessage = errorData.error || errorMessage;
            } catch (e) {
                // If response is not JSON, use status text
                errorMessage = response.statusText || errorMessage;
            }
            throw new Error(errorMessage);
        }
        return response.json();
    });
};

const ResumeAnalyzer = ({ user }) => {
    const [resumeFile, setResumeFile] = useState(null);
    const [location, setLocation] = useState('');
    const [analysis, setAnalysis] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState('');
    
    const fileInputRef = useRef(null);
    const resultsRef = useRef(null);
    
    useEffect(() => {
        if ((analysis || jobs.length > 0) && resultsRef.current) {
            resultsRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [analysis, jobs]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && (file.type === 'application/pdf' || file.type.includes('text') || file.name.endsWith('.doc') || file.name.endsWith('.docx'))) {
            setResumeFile(file);
            setError('');
        } else {
            setError('Please upload a PDF, DOC, DOCX, or text file.');
        }
    };

    const handleAnalyze = async () => {
        if (!resumeFile || !location.trim()) {
            setError('Please upload a resume and enter your preferred location.');
            return;
        }
        
        setIsLoading(true);
        setError('');
        setAnalysis(null);
        setJobs([]);

        try {
            const formData = new FormData();
            formData.append('resume', resumeFile);
            formData.append('location', location);
            
            const token = localStorage.getItem('token');
            const result = await analyzeAndRecommend(formData, token);
            setAnalysis(result.analysis);
            setJobs(result.jobs || []);
        } catch (err) {
            console.error('Analysis error:', err);
            setError(err.message || 'Failed to analyze resume. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleRefreshJobs = async () => {
        if (!analysis || !location.trim()) {
            setError('Please analyze your resume first.');
            return;
        }
        
        setIsRefreshing(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('resume', resumeFile);
            formData.append('location', location);
            formData.append('refresh', 'true');
            
            const token = localStorage.getItem('token');
            const result = await analyzeAndRecommend(formData, token);
            setJobs(result.jobs || []);
        } catch (err) {
            console.error('Refresh error:', err);
            setError(err.message || 'Failed to refresh jobs. Please try again.');
        } finally {
            setIsRefreshing(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="text-center">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent mb-2">
                    AI Resume Analyzer & Job Finder
                </h2>
                <p className="text-slate-400 text-lg">Unlock your career potential with AI-powered insights</p>
            </div>
            
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm p-8 rounded-2xl border border-slate-700/50 shadow-2xl space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-3">
                        <label className="block text-sm font-semibold text-slate-200 uppercase tracking-wide">Upload Resume</label>
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="group border-2 border-dashed border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-400 hover:bg-slate-800/30 transition-all duration-300"
                        >
                            <div className="flex flex-col items-center space-y-3">
                                <div className="p-3 bg-slate-700/50 rounded-full group-hover:bg-indigo-500/20 transition-colors">
                                    <UploadIcon className="w-8 h-8 text-slate-400 group-hover:text-indigo-400 transition-colors" />
                                </div>
                                <div>
                                    <p className="text-slate-200 font-medium">
                                        {resumeFile ? resumeFile.name : 'Drop your resume here or click to browse'}
                                    </p>
                                    <p className="text-slate-500 text-sm mt-1">PDF, DOC, DOCX, or TXT files supported</p>
                                </div>
                            </div>
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.txt,.doc,.docx"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </div>
                    
                    <div className="space-y-3">
                        <label htmlFor="location" className="block text-sm font-semibold text-slate-200 uppercase tracking-wide">Preferred Location</label>
                        <div className="relative">
                            <input
                                id="location"
                                type="text"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="e.g., New York, NY"
                                className="w-full p-4 bg-slate-800/50 border border-slate-600 rounded-xl text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:bg-slate-800/70 transition-all duration-300"
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                                <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-slate-500 text-sm">Enter your preferred job location for targeted recommendations</p>
                    </div>
                </div>
                
                <div className="flex justify-center pt-4">
                    <button
                        onClick={handleAnalyze}
                        disabled={isLoading}
                        className="group relative px-12 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-700 hover:to-purple-700 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
                    >
                        <span className="flex items-center space-x-3">
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>Analyzing & Finding Jobs...</span>
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                    <span>Analyze Resume & Find Jobs</span>
                                </>
                            )}
                        </span>
                    </button>
                </div>
            </div>
            
            {error && (
                <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4 text-center">
                    <div className="flex items-center justify-center space-x-2">
                        <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-red-400 font-medium">{error}</p>
                    </div>
                </div>
            )}
            {isLoading && (
                <div className="bg-slate-800/50 rounded-2xl p-12 text-center border border-slate-700/50">
                    <div className="flex flex-col items-center space-y-4">
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-slate-600 rounded-full animate-pulse"></div>
                            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                        <div className="space-y-2">
                            <p className="text-slate-200 font-semibold text-lg">Analyzing Your Resume</p>
                            <p className="text-slate-400">Our AI is processing your resume and finding the best job matches...</p>
                        </div>
                    </div>
                </div>
            )}
            
            {(analysis || jobs.length > 0) && (
                <div ref={resultsRef} className="space-y-6">
                    {analysis && (
                        <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-sm p-8 rounded-2xl border border-slate-700/50 shadow-xl">
                            <div className="flex items-center space-x-3 mb-6">
                                <div className="p-2 bg-indigo-500/20 rounded-lg">
                                    <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-2xl font-bold text-white">Resume Analysis</h3>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="space-y-3">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
                                        <h4 className="font-semibold text-indigo-400 text-sm uppercase tracking-wide">Skills Identified</h4>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {analysis.skills?.map((skill, i) => (
                                            <span key={i} className="bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-indigo-300 text-sm px-3 py-2 rounded-lg font-medium">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                        <h4 className="font-semibold text-green-400 text-sm uppercase tracking-wide">Experience Level</h4>
                                    </div>
                                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                                        <p className="text-green-300 font-medium">{analysis.experience}</p>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                                        <h4 className="font-semibold text-yellow-400 text-sm uppercase tracking-wide">Recommended Roles</h4>
                                    </div>
                                    <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                                        <p className="text-yellow-300 font-medium">{analysis.recommendedRoles}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {jobs.length > 0 && (
                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-purple-500/20 rounded-lg">
                                        <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2h8zM8 14v.01M12 14v.01M16 14v.01" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-white">Recommended Jobs</h3>
                                        <p className="text-slate-400 text-sm">Curated opportunities matching your profile</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleRefreshJobs}
                                    disabled={isRefreshing}
                                    className="group px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed transition-all duration-300 flex items-center gap-3 hover:shadow-lg hover:shadow-green-500/25"
                                >
                                    <svg className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform duration-300`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    <span>{isRefreshing ? 'Finding New Jobs...' : 'Refresh Jobs'}</span>
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {jobs.map((job, index) => (
                                    <a 
                                        href={job.url} 
                                        key={index} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="group block bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-sm p-6 rounded-2xl border border-slate-700/50 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 transform hover:-translate-y-2 hover:scale-[1.02]"
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="p-2 bg-indigo-500/20 rounded-lg group-hover:bg-indigo-500/30 transition-colors">
                                                <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2h8zM8 14v.01M12 14v.01M16 14v.01" />
                                                </svg>
                                            </div>
                                            <svg className="w-5 h-5 text-slate-500 group-hover:text-indigo-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                            </svg>
                                        </div>
                                        <div className="space-y-3">
                                            <h4 className="font-bold text-white text-lg group-hover:text-indigo-300 transition-colors line-clamp-2">{job.title}</h4>
                                            <div className="space-y-2">
                                                <div className="flex items-center space-x-2">
                                                    <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                    </svg>
                                                    <p className="text-indigo-400 font-semibold">{job.company}</p>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    <p className="text-slate-400">{job.location}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

function App() {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
            try {
                setUser(JSON.parse(userData));
            } catch (error) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
        setIsLoading(false);
    }, []);

    const handleLogin = (userData) => {
        setUser(userData);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    if (isLoading) {
        return (
            <div className="bg-slate-900 min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-400"></div>
            </div>
        );
    }

    if (!user) {
        return <Auth onLogin={handleLogin} />;
    }

    return (
        <div className="bg-slate-900 min-h-screen font-sans text-white p-4 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
                <header className="text-center mb-12">
                    <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6 mb-8">
                        <div className="flex items-center justify-center lg:justify-start gap-4">
                            <div className="p-3 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl border border-indigo-500/30">
                                <BotIcon className="w-12 h-12 text-indigo-400" />
                            </div>
                            <div className="text-left">
                                <h1 className="text-5xl font-extrabold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                                    AI Resume Analyzer
                                </h1>
                                <div className="h-1 w-32 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full mt-2"></div>
                            </div>
                        </div>
                        <div className="flex items-center justify-center lg:justify-end gap-4">
                            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl px-4 py-2">
                                <div className="flex items-center space-x-3">
                                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                    <span className="text-slate-300 font-medium">Welcome, {user.email}</span>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="group px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold rounded-xl hover:from-red-700 hover:to-red-800 transition-all duration-300 flex items-center gap-2 hover:shadow-lg hover:shadow-red-500/25"
                            >
                                <svg className="w-4 h-4 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                Logout
                            </button>
                        </div>
                    </div>
                    <div className="max-w-2xl mx-auto">
                        <p className="text-slate-400 text-xl leading-relaxed">
                            Transform your career journey with cutting-edge AI technology. Upload your resume and discover personalized insights with curated job opportunities.
                        </p>
                    </div>
                </header>

                <main className="bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl p-8 md:p-12 rounded-3xl border border-slate-700/30 shadow-2xl shadow-slate-950/50">
                    <ResumeAnalyzer user={user} />
                </main>
                
                <footer className="text-center mt-12">
                    <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-6">
                        <div className="flex items-center justify-center space-x-2 mb-2">
                            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></div>
                            <p className="text-slate-400 font-medium">Powered by Advanced AI Technology</p>
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                        </div>
                        <p className="text-slate-500 text-sm">Real-time resume analysis • Intelligent job matching • Career insights</p>
                    </div>
                </footer>
            </div>
        </div>
    );
}

export default App;