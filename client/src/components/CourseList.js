import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, Users, Eye, Plus } from 'lucide-react';
import { apiService } from '../services/api';

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const data = await apiService.getCourses();
      setCourses(data);
      setError(null);
    } catch (err) {
      setError('Failed to load courses');
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} size={16} className="star filled" />);
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" size={16} className="star filled" />);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} size={16} className="star" />);
    }

    return stars;
  };

  if (loading) {
    return (
      <div className="loading">
        <div>Loading courses...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error">
        {error}
        <button onClick={fetchCourses} className="btn btn-primary mt-4">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="course-list">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Course Analytics Dashboard</h1>
        <button className="btn btn-primary">
          <Plus size={20} />
          Add Course
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="card text-center">
          <h3 className="text-lg font-semibold mb-2">No courses found</h3>
          <p className="text-gray-600">Add your first course to get started.</p>
        </div>
      ) : (
        <div className="grid grid-2">
          {courses.map((course) => (
            <div key={course.id} className="card">
              <div className="card-header">
                <h2 className="text-xl font-semibold mb-2">{course.name}</h2>
                <p className="text-gray-600 mb-1">Code: {course.code}</p>
                <p className="text-gray-600">Instructor: {course.instructor}</p>
              </div>

              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex">
                    {renderStars(course.average_rating)}
                  </div>
                  <span className="font-semibold">
                    {course.average_rating.toFixed(1)}
                  </span>
                  <span className="text-gray-500">
                    ({course.total_feedback} reviews)
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Users size={16} />
                    <span>{course.total_feedback} feedback</span>
                  </div>
                </div>
                <Link
                  to={`/course/${course.id}`}
                  className="btn btn-primary"
                >
                  <Eye size={16} />
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CourseList;
