# 🎓 Student Feedback System with Aggregated Analytics

A comprehensive web application that enables students to rate and comment on their courses, with real-time analytics and visualization of feedback data.

## ✨ Features

- **Course Management**: CRUD operations for courses
- **Student Feedback**: Rating (1-5 stars) and comment submission
- **Real-time Analytics**: Average ratings and distribution charts
- **Interactive Dashboard**: Course list with aggregated statistics
- **Data Visualization**: Bar charts and pie charts for rating distributions
- **Responsive Design**: Mobile-friendly interface
- **RESTful API**: Well-structured backend with proper error handling

## 🏗️ Architecture

### Backend (Node.js + Express)
- **Database**: SQLite with proper indexing
- **API**: RESTful endpoints with validation
- **Security**: Helmet, CORS, rate limiting
- **Analytics**: Real-time aggregation of ratings

### Frontend (React)
- **UI Framework**: React with modern hooks
- **Charts**: Chart.js with react-chartjs-2
- **Routing**: React Router for navigation
- **Styling**: Custom CSS with responsive design
- **Icons**: Lucide React for consistent iconography

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone and setup**
   ```bash
   git clone <repository-url>
   cd student-feedback-system
   npm run install-all
   ```

2. **Start development servers**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on `http://localhost:5000`
   - Frontend development server on `http://localhost:3000`

### Manual Setup

If you prefer to run servers separately:

**Backend:**
```bash
cd server
npm install
npm run dev
```

**Frontend:**
```bash
cd client
npm install
npm start
```

## 📊 API Endpoints

### Courses
- `GET /api/courses` - Get all courses with statistics
- `GET /api/courses/:id` - Get specific course
- `POST /api/courses` - Create new course
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Feedback
- `GET /api/courses/:id/feedback` - Get course feedback
- `POST /api/courses/:id/feedback` - Submit feedback

### Analytics
- `GET /api/courses/:id/stats` - Get course statistics

## 🗄️ Database Schema

### Courses Table
```sql
CREATE TABLE courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  instructor VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Feedback Table
```sql
CREATE TABLE feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL,
  student_id VARCHAR(100),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE
);
```

## 🎨 User Interface

### Course List Page
- Grid layout of all courses
- Average ratings with star display
- Total feedback count
- Quick navigation to course details

### Course Detail Page
- Course information and statistics
- Interactive rating charts (Bar & Pie)
- Feedback submission form
- Recent feedback display

### Features
- **Star Rating System**: Interactive 1-5 star ratings
- **Real-time Charts**: Chart.js visualizations
- **Responsive Design**: Works on all device sizes
- **Form Validation**: Client and server-side validation
- **Error Handling**: User-friendly error messages

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the server directory:

```env
NODE_ENV=development
PORT=5000
```

### Frontend Configuration
The frontend automatically proxies API requests to `http://localhost:5000` in development.

## 📈 Analytics Features

### Aggregated Statistics
- **Average Rating**: Mean of all ratings per course
- **Rating Distribution**: Count of ratings by star level
- **Total Feedback**: Number of responses per course
- **Visual Charts**: Bar and pie chart representations

### Real-time Updates
- Statistics update immediately after new feedback
- Charts refresh automatically
- No page reload required

## 🛡️ Security Features

- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Protection**: Parameterized queries
- **Rate Limiting**: API request throttling
- **CORS Configuration**: Proper cross-origin setup
- **Helmet Security**: Security headers

## 🧪 Testing

### Backend Testing
```bash
cd server
npm test
```

### Frontend Testing
```bash
cd client
npm test
```

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones
- Various screen orientations

## 🚀 Deployment

### Backend Deployment
1. Set `NODE_ENV=production`
2. Configure database connection
3. Set up reverse proxy (nginx)
4. Use PM2 for process management

### Frontend Deployment
1. Run `npm run build`
2. Serve static files
3. Configure API endpoints

## 🔮 Future Enhancements

- [ ] User authentication system
- [ ] Department-level analytics
- [ ] Sentiment analysis on comments
- [ ] Export functionality (CSV/PDF)
- [ ] Mobile app (React Native/Flutter)
- [ ] Advanced filtering and search
- [ ] Email notifications
- [ ] Admin dashboard

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support or questions, please open an issue in the repository.

---

**Built with ❤️ for educational institutions**
