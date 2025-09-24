import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./ReviewList.css";
import { FaStar } from "react-icons/fa";

const ReviewList = () => {
  const [reviews, setReviews] = useState([]);
  const [showConfirm, setShowConfirm] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false); // เพิ่ม Loader สำหรับการลบ

  // Fetch reviews from API
  const fetchReviews = async () => {
    try {
      const response = await axios.get("http://localhost:7001/reviews");
      console.log(response);
      setReviews(response.data.reviews);
    } catch (error) {
      console.error("Failed to fetch reviews", error);
    }
  };

  // Delete a review
  const handleDelete = async (id) => {
    setIsDeleting(true); // เริ่ม Loader
    try {
      console.log("Deleting review with ID:", id); // Debugging
      const response = await axios.delete(
        `http://localhost:7001/reviews/${id}`
      );
      console.log("Delete response:", response); // ตรวจสอบ Response
      if (response.status === 200) {
        alert("Review deleted successfully");
        setReviews(reviews.filter((review) => review.id !== id));
        setShowConfirm(false);
      } else {
        alert("Unexpected response from server.");
      }
    } catch (error) {
      console.error("Failed to delete review", error);
      alert("Failed to delete the review. Please try again.");
    } finally {
      setIsDeleting(false); // หยุด Loader
    }
  };

  // Fetch reviews when component mounts
  useEffect(() => {
    fetchReviews();
  }, []);

  return (
    <div className="review-container">
      <div className="write-review-button">
        <Link to="/reviewadd" className="btn btn-success">
          Write Review
        </Link>
      </div>
      <div className="review-list">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review.id} className="review-card">
              <h4 className="review-title">
                {review.country} - {review.title}
              </h4>
              <div className="star-rating">
                {[...Array(5)].map((_, index) => (
                  <FaStar
                    key={index}
                    className={`fas fa-star ${
                      review.rating && index < review.rating
                        ? "text-warning"
                        : "text-muted"
                    }`}
                  ></FaStar>
                ))}
              </div>
              <p className="review-content">{review.content}</p>

              <div className="review-actions">
                <button
                  className="btn btn-danger"
                  onClick={() => {
                    setShowConfirm(true);
                    setReviewToDelete(review.id);
                  }}
                >
                  Delete
                </button>
                <Link
                  to={`/reviewedit/${review.id}`}
                  className="btn btn-warning"
                >
                  Edit
                </Link>
              </div>
            </div>
          ))
        ) : (
          <p className="no-reviews">No reviews available</p>
        )}
      </div>
      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h5>Confirm Deletion</h5>
            <p>Are you sure you want to delete this review?</p>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setShowConfirm(false)}
                disabled={isDeleting} // ป้องกันการกดซ้ำขณะลบ
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={() => handleDelete(reviewToDelete)}
                disabled={isDeleting} // ป้องกันการกดซ้ำขณะลบ
              >
                {isDeleting ? "Deleting..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewList;
