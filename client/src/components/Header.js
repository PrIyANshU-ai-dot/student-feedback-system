import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, BarChart3 } from 'lucide-react';

const Header = () => {
  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="header-logo">
            <BookOpen size={24} />
            <span>Student Feedback System</span>
          </Link>
          <nav className="header-nav">
            <Link to="/" className="nav-link">
              <BarChart3 size={20} />
              <span>Courses</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
