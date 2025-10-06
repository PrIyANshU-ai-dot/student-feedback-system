const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { initDatabase, dbHelpers } = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:3000'],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Initialize database
initDatabase().catch(console.error);

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Course routes
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await dbHelpers.getAllCoursesWithStats();
    res.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

app.get('/api/courses/:id', async (req, res) => {
  try {
    const course = await dbHelpers.getCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json(course);
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ error: 'Failed to fetch course' });
  }
});

app.post('/api/courses', async (req, res) => {
  try {
    const { name, code, instructor } = req.body;
    
    // Validation
    if (!name || !code || !instructor) {
      return res.status(400).json({ 
        error: 'Name, code, and instructor are required' 
      });
    }

    const course = await dbHelpers.createCourse(name, code, instructor);
    res.status(201).json(course);
  } catch (error) {
    console.error('Error creating course:', error);
    if (error.message.includes('UNIQUE constraint failed')) {
      res.status(409).json({ error: 'Course code already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create course' });
    }
  }
});

app.put('/api/courses/:id', async (req, res) => {
  try {
    const { name, code, instructor } = req.body;
    const courseId = req.params.id;
    
    // Validation
    if (!name || !code || !instructor) {
      return res.status(400).json({ 
        error: 'Name, code, and instructor are required' 
      });
    }

    const course = await dbHelpers.updateCourse(courseId, name, code, instructor);
    res.json(course);
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ error: 'Failed to update course' });
  }
});

app.delete('/api/courses/:id', async (req, res) => {
  try {
    const result = await dbHelpers.deleteCourse(req.params.id);
    if (result.deletedRows === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ error: 'Failed to delete course' });
  }
});

// Feedback routes
app.get('/api/courses/:id/feedback', async (req, res) => {
  try {
    const feedback = await dbHelpers.getFeedbackByCourseId(req.params.id);
    res.json(feedback);
  } catch (error) {
    console.error('Error fetching feedback:', error);
    res.status(500).json({ error: 'Failed to fetch feedback' });
  }
});

app.post('/api/courses/:id/feedback', async (req, res) => {
  try {
    const { studentId, rating, comment } = req.body;
    const courseId = req.params.id;
    
    // Validation
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ 
        error: 'Rating must be between 1 and 5' 
      });
    }

    // Check if course exists
    const course = await dbHelpers.getCourseById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const feedback = await dbHelpers.createFeedback(courseId, studentId, rating, comment);
    res.status(201).json(feedback);
  } catch (error) {
    console.error('Error creating feedback:', error);
    res.status(500).json({ error: 'Failed to create feedback' });
  }
});

// Analytics routes
app.get('/api/courses/:id/stats', async (req, res) => {
  try {
    const stats = await dbHelpers.getCourseStats(req.params.id);
    res.json(stats);
  } catch (error) {
    console.error('Error fetching course stats:', error);
    res.status(500).json({ error: 'Failed to fetch course statistics' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Student Feedback System API ready`);
});

module.exports = app;
