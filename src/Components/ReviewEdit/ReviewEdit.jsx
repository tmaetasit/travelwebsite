import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ReviewEdit.css";

const API_BASE = import.meta.env?.VITE_API_URL || "http://localhost:7001";

const ReviewEdit = () => {
  const { reviewId: rawId } = useParams();
  // กันกรณีหลุดมาพร้อมคอลอน เช่น "13:1"
  const reviewId = String(rawId).split(":")[0];
  const navigate = useNavigate();

  const [review, setReview] = useState({
    title: "",
    country: "",
    content: "",
    rating: 1,
  });

  const [allTitles] = useState([
    "Jungfrau",
    "Lake Geneva",
    "Lucerne",
    "Eiffel Tower",
    "Versailles",
    "French Riviera",
    "Fuji",
    "Fushimi Inari Shrine",
    "Tokyo Disneyland",
  ]);

  const [countries] = useState(["Switzerland", "France", "Japan"]);
  const [ratings] = useState([1, 2, 3, 4, 5]);

  useEffect(() => {
    const fetchReview = async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/reviews/${reviewId}`);
        // backend คืน field: country, title, content, rating
        setReview({
          title: data.title ?? "",
          country: data.country ?? "",
          content: data.content ?? "",
          rating: Number(data.rating ?? 1),
        });
      } catch (error) {
        console.error("Failed to fetch review:", error);
        alert("Failed to load the review.");
      }
    };

    fetchReview();
  }, [reviewId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setReview((prev) => ({
      ...prev,
      [name]: name === "rating" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // ส่งเฉพาะฟิลด์ที่ backend ต้องการ
      await axios.put(`${API_BASE}/reviews/${reviewId}`, {
        country: review.country,
        title: review.title,
        content: review.content,
        rating: Number(review.rating),
      });
      alert("Review updated successfully");
      navigate("/ReviewList");
    } catch (error) {
      console.error("Failed to update review:", error);
      alert("Failed to update review.");
    }
  };

  return (
    <div className="review-edit-container">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="country">Country</label>
          <select
            id="country"
            name="country"
            value={review.country}
            onChange={handleChange}
            required
          >
            <option value="" disabled>
              Select country
            </option>
            {countries.map((country, index) => (
              <option key={index} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="title">Title</label>
          <select
            id="title"
            name="title"
            value={review.title}
            onChange={handleChange}
            required
          >
            <option value="" disabled>
              Select title
            </option>
            {allTitles.map((title, index) => (
              <option key={index} value={title}>
                {title}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="rating">Rating</label>
          <select
            id="rating"
            name="rating"
            value={review.rating}
            onChange={handleChange}
            required
          >
            {ratings.map((rating, index) => (
              <option key={index} value={rating}>
                {rating}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            name="content"
            value={review.content}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Update Review
        </button>
      </form>
    </div>
  );
};

export default ReviewEdit;