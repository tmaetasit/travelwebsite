import React, { useState, useEffect } from "react";
import { FaStar } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./ReviewAdd.css";

const ReviewAdd = () => {
  const [reviewText, setReviewText] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [locations, setLocations] = useState([]);
  const [rating, setRating] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();
  const { reviewId } = useParams();

  const countryLocations = {
    Switzerland: ["Jungfrau", "Lake Geneva", "Lucerne"],
    France: ["Eiffel Tower", "Versailles", "French Riviera"],
    Japan: ["Fuji", "Fushimi Inari", "Tokyo Disneyland"],
  };

  useEffect(() => {
    console.log(reviewId);
    if (reviewId) {
      const fetchReview = async () => {
        try {
          const response = await axios.get(
            `http://localhost:7001/reviews/${reviewId}`
          );
          const review = response.data;
          setSelectedCountry(review.country);
          setSelectedLocation(review.location);
          setRating(review.rating);
          setReviewText(review.reviewText);
        } catch (error) {
          console.error("Failed to fetch review for editing", error);
        }
      };
      fetchReview();
    }
  }, [reviewId]);

  const handleCountryChange = (e) => {
    const selected = e.target.value;
    setSelectedCountry(selected);
    setLocations(countryLocations[selected] || []);
    setSelectedLocation("");
  };

  const handleRating = (index) => {
    setRating(index + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!selectedCountry || !selectedLocation || !rating || !reviewText) {
      setErrorMessage("Please complete all fields before submitting.");
      return;
    }

    const reviewData = {
      user_id: 2, // สมมติเป็น user ID
      country: selectedCountry,
      title: selectedLocation,
      content: reviewText,
      rating,
      created_at: new Date().toISOString(), // เพิ่ม timestamp
      updated_at: new Date().toISOString(),
    };
    console.log(reviewData);
    try {
      if (reviewId) {
        await axios.put(
          `http://localhost:7001/reviews/${reviewId}`,
          reviewData
        );
        alert("Review updated successfully");
      } else {
        await axios.post("http://localhost:7001/reviews", reviewData);
        alert("Review added successfully");
      }
      navigate("/ReviewList");
    } catch (error) {
      console.log(error);
      setErrorMessage("Failed to submit the review. Please try again.");
    }
  };

  const handleSaveDraft = () => {
    const draft = {
      selectedCountry,
      selectedLocation,
      rating,
      reviewText,
    };
    localStorage.setItem("reviewDraft", JSON.stringify(draft));
    alert("Draft saved successfully!");
  };

  return (
    <div className="container mt-5 pt-5" style={{ maxWidth: "900px" }}>
      <div className="border p-4 rounded">
        <form onSubmit={handleSubmit}>
          <div className="form-group mb-3">
            <label htmlFor="country" className="form-label">
              Country
            </label>
            <select
              id="country"
              className="form-control"
              value={selectedCountry}
              onChange={handleCountryChange}
            >
              <option value="">Select a Country</option>
              {Object.keys(countryLocations).map((country, index) => (
                <option key={index} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </div>

          {selectedCountry && (
            <div className="form-group mb-3">
              <label htmlFor="location" className="form-label">
                Location
              </label>
              <select
                id="location"
                className="form-control"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
              >
                <option value="">Select a Location</option>
                {locations.map((location, index) => (
                  <option key={index} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group mb-3">
            <label className="form-label">Rating</label>
            <div className="star-rating">
              {[...Array(5)].map((_, index) => (
                <FaStar
                  key={index}
                  className={`star ${
                    rating > index ? "text-warning" : "text-muted"
                  }`}
                  onClick={() => handleRating(index)}
                  style={{ cursor: "pointer" }}
                />
              ))}
            </div>
          </div>

          <div className="form-group mb-3">
            <label htmlFor="reviewText" className="form-label">
              Review
            </label>
            <textarea
              id="reviewText"
              className="form-control"
              rows="4"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Write your review here"
            />
          </div>

          {errorMessage && <p className="text-danger">{errorMessage}</p>}

          <div className="form-group d-flex justify-content-end">
            <button
              type="button"
              className="btn btn-secondary me-2"
              onClick={handleSaveDraft}
            >
              Save Draft
            </button>
            <div>
              <button type="submit" className="btn btn-primary">
                {reviewId ? "Update Review" : "Submit Review"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewAdd;