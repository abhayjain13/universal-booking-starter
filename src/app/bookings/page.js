'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../containers/AuthContext';
import { getUserBookings, deleteBooking } from '../../utils/bookings';
import { formatDateShort, formatDateTimeParts } from '../../utils/date';
import styles from './page.module.scss';
import Link from 'next/link';

export default function BookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
        return;
      }
      
      // Load user's bookings
      const userBookings = getUserBookings(user.id);
      setBookings(userBookings);
      setLoading(false);
    }
  }, [user, authLoading, router]);

  const handleDelete = (bookingId) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      const success = deleteBooking(user.id, bookingId);
      if (success) {
        setBookings(bookings.filter(b => b.id !== bookingId));
      }
    }
  };

  if (authLoading || loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>My Bookings</h1>
        <p className={styles.subtitle}>View and manage your bookings</p>
      </div>

      {bookings.length === 0 ? (
        <div className={styles.empty}>
          <p>You don't have any bookings yet.</p>
          <Link href="/" className={styles.cta}>Make a Booking</Link>
        </div>
      ) : (
        <div className={styles.bookings}>
          {bookings.map((booking) => (
            <div key={booking.id} className={styles.bookingCard}>
              <div className={styles.bookingHeader}>
                <div>
                  <h3>{booking.config?.branding?.name || booking.vertical}</h3>
                  <p className={styles.bookingId}>ID: {booking.bookingId}</p>
                </div>
                <span className={`${styles.status} ${styles[booking.status]}`}>
                  {booking.status}
                </span>
              </div>

              <div className={styles.bookingDetails}>
                {booking.selection?.serviceName && (
                  <div className={styles.detail}>
                    <span className={styles.label}>Service:</span>
                    <span>{booking.selection.serviceName}</span>
                  </div>
                )}
                {booking.selection?.providerName && (
                  <div className={styles.detail}>
                    <span className={styles.label}>Provider:</span>
                    <span>{booking.selection.providerName}</span>
                  </div>
                )}
                {booking.selection?.timeSlot && (
                  <div className={styles.detail}>
                    <span className={styles.label}>Time:</span>
                    <span>{new Date(booking.selection.timeSlot.start).toLocaleString()}</span>
                  </div>
                )}
                {booking.selection?.sessionId && booking.selection?.session && (
                  <div className={styles.detail}>
                    <span className={styles.label}>Session:</span>
                    <span>{new Date(booking.selection.session.start).toLocaleString()}</span>
                  </div>
                )}
                {booking.selection?.dateRange && (
                  <div className={styles.detail}>
                    <span className={styles.label}>Dates:</span>
                    <span>
                      {booking.selection.dateRange.startDate} to {booking.selection.dateRange.endDate}
                    </span>
                  </div>
                )}
                {booking.selection?.itemName && (
                  <div className={styles.detail}>
                    <span className={styles.label}>Item:</span>
                    <span>{booking.selection.itemName}</span>
                  </div>
                )}
                <div className={styles.detail}>
                  <span className={styles.label}>Booked on:</span>
                  <span>{formatDateShort(booking.createdAt)}</span>
                </div>
              </div>

              <div className={styles.bookingActions}>
                <button
                  onClick={() => handleDelete(booking.id)}
                  className={styles.deleteBtn}
                >
                  Cancel Booking
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

