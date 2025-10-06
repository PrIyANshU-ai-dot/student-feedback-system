const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database connection
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Initialize database with tables
const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Create Courses table
      db.run(`
        CREATE TABLE IF NOT EXISTS courses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name VARCHAR(255) NOT NULL,
          code VARCHAR(50) UNIQUE NOT NULL,
          instructor VARCHAR(255) NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create Feedback table
      db.run(`
        CREATE TABLE IF NOT EXISTS feedback (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          course_id INTEGER NOT NULL,
          student_id VARCHAR(100),
          rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
          comment TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE
        )
      `);

      // Create indexes for better performance
      db.run(`CREATE INDEX IF NOT EXISTS idx_feedback_course_id ON feedback (course_id)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_feedback_rating ON feedback (rating)`);

      // Insert sample data
      db.run(`
        INSERT OR IGNORE INTO courses (name, code, instructor) VALUES 
        ('Data Science 101', 'DS101', 'Dr. Sarah Johnson'),
        ('Web Development Basics', 'WD101', 'Prof. Mike Chen'),
        ('Machine Learning Fundamentals', 'ML201', 'Dr. Alex Rodriguez'),
        ('Database Systems', 'DB301', 'Prof. Lisa Wang')
      `, (err) => {
        if (err) {
          console.error('Error inserting sample data:', err);
          reject(err);
        } else {
          console.log('Database initialized successfully');
          resolve();
        }
      });
    });
  });
};

// Database helper functions
const dbHelpers = {
  // Course operations
  getAllCourses: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM courses ORDER BY created_at DESC', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },

  getCourseById: (id) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM courses WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  createCourse: (name, code, instructor) => {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO courses (name, code, instructor) VALUES (?, ?, ?)',
        [name, code, instructor],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, name, code, instructor });
        }
      );
    });
  },

  updateCourse: (id, name, code, instructor) => {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE courses SET name = ?, code = ?, instructor = ? WHERE id = ?',
        [name, code, instructor, id],
        function(err) {
          if (err) reject(err);
          else resolve({ id, name, code, instructor });
        }
      );
    });
  },

  deleteCourse: (id) => {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM courses WHERE id = ?', [id], function(err) {
        if (err) reject(err);
        else resolve({ deletedRows: this.changes });
      });
    });
  },

  // Feedback operations
  getFeedbackByCourseId: (courseId) => {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM feedback WHERE course_id = ? ORDER BY created_at DESC',
        [courseId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  },

  createFeedback: (courseId, studentId, rating, comment) => {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO feedback (course_id, student_id, rating, comment) VALUES (?, ?, ?, ?)',
        [courseId, studentId, rating, comment],
        function(err) {
          if (err) reject(err);
          else resolve({ 
            id: this.lastID, 
            courseId, 
            studentId, 
            rating, 
            comment 
          });
        }
      );
    });
  },

  // Analytics operations
  getCourseStats: (courseId) => {
    return new Promise((resolve, reject) => {
      db.get(`
        SELECT 
          COUNT(*) as total_feedback,
          AVG(rating) as average_rating,
          COUNT(CASE WHEN rating = 1 THEN 1 END) as rating_1,
          COUNT(CASE WHEN rating = 2 THEN 1 END) as rating_2,
          COUNT(CASE WHEN rating = 3 THEN 1 END) as rating_3,
          COUNT(CASE WHEN rating = 4 THEN 1 END) as rating_4,
          COUNT(CASE WHEN rating = 5 THEN 1 END) as rating_5
        FROM feedback 
        WHERE course_id = ?
      `, [courseId], (err, row) => {
        if (err) reject(err);
        else {
          const stats = {
            total_feedback: row.total_feedback || 0,
            average_rating: row.average_rating ? parseFloat(row.average_rating.toFixed(2)) : 0,
            distribution: {
              1: row.rating_1 || 0,
              2: row.rating_2 || 0,
              3: row.rating_3 || 0,
              4: row.rating_4 || 0,
              5: row.rating_5 || 0
            }
          };
          resolve(stats);
        }
      });
    });
  },

  getAllCoursesWithStats: () => {
    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          c.*,
          COUNT(f.id) as total_feedback,
          AVG(f.rating) as average_rating,
          COUNT(CASE WHEN f.rating = 1 THEN 1 END) as rating_1,
          COUNT(CASE WHEN f.rating = 2 THEN 1 END) as rating_2,
          COUNT(CASE WHEN f.rating = 3 THEN 1 END) as rating_3,
          COUNT(CASE WHEN f.rating = 4 THEN 1 END) as rating_4,
          COUNT(CASE WHEN f.rating = 5 THEN 1 END) as rating_5
        FROM courses c
        LEFT JOIN feedback f ON c.id = f.course_id
        GROUP BY c.id
        ORDER BY c.created_at DESC
      `, (err, rows) => {
        if (err) reject(err);
        else {
          const coursesWithStats = rows.map(row => ({
            id: row.id,
            name: row.name,
            code: row.code,
            instructor: row.instructor,
            created_at: row.created_at,
            total_feedback: row.total_feedback || 0,
            average_rating: row.average_rating ? parseFloat(row.average_rating.toFixed(2)) : 0,
            distribution: {
              1: row.rating_1 || 0,
              2: row.rating_2 || 0,
              3: row.rating_3 || 0,
              4: row.rating_4 || 0,
              5: row.rating_5 || 0
            }
          }));
          resolve(coursesWithStats);
        }
      });
    });
  }
};

module.exports = { db, initDatabase, dbHelpers };
