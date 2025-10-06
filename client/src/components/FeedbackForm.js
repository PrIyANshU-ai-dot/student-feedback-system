import React, { useState } from 'react';
import { Star, Send } from 'lucide-react';

const FeedbackForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    studentId: '',
    rating: 0,
    comment: '',
  });
  const [hoveredStar, setHoveredStar] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleStarClick = (rating) => {
    setFormData(prev => ({
      ...prev,
      rating
    }));
  };

  const handleStarHover = (rating) => {
    setHoveredStar(rating);
  };

  const handleStarLeave = () => {
    setHoveredStar(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.rating === 0) {
      setError('Please select a rating');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await onSubmit(formData);
      setSuccess(true);
      setFormData({
        studentId: '',
        rating: 0,
        comment: '',
      });
      setHoveredStar(0);
      
      // Hide success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError('Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= (hoveredStar || formData.rating);
      stars.push(
        <Star
          key={i}
          size={24}
          className={`star ${isFilled ? 'filled' : ''}`}
          onClick={() => handleStarClick(i)}
          onMouseEnter={() => handleStarHover(i)}
          onMouseLeave={handleStarLeave}
        />
      );
    }
    return stars;
  };

  return (
    <form onSubmit={handleSubmit} className="feedback-form">
      {error && (
        <div className="error">
          {error}
        </div>
      )}
      
      {success && (
        <div className="success">
          Thank you for your feedback!
        </div>
      )}

      <div className="form-group">
        <label htmlFor="studentId" className="form-label">
          Student ID (Optional)
        </label>
        <input
          type="text"
          id="studentId"
          name="studentId"
          value={formData.studentId}
          onChange={handleInputChange}
          className="form-input"
          placeholder="Enter your student ID"
        />
      </div>

      <div className="form-group">
        <label className="form-label">
          Rating *
        </label>
        <div className="rating-stars">
          {renderStars()}
        </div>
        <div className="text-sm text-gray-600 mt-1">
          {formData.rating > 0 && `${formData.rating} out of 5 stars`}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="comment" className="form-label">
          Comment (Optional)
        </label>
        <textarea
          id="comment"
          name="comment"
          value={formData.comment}
          onChange={handleInputChange}
          className="form-textarea"
          placeholder="Share your thoughts about this course..."
          rows={4}
        />
      </div>

      <button
        type="submit"
        disabled={submitting || formData.rating === 0}
        className="btn btn-success"
      >
        {submitting ? (
          <>
            <div className="spinner"></div>
            Submitting...
          </>
        ) : (
          <>
            <Send size={16} />
            Submit Feedback
          </>
        )}
      </button>
    </form>
  );
};

export default FeedbackForm;
