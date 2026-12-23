
import React, { useEffect, useMemo, useState } from "react";
import {
  Target,
  TrendingUp,
  Award,
  Star,
  CheckCircle2,
  Clock3,
  CalendarDays,
  MessageSquare,
  BarChart3,
  X,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import { getMyPerformance } from "../../../services/api";
import "./EmployeePerformance.css";

export default function EmployeePerformance() {
  const [activeTab, setActiveTab] = useState("Goals");
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPerformance = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyPerformance();

      if (response.success) {
        setReviews(response.performance || []);
      } else {
        setError(response.message || "Unable to load performance reviews.");
      }
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, []);

  const sortedReviews = useMemo(() => {
    return [...reviews].sort(
      (a, b) => new Date(b.reviewDate) - new Date(a.reviewDate)
    );
  }, [reviews]);

  const completedReviews = reviews.filter(
    item => item.status === "Completed"
  ).length;

  const averageRating = reviews.length
    ? reviews.reduce((total, item) => total + Number(item.rating || 0), 0) /
      reviews.length
    : 0;

  const formatDate = date => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const renderStars = rating => (
    <div className="eperf-stars">
      {[1, 2, 3, 4, 5].map(star => (
        <Star
          key={star}
          size={17}
          fill={star <= Math.round(rating) ? "currentColor" : "none"}
        />
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="eperf-page">
        <div className="eperf-panel" style={{ textAlign: "center", padding: 45 }}>
          <RefreshCw size={28} />
          <h2>Loading performance reviews...</h2>
          <p>Please wait.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="eperf-page">
        <div className="eperf-note">
          <AlertCircle size={20} />
          <div>
            <strong>Unable to load performance</strong>
            <p>{error}</p>
            <button onClick={fetchPerformance}>
              <RefreshCw size={15} /> Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="eperf-page">
      <div className="eperf-heading">
        <div>
          <h1>My Performance</h1>
          <p>Track your reviews, achievements and professional growth.</p>
        </div>

        <div className="eperf-cycle">
          <CalendarDays size={17} />
          <span>
            {sortedReviews.length
              ? `Latest Review: ${formatDate(sortedReviews[0].reviewDate)}`
              : "Performance Overview"}
          </span>
        </div>
      </div>

      <section className="eperf-hero">
        <div className="eperf-hero-content">
          <span className="eperf-eyebrow">PERFORMANCE OVERVIEW</span>
          <h2>Keep Growing. Keep Achieving.</h2>
          <p>Your performance reviews and manager feedback.</p>

          <div className="eperf-rating-row">
            <div className="eperf-rating-number">
              {averageRating.toFixed(1)}
            </div>
            <div>
              {renderStars(averageRating)}
              <span>Average Performance Rating / 5</span>
            </div>
          </div>
        </div>

        <div className="eperf-hero-art">
          <div className="eperf-hero-circle">
            <TrendingUp size={67} />
          </div>
          <span>YOUR GROWTH JOURNEY</span>
        </div>
      </section>

      <div className="eperf-stats-grid">
        <div className="eperf-stat-card">
          <div className="eperf-stat-icon blue">
            <Target size={21} />
          </div>
          <span>Total Reviews</span>
          <h2>{reviews.length}</h2>
          <small>Reviews received</small>
        </div>

        <div className="eperf-stat-card">
          <div className="eperf-stat-icon green">
            <CheckCircle2 size={21} />
          </div>
          <span>Completed Reviews</span>
          <h2>{completedReviews}</h2>
          <small>Successfully completed</small>
        </div>

        <div className="eperf-stat-card">
          <div className="eperf-stat-icon purple">
            <BarChart3 size={21} />
          </div>
          <span>Average Rating</span>
          <h2>{averageRating.toFixed(1)} / 5</h2>
          <small>Across all reviews</small>
        </div>

        <div className="eperf-stat-card">
          <div className="eperf-stat-icon orange">
            <Award size={21} />
          </div>
          <span>Achievements</span>
          <h2>—</h2>
          <small>Not separately recorded</small>
        </div>
      </div>

      <section className="eperf-panel eperf-goals-panel">
        <div className="eperf-section-heading">
          <div>
            <h2>Performance Development</h2>
            <p>View your review details and manager feedback.</p>
          </div>
        </div>

        <div className="eperf-tabs">
          <button
            className={activeTab === "Goals" ? "active" : ""}
            onClick={() => setActiveTab("Goals")}
          >
            <Target size={16} /> Review Details
          </button>

          <button
            className={activeTab === "Feedback" ? "active" : ""}
            onClick={() => setActiveTab("Feedback")}
          >
            <MessageSquare size={16} /> Manager Feedback
          </button>
        </div>

        {activeTab === "Goals" ? (
          <div className="eperf-goals-list">
            {sortedReviews.length ? (
              sortedReviews.map(item => (
                <div className="eperf-goal-card" key={item._id}>
                  <div className="eperf-goal-main">
                    <div className="eperf-goal-icon">
                      <Target size={19} />
                    </div>

                    <div className="eperf-goal-info">
                      <h3>{item.reviewPeriod}</h3>
                      <span>
                        Review date: {formatDate(item.reviewDate)}
                      </span>
                    </div>

                    <span
                      className={`eperf-goal-status ${
                        item.status?.toLowerCase()
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="eperf-goal-progress">
                    <div className="eperf-goal-progress-top">
                      <span>Performance Rating</span>
                      <strong>{item.rating} / 5</strong>
                    </div>

                    <div className="eperf-goal-track">
                      <div
                        style={{
                          width: `${(Number(item.rating) / 5) * 100}%`
                        }}
                      />
                    </div>

                    <div className="eperf-goal-footer">
                      <span>
                        <CalendarDays size={13} />
                        Reviewed: {formatDate(item.reviewDate)}
                      </span>
                      <span>{item.rating * 20}% rating</span>
                    </div>
                  </div>

                  {item.goals && (
                    <p><strong>Goals:</strong> {item.goals}</p>
                  )}

                  {item.achievements && (
                    <p><strong>Achievements:</strong> {item.achievements}</p>
                  )}
                </div>
              ))
            ) : (
              <div style={{ textAlign: "center", padding: 30 }}>
                <Target size={35} />
                <h3>No performance reviews found</h3>
                <p>Your reviews will appear here when your administrator creates them.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="eperf-feedback-list">
            {sortedReviews.length ? (
              sortedReviews.map(item => (
                <div className="eperf-feedback-card" key={item._id}>
                  <div className="eperf-feedback-avatar">
                    {(item.reviewer?.name || "Manager")
                      .split(" ")
                      .map(part => part[0])
                      .join("")
                      .slice(0, 2)}
                  </div>

                  <div className="eperf-feedback-content">
                    <div className="eperf-feedback-top">
                      <div>
                        <h3>{item.reviewer?.name || "Manager"}</h3>
                        <span>{formatDate(item.reviewDate)}</span>
                      </div>

                      <div className="eperf-feedback-rating">
                        <Star size={14} fill="currentColor" />
                        {item.rating}/5
                      </div>
                    </div>

                    <strong>{item.reviewPeriod}</strong>

                    <p>
                      {item.comments ||
                        "No additional feedback provided."}
                    </p>

                    <button onClick={() => setSelectedFeedback(item)}>
                      Read full feedback
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: "center", padding: 30 }}>
                <MessageSquare size={35} />
                <h3>No manager feedback available</h3>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="eperf-panel eperf-achievements">
        <div className="eperf-section-heading">
          <div>
            <h2>Review Highlights</h2>
            <p>Your strengths and areas for improvement.</p>
          </div>
        </div>

        <div className="eperf-achievement-grid">
          {sortedReviews.length ? (
            sortedReviews.map(item => (
              <div className="eperf-achievement-card" key={item._id}>
                <div className="eperf-achievement-icon blue">
                  <Award size={21} />
                </div>

                <div>
                  <h3>{item.reviewPeriod}</h3>
                  <p>
                    {item.strengths ||
                      "No strengths recorded in this review."}
                  </p>
                  <span>{formatDate(item.reviewDate)}</span>

                  {item.improvements && (
                    <p>
                      <strong>Improvement:</strong> {item.improvements}
                    </p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p>No review highlights available yet.</p>
          )}
        </div>
      </section>

      <div className="eperf-note">
        <Clock3 size={19} />
        <div>
          <strong>Performance Review Information</strong>
          <p>
            Your performance reviews are retrieved from the secure NEXORA
            backend. You can view your own reviews and feedback, but cannot
            change administrator-created review records.
          </p>
        </div>
      </div>

      {selectedFeedback && (
        <div
          className="eperf-modal-overlay"
          onClick={() => setSelectedFeedback(null)}
        >
          <div
            className="eperf-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="eperf-modal-heading">
              <div>
                <h2>Manager Feedback</h2>
                <p>{formatDate(selectedFeedback.reviewDate)}</p>
              </div>

              <button onClick={() => setSelectedFeedback(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="eperf-modal-manager">
              <div className="eperf-feedback-avatar">
                {(selectedFeedback.reviewer?.name || "Manager")
                  .split(" ")
                  .map(part => part[0])
                  .join("")
                  .slice(0, 2)}
              </div>

              <div>
                <strong>
                  {selectedFeedback.reviewer?.name || "Manager"}
                </strong>
                <span>Performance Reviewer</span>
              </div>
            </div>

            <div className="eperf-modal-rating">
              <Star size={17} fill="currentColor" />
              {selectedFeedback.rating} / 5
            </div>

            <h3>{selectedFeedback.reviewPeriod}</h3>

            <p className="eperf-full-message">
              {selectedFeedback.comments ||
                "No additional feedback provided."}
            </p>

            <button
              className="eperf-modal-close"
              onClick={() => setSelectedFeedback(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
