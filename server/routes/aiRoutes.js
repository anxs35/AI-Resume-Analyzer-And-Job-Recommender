const express = require('express');
const { analyzeAndRecommendJobs, upload } = require('../controllers/aiController');

const router = express.Router();

// Route for resume analysis and job recommendations
router.post('/analyze-recommend', upload.single('resume'), analyzeAndRecommendJobs);

module.exports = router;