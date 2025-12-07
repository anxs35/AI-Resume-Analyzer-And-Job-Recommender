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

const findJobs = (data) => {
    return apiCall('/recommend', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
};


// --- Main JobRecommender Component ---

const JobRecommender = () => {
    const [role, setRole] = useState('');
    const [location, setLocation] = useState('');
    const [jobs, setJobs] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    const resultsRef = useRef(null);
    
     useEffect(() => {
        if (jobs.length > 0 && resultsRef.current) {
            resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [jobs]);

    const handleFindJobs = async () => {
        if (!role.trim() || !location.trim()) {
            setError('Please provide both a job role and a location.');
            return;
        }
        setIsLoading(true);
        setError('');
        setJobs([]);

        try {
            const result = await findJobs({ role, location });
            if (result.jobs && result.jobs.length > 0) {
                setJobs(result.jobs);
            } else {
                setError("No jobs found for this query. Try being more specific or broader.");
            }
        } catch (err) {
            console.error('Job recommendation error:', err);
            setError(err.message || 'Failed to fetch job recommendations. Please check the server and try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white text-center">AI Job Recommender</h2>
            <div className="flex flex-col sm:flex-row items-end justify-center gap-4 bg-slate-800/50 p-6 rounded-xl border border-slate-700">
                <div className="w-full sm:w-auto flex-grow">
                    <label htmlFor="role" className="block font-semibold text-slate-300 mb-1">Job Role / Keywords</label>
                    <input
                        id="role"
                        type="text"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        placeholder="e.g., Senior React Developer"
                        className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                    />
                </div>
                <div className="w-full sm:w-auto flex-grow">
                    <label htmlFor="location" className="block font-semibold text-slate-300 mb-1">Location</label>
                    <input
                        id="location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g., San Francisco, CA"
                        className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                    />
                </div>
                <button
                    onClick={handleFindJobs}
                    disabled={isLoading}
                    className="w-full sm:w-auto px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 disabled:bg-slate-500 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                >
                    {isLoading ? 'Searching...' : 'Find Jobs'}
                </button>
            </div>
            
            {error && <p className="text-center text-red-400 mt-4">{error}</p>}

            {isLoading && <LoadingSpinner />}
            
            {jobs.length > 0 && (
                <div ref={resultsRef} className="mt-8">
                    <h3 className="text-xl font-bold text-white mb-4 text-center">Recommended Jobs</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {jobs.map((job, index) => (
                            <a 
                                href={job.url} 
                                key={index} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="block bg-slate-800 p-5 rounded-lg border border-slate-700 hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-600/20 transition-all duration-300 transform hover:-translate-y-1 animate-fade-in-up" 
                                style={{animationDelay: `${index * 100}ms`}}
                            >
                                <h4 className="font-bold text-white truncate">{job.title}</h4>
                                <p className="text-indigo-400 font-semibold">{job.company}</p>
                                <p className="text-slate-400 text-sm mt-1">{job.location}</p>
                            </a>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default JobRecommender;

