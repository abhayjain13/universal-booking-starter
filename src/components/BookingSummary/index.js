"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useBooking } from "../../containers/BookingContext";
import { useAuth } from "../../containers/AuthContext";
import { submitBooking } from "../../utils/api-client";
import { saveBooking, hasDuplicateBooking } from "../../utils/bookings";
import styles from "./styles.module.scss";

export default function BookingSummary() {
  const { config, state, bookingResult, setBookingResult } = useBooking();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Build redirect URL with current query parameters
  const getRedirectUrl = () => {
    const vertical = searchParams.get("vertical") || "salon";
    return `/booking?vertical=${vertical}`;
  };

  // Redirect to login if user is not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      const redirectUrl = getRedirectUrl();
      router.push(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    // Check if user is logged in
    if (!user) {
      setError("Please login to confirm your booking");
      setSubmitting(false);
      const redirectUrl = getRedirectUrl();
      router.push(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
      return;
    }

    // Check for duplicate booking
    if (hasDuplicateBooking(user.id, state)) {
      setError(
        "You have already booked this slot. Please select a different time or service."
      );
      setSubmitting(false);
      return;
    }

    try {
      const payload = {
        vertical: config.vertical,
        selection: state,
        capacityRemaining: state.timeSlot?.capacityRemaining || 1,
      };

      // Submit booking to API
      const result = await submitBooking(payload);

      // Save booking to localStorage
      try {
        // Get human-readable names from config
        const serviceName = config.catalog?.find(
          (item) => item.id === state.serviceId
        )?.name;
        const providerName = config.resources?.find(
          (r) => r.id === state.providerId
        )?.name;
        const itemName = config.catalog?.find(
          (item) => item.id === state.itemId
        )?.name;

        saveBooking(user.id, {
          ...result,
          vertical: config.vertical,
          selection: {
            ...state,
            // Add readable names for display
            serviceName,
            providerName,
            itemName,
          },
          config: {
            branding: config.branding,
            catalog: config.catalog,
            resources: config.resources,
          },
        });
      } catch (saveError) {
        console.error("Failed to save booking locally:", saveError);
        // Continue even if local save fails
      }

      setBookingResult(result);
    } catch (e) {
      setError(e?.message || "Failed to submit booking");
    } finally {
      setSubmitting(false);
    }
  };

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className={styles.summary}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  // Don't render form if user is not logged in (will redirect)
  if (!user) {
    return null;
  }

  if (bookingResult) {
    const isSuccess = bookingResult.status === "confirmed";

    return (
      <div className={styles.result}>
        <div className={isSuccess ? styles.success : styles.failure}>
          {/* Success Icon with Animation */}
          {isSuccess && (
            <div className={styles.iconContainer}>
              <div className={styles.checkmarkCircle}>
                <svg className={styles.checkmark} viewBox="0 0 52 52">
                  <circle
                    className={styles.checkmarkCircleBg}
                    cx="26"
                    cy="26"
                    r="25"
                    fill="none"
                  />
                  <path
                    className={styles.checkmarkCheck}
                    fill="none"
                    d="M14.1 27.2l7.1 7.2 16.7-16.8"
                  />
                </svg>
              </div>
            </div>
          )}

          {/* Failure Icon */}
          {!isSuccess && (
            <div className={styles.iconContainer}>
              <div className={styles.errorIcon}>
                <svg viewBox="0 0 52 52">
                  <circle
                    cx="26"
                    cy="26"
                    r="25"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    d="M16 16 36 36 M36 16 16 36"
                  />
                </svg>
              </div>
            </div>
          )}

          <h2 className={styles.title}>
            {isSuccess ? "Booking Confirmed!" : "Booking Rejected"}
          </h2>

          <p className={styles.message}>
            {isSuccess
              ? "Your booking has been successfully confirmed. We look forward to serving you!"
              : "Unfortunately, your booking could not be processed. Please try again."}
          </p>

          <div className={styles.bookingInfo}>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Booking ID</span>
              <span className={styles.infoValue}>
                {bookingResult.bookingId}
              </span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Status</span>
              <span
                className={`${styles.statusBadge} ${
                  styles[bookingResult.status]
                }`}
              >
                {bookingResult.status}
              </span>
            </div>
          </div>

          <div className={styles.actions}>
            {user && isSuccess && (
              <button
                onClick={() => router.push("/bookings")}
                className={`${styles.button} ${styles.primary}`}
              >
                View My Bookings
              </button>
            )}
            <button
              onClick={() => router.push("/")}
              className={`${styles.button} ${
                isSuccess ? styles.secondary : styles.primary
              }`}
            >
              {isSuccess ? "Book Another" : "Try Again"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.summary}>
      <h2>Review Your Booking</h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.details}>
          {state.serviceId && (
            <div className={styles.detail}>
              <span className={styles.label}>Service:</span>
              <span className={styles.value}>
                {
                  config.catalog.find((item) => item.id === state.serviceId)
                    ?.name
                }
              </span>
            </div>
          )}
          {state.providerId && (
            <div className={styles.detail}>
              <span className={styles.label}>Provider:</span>
              <span className={styles.value}>
                {config.resources.find((r) => r.id === state.providerId)?.name}
              </span>
            </div>
          )}
          {state.timeSlot && (
            <div className={styles.detail}>
              <span className={styles.label}>Time:</span>
              <span className={styles.value}>
                {new Date(state.timeSlot.start).toLocaleString()}
              </span>
            </div>
          )}
          {state.sessionId && state.session && (
            <div className={styles.detail}>
              <span className={styles.label}>Session:</span>
              <span className={styles.value}>
                {new Date(state.session.start).toLocaleString()}
              </span>
            </div>
          )}
          {state.dateRange && (
            <div className={styles.detail}>
              <span className={styles.label}>Dates:</span>
              <span className={styles.value}>
                {state.dateRange.startDate} to {state.dateRange.endDate}
              </span>
            </div>
          )}
          {state.itemId && (
            <div className={styles.detail}>
              <span className={styles.label}>Item:</span>
              <span className={styles.value}>
                {config.catalog.find((item) => item.id === state.itemId)?.name}
              </span>
            </div>
          )}
        </div>

        {error ? (
          <div className={styles.error}>
            <p>{error}</p>
            <button type="button" onClick={() => setError(null)}>
              Dismiss
            </button>
          </div>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className={styles.submitButton}
          >
            {submitting
              ? "Submitting..."
              : config.copy.cta || "Confirm Booking"}
          </button>
        )}
      </form>
    </div>
  );
}
