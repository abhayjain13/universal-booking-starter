'use client';

import { useEffect, useState } from 'react';
import { useBooking } from '../../containers/BookingContext';
import { getAvailability } from '../../utils/api-client';
import { formatTimeShort, formatDateShort } from '../../utils/date';
import styles from './styles.module.scss';

export default function TimeSlotSelector() {
  const { config, state, updateState } = useBooking();
  const { copy, slotIntervalMinutes = 15 } = config;
  const isSalon = config.vertical === 'salon';
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch slots when both service and provider are selected
  useEffect(() => {
    if (!state.serviceId || !state.providerId) return;

    const fetchSlots = async () => {
      setLoading(true);
      setError(null);
      try {
        const start = new Date();
        start.setHours(9, 0, 0, 0);
        const end = new Date(start);
        end.setDate(end.getDate() + 7);

        const data = await getAvailability({
          serviceId: state.serviceId,
          providerId: state.providerId,
          start: start.toISOString(),
          end: end.toISOString(),
        });
        setSlots(data.slots);
      } catch (e) {
        setError(e?.message || 'Failed to load time slots');
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();
  }, [state.serviceId, state.providerId]);

  // UI helpers via shared utils
  const formatTime = (d) => formatTimeShort(d);
  const formatDate = (d) => formatDateShort(d);

  // Group slots by calendar day for a compact layout
  const groupSlotsByDate = () => {
    const grouped = {};
    slots.forEach((slot) => {
      const date = new Date(slot.start).toISOString().split('T')[0];
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(slot);
    });
    return grouped;
  };

  if (loading) {
    return <div className={styles.loading}>Loading available time slots...</div>;
  }

  if (error) {
    return (
      <div className={styles.error}>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  const groupedSlots = groupSlotsByDate();

  return (
    <div className={styles.timeSlotSelector}>
      {!isSalon && <h2>{copy.timeLabel || 'Pick a time'}</h2>}
      <div className={styles.slotsContainer}>
        {Object.entries(groupedSlots).map(([date, dateSlots]) => (
          <div key={date} className={styles.dateGroup}>
            <h3 className={styles.dateHeader}>{formatDate(dateSlots[0].start)}</h3>
            <div className={styles.slots}>
              {dateSlots.map((slot) => (
                <button
                  key={slot.start}
                  className={`${styles.slot} ${!slot.available ? styles.unavailable : ''} ${state.timeSlot?.start === slot.start ? styles.selected : ''}`}
                  onClick={() => {
                    if (slot.available) {
                      updateState({
                        timeSlot: {
                          start: slot.start,
                          end: slot.end,
                          capacityRemaining: slot.capacityRemaining,
                        },
                      });
                    }
                  }}
                  disabled={!slot.available}
                >
                  {formatTime(slot.start)}
                  {slot.capacityRemaining > 0 && slot.available && (
                    <span className={styles.capacity}>{slot.capacityRemaining} left</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

