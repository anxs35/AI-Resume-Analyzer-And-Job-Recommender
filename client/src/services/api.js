const API_BASE_URL = 'http://localhost:5001/api';

/**
 * A helper function to handle API requests and errors.
 * @param {string} endpoint - The API endpoint to call.
 * @param {object} options - The options for the fetch call (method, body, etc.).
 * @returns {Promise<object>} - The JSON response from the API.
 */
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

/**
 * Calls the backend to analyze a resume against a job description.
 * @param {object} data - The request payload.
 * @param {string} data.jobDescription - The job description text.
 * @param {string} data.resumeText - The resume text.
 * @returns {Promise<object>} - The screening analysis result.
 */
export const analyzeResume = (data) => {
    return apiCall('/screen', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
};

/**
 * Calls the backend to find recommended jobs.
 * @param {object} data - The request payload.
 * @param {string} data.role - The job role or keywords.
 * @param {string} data.location - The desired job location.
 * @returns {Promise<object>} - The job recommendation results.
 */
export const findJobs = (data) => {
    return apiCall('/recommend', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
};
