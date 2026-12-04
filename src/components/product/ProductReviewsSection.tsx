"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AppProviders";

interface ReviewItem {
  _id: string;
  rating: number;
  title?: string;
  comment: string;
  createdAt: string;
  userName?: string;
  isApproved?: boolean;
}

interface ProductReviewsSectionProps {
  productId: string;
  initialReviews: ReviewItem[];
}

export function ProductReviewsSection({
  productId,
  initialReviews,
}: ProductReviewsSectionProps) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to write a review.");
      return;
    }
    if (comment.trim().length < 5) {
      toast.error("Review comment must be at least 5 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating,
          title: title.trim() || undefined,
          comment: comment.trim(),
        }),
      });

      const json = await res.json();
      if (res.ok) {
        toast.success("Review submitted successfully!");
        setShowForm(false);
        setTitle("");
        setComment("");
        setRating(5);
        if (json.data?.review) {
          const newReview: ReviewItem = {
            _id: json.data.review._id,
            rating: json.data.review.rating,
            title: json.data.review.title,
            comment: json.data.review.comment,
            createdAt: json.data.review.createdAt || new Date().toISOString(),
            userName: user.name || "Customer",
            isApproved: true,
          };
          setReviews((prev) => [newReview, ...prev]);
        }
      } else {
        toast.error(json.error || "Failed to submit review.");
      }
    } catch {
      toast.error("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-20 pt-14 border-t border-stone-200">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h2 className="font-serif text-2xl font-medium text-stone-900">
            Customer Reviews ({reviews.length})
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Verified buyer feedback from customers who received this piece
          </p>
        </div>

        {!showForm && (
          <Button
            variant="outline"
            onClick={() => {
              if (!user) {
                toast.error("Please sign in to leave a review.");
              } else {
                setShowForm(true);
              }
            }}
          >
            Write a Review
          </Button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-stone-200 p-6 mb-10 max-w-2xl space-y-4"
        >
          <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">
            Leave Your Feedback
          </h3>

          <div>
            <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1.5">
              Rating
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="p-1 focus:outline-none"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= (hoverRating || rating)
                        ? "text-stone-900 fill-stone-900"
                        : "text-stone-300"
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs text-stone-500 ml-2">
                {rating} / 5 Stars
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1.5">
              Review Title (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Exceptional fabric quality and drape"
              className="w-full border border-stone-200 px-3.5 py-2 text-sm focus:outline-none focus:border-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1.5">
              Comment *
            </label>
            <textarea
              required
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell other shoppers how this fits, feels, and washes..."
              className="w-full border border-stone-200 px-3.5 py-2 text-sm focus:outline-none focus:border-stone-900 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Review"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {reviews.length === 0 ? (
        <div className="text-center py-12 bg-white border border-stone-200 p-8">
          <p className="text-sm font-medium text-stone-900">No reviews yet</p>
          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
            Purchased this item? Be the first verified customer to share your thoughts once your order is delivered.
          </p>
          {!user && (
            <Link
              href="/login"
              className="inline-block mt-4 text-xs font-semibold uppercase tracking-wider text-stone-900 underline underline-offset-4"
            >
              Sign in to write a review
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((review) => (
            <div
              key={review._id}
              className="bg-white border border-stone-200 p-6 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-stone-900">
                    {review.userName || "Customer"}
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {new Date(review.createdAt).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className={`text-sm ${
                        i < review.rating ? "text-stone-900" : "text-stone-200"
                      }`}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
              {review.title && (
                <p className="text-sm font-semibold text-stone-900">
                  {review.title}
                </p>
              )}
              <p className="text-sm text-stone-600 leading-relaxed">
                {review.comment}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
