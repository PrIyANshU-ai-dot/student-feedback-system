import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, MessageSquare, TrendingUp } from 'lucide-react';
import { apiService } from '../services/api';
import RatingChart from './RatingChart';
import FeedbackForm from './FeedbackForm';

const CourseDetail = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [stats, setStats] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      const [courseData, statsData, feedbackData] = await Promise.all([
        apiService.getCourse(id),
        apiService.getCourseStats(id),
        apiService.getCourseFeedback(id)
      ]);
      
      setCourse(courseData);
      setStats(statsData);
      setFeedback(feedbackData);
      setError(null);
    } catch (err) {
      setError('Failed to load course data');
      console.error('Error fetching course data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmit = async (feedbackData) => {
    try {
      await apiService.submitFeedback(id, feedbackData);
      // Refresh data after successful submission
      await fetchCourseData();
    } catch (err) {
      console.error('Error submitting feedback:', err);
      throw err;
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} size={20} className="star filled" />);
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" size={20} className="star filled" />);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} size={20} className="star" />);
    }

    return stars;
  };

  if (loading) {
    return (
      <div className="loading">
        <div>Loading course details...</div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="error">
        {error || 'Course not found'}
        <Link to="/" className="btn btn-primary mt-4">
          Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="course-detail">
      <div className="mb-6">
        <Link to="/" className="btn btn-outline mb-4">
          <ArrowLeft size={16} />
          Back to Courses
        </Link>
        
        <div className="card">
          <div className="card-header">
            <h1 className="text-2xl font-bold mb-2">{course.name}</h1>
            <p className="text-gray-600 mb-1">Code: {course.code}</p>
            <p className="text-gray-600">Instructor: {course.instructor}</p>
          </div>

          {stats && (
            <div className="grid grid-3 mb-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-1">
                  {stats.average_rating.toFixed(1)}
                </div>
                <div className="flex justify-center mb-2">
                  {renderStars(stats.average_rating)}
                </div>
                <div className="text-sm text-gray-600">Average Rating</div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-1">
                  {stats.total_feedback}
                </div>
                <div className="text-sm text-gray-600">Total Feedback</div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-1">
                  {stats.distribution[5] || 0}
                </div>
                <div className="text-sm text-gray-600">5-Star Reviews</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-2 gap-6">
        <div>
          <h2 className="text-xl font-semibold mb-4">Rating Distribution</h2>
          <div className="card">
            {stats && <RatingChart stats={stats} />}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">Submit Feedback</h2>
          <div className="card">
            <FeedbackForm onSubmit={handleFeedbackSubmit} />
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-4">Recent Feedback</h2>
        <div className="card">
          {feedback.length === 0 ? (
            <div className="text-center text-gray-600 py-8">
              <MessageSquare size={48} className="mx-auto mb-4 text-gray-400" />
              <p>No feedback yet. Be the first to share your thoughts!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {feedback.map((item) => (
                <div key={item.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={`star ${i < item.rating ? 'filled' : ''}`}
                          />
                        ))}
                      </div>
                      <span className="font-semibold">{item.rating}/5</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {item.comment && (
                    <p className="text-gray-700">{item.comment}</p>
                  )}
                  {item.student_id && (
                    <p className="text-sm text-gray-500 mt-1">
                      Student ID: {item.student_id}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
