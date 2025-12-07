const multer = require('multer');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

const extractTextFromFile = async (filePath, originalName) => {
    try {
        return fs.readFileSync(filePath, 'utf8');
    } catch (error) {
        throw new Error('Failed to extract text from file');
    }
};

const analyzeResumeText = (resumeText) => {
    const text = resumeText.toLowerCase();
    
    // Extract skills based on common keywords
    const skillKeywords = {
        'javascript': ['javascript', 'js', 'node.js', 'react', 'vue', 'angular'],
        'python': ['python', 'django', 'flask', 'pandas', 'numpy'],
        'java': ['java', 'spring', 'hibernate'],
        'sql': ['sql', 'mysql', 'postgresql', 'database'],
        'html/css': ['html', 'css', 'bootstrap', 'sass'],
        'project management': ['project management', 'scrum', 'agile'],
        'communication': ['communication', 'presentation', 'leadership'],
        'data analysis': ['data analysis', 'analytics', 'excel', 'tableau']
    };
    
    const foundSkills = [];
    Object.entries(skillKeywords).forEach(([skill, keywords]) => {
        if (keywords.some(keyword => text.includes(keyword))) {
            foundSkills.push(skill);
        }
    });
    
    // Determine experience level
    let experience = 'Entry Level';
    if (text.includes('senior') || text.includes('lead') || text.includes('manager')) {
        experience = 'Senior Level';
    } else if (text.includes('years') || text.includes('experience')) {
        experience = 'Mid Level';
    }
    
    // Generate recommended roles
    const roles = [];
    if (foundSkills.includes('javascript') || foundSkills.includes('html/css')) {
        roles.push('Frontend Developer', 'Full Stack Developer');
    }
    if (foundSkills.includes('python') || foundSkills.includes('java')) {
        roles.push('Backend Developer', 'Software Engineer');
    }
    if (foundSkills.includes('data analysis') || foundSkills.includes('sql')) {
        roles.push('Data Analyst', 'Business Analyst');
    }
    if (foundSkills.includes('project management')) {
        roles.push('Project Manager', 'Scrum Master');
    }
    
    return {
        skills: foundSkills.length > 0 ? foundSkills : ['Communication', 'Problem Solving', 'Teamwork'],
        experience,
        recommendedRoles: roles.length > 0 ? roles.join(', ') : 'Various roles based on background'
    };
};

const searchJobs = async (query, location, isRefresh = false) => {
    if (!process.env.RAPIDAPI_KEY || process.env.RAPIDAPI_KEY === 'your-rapidapi-key-here') {
        console.log('No valid RapidAPI key, using mock data');
        return [];
    }
    
    try {
        const page = isRefresh ? Math.floor(Math.random() * 3) + 1 : 1;
        const datePosted = isRefresh ? ['all', 'week', 'month'][Math.floor(Math.random() * 3)] : 'month';
        
        console.log(`Searching jobs for: ${query} in ${location} (page: ${page}, date: ${datePosted})`);
        const response = await axios.get('https://jsearch.p.rapidapi.com/search', {
            params: {
                query: `${query} jobs in ${location}`,
                page: page.toString(),
                num_pages: '1',
                date_posted: datePosted
            },
            headers: {
                'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
                'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
            },
            timeout: 10000
        });
        
        console.log(`API Response status: ${response.status}`);
        console.log(`Jobs found: ${response.data?.data?.length || 0}`);
        
        return response.data?.data || [];
    } catch (error) {
        console.error('Job search API error:', error.response?.status, error.response?.data || error.message);
        return [];
    }
};

const generateMockJobs = (skills, location, isRefresh = false) => {
    const jobTitles = [
        'Software Developer', 'Data Analyst', 'Project Manager', 'Business Analyst',
        'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'DevOps Engineer',
        'Product Manager', 'UX Designer', 'QA Engineer', 'Systems Analyst',
        'Database Administrator', 'Cloud Engineer', 'Mobile Developer', 'Security Analyst'
    ];
    
    const companies = [
        'Tech Solutions Inc', 'Digital Innovations', 'Data Corp', 'Future Systems',
        'Smart Technologies', 'Global Tech', 'Innovation Labs', 'NextGen Solutions',
        'CloudFirst Inc', 'DataDriven Corp', 'AgileWorks', 'TechForward',
        'Digital Dynamics', 'CodeCraft', 'InnovateTech', 'FutureBuild'
    ];
    
    // Shuffle arrays for refresh
    if (isRefresh) {
        for (let i = jobTitles.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [jobTitles[i], jobTitles[j]] = [jobTitles[j], jobTitles[i]];
        }
        for (let i = companies.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [companies[i], companies[j]] = [companies[j], companies[i]];
        }
    }
    
    const startIndex = isRefresh ? Math.floor(Math.random() * 6) : 0;
    return jobTitles.slice(startIndex, startIndex + 6).map((title, index) => ({
        title,
        company: companies[(startIndex + index) % companies.length],
        location,
        url: `https://example.com/job${startIndex + index + 1}`
    }));
};

const analyzeAndRecommendJobs = async (req, res) => {
    const { location, refresh } = req.body;
    const resumeFile = req.file;
    const isRefresh = refresh === 'true';

    if (!resumeFile || !location) {
        return res.status(400).json({ error: 'Resume file and location are required.' });
    }

    try {
        // Extract text from uploaded file
        const resumeText = await extractTextFromFile(resumeFile.path, resumeFile.originalname);
        
        // Clean up uploaded file
        fs.unlinkSync(resumeFile.path);

        // Analyze resume using keyword matching
        const analysis = analyzeResumeText(resumeText);
        
        // Search for jobs using JSearch API
        const query = analysis.skills.slice(0, 2).join(' ') || 'software developer';
        console.log(`Starting job search for: ${query} in ${location} (refresh: ${isRefresh})`);
        
        let jobResults = await searchJobs(query, location, isRefresh);
        
        // Format job results or use mock data
        let jobs = [];
        if (jobResults && jobResults.length > 0) {
            console.log(`Processing ${jobResults.length} job results`);
            const startIndex = isRefresh ? Math.floor(Math.random() * Math.max(1, jobResults.length - 6)) : 0;
            jobs = jobResults.slice(startIndex, startIndex + 6).map(job => ({
                title: job.job_title || 'Software Developer',
                company: job.employer_name || 'Tech Company',
                location: job.job_city && job.job_state ? `${job.job_city}, ${job.job_state}` : (job.job_country || location),
                url: job.job_apply_link || job.job_url || `https://www.google.com/search?q=${encodeURIComponent(job.job_title + ' ' + job.employer_name)}`
            }));
            console.log('Using real job data from API');
        } else {
            console.log('No API results, using mock data');
            jobs = generateMockJobs(analysis.skills, location, isRefresh);
        }

        res.json({
            analysis,
            jobs
        });

    } catch (error) {
        console.error('Error in analyze and recommend:', error);
        res.status(500).json({ error: 'Failed to analyze resume and recommend jobs.' });
    }
};

module.exports = {
    analyzeAndRecommendJobs,
    upload
};