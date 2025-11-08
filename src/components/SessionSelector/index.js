'use client';

import { useEffect, useState } from 'react';
import { useBooking } from '../../containers/BookingContext';
import { getSessions } from '../../utils/api-client';
import { formatDateTimeParts } from '../../utils/date';
import styles from './styles.module.scss';

export default function SessionSelector() {
  const { config, state, updateState } = useBooking();
  const { catalog, copy } = config;
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get first class from catalog if no classId selected
  const classId = state.classId || catalog.find((item) => item.type === 'class')?.id;

  // Load sessions for selected class (or default first class)
  useEffect(() => {
    if (!classId) return;

    const fetchSessions = async () => {
      setLoading(true);
      setError(null);
      try {
        const start = new Date();
        const end = new Date(start);
        end.setDate(end.getDate() + 7);

        const data = await getSessions({
          classId,
          start: start.toISOString(),
          end: end.toISOString(),
        });
        setSessions(data.sessions);
        if (!state.classId && classId) {
          updateState({ classId });
        }
      } catch (e) {
        setError(e?.message || 'Failed to load sessions');
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId]);

  const formatDateTime = (d) => formatDateTimeParts(d);

  if (loading) {
    return <div className={styles.loading}>Loading sessions...</div>;
  }

  if (error) {
    return (
      <div className={styles.error}>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className={styles.sessionSelector}>
      <h2>{copy.sessionLabel || 'Select a session'}</h2>
      <div className={styles.sessions}>
        {sessions.map((session) => {
          const { date, time } = formatDateTime(session.start);
          const seatsLeft = session.seatsTotal - session.seatsBooked;
          const isAvailable = seatsLeft > 0;

          return (
            <button
              key={session.id}
              className={`${styles.sessionCard} ${!isAvailable ? styles.unavailable : ''} ${state.sessionId === session.id ? styles.selected : ''}`}
              onClick={() => {
                if (isAvailable) {
                  updateState({ sessionId: session.id, session });
                }
              }}
              disabled={!isAvailable}
            >
              <div className={styles.sessionDateTime}>
                <div className={styles.sessionDate}>{date}</div>
                <div className={styles.sessionTime}>{time}</div>
              </div>
              <div className={styles.sessionSeats}>
                {isAvailable ? (
                  <>
                    <span className={styles.seatsLeft}>{seatsLeft}</span>
                    <span className={styles.seatsLabel}>{copy.seatsLeftLabel || 'seats left'}</span>
                  </>
                ) : (
                  <span className={styles.full}>Full</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

