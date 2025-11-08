'use client';

import { useState } from 'react';
import { useBooking } from '../../containers/BookingContext';
import styles from './styles.module.scss';

export default function DateRangeSelector() {
  const { config, state, updateState } = useBooking();
  const { copy, constraints, policies } = config;
  const [startDate, setStartDate] = useState(
    state.dateRange?.startDate || ''
  );
  const [endDate, setEndDate] = useState(state.dateRange?.endDate || '');

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + constraints.minHorizonDays);
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + constraints.maxHorizonDays);

  const handleStartDateChange = (e) => {
    const newStartDate = e.target.value;
    setStartDate(newStartDate);
    if (newStartDate && endDate && newStartDate >= endDate) {
      // Auto-adjust end date if needed
      const start = new Date(newStartDate);
      start.setDate(start.getDate() + (policies.minNights || 1));
      setEndDate(start.toISOString().split('T')[0]);
    }
    updateState({
      dateRange: {
        startDate: newStartDate,
        endDate: endDate || '',
      },
    });
  };

  const handleEndDateChange = (e) => {
    const newEndDate = e.target.value;
    setEndDate(newEndDate);
    updateState({
      dateRange: {
        startDate,
        endDate: newEndDate,
      },
    });
  };

  return (
    <div className={styles.dateRangeSelector}>
      <h2>{copy.dateRangeLabel || 'Select dates'}</h2>
      <div className={styles.dateInputs}>
        <div className={styles.dateInputGroup}>
          <label htmlFor="startDate">Check-in</label>
          <input
            id="startDate"
            type="date"
            value={startDate}
            min={minDate.toISOString().split('T')[0]}
            max={maxDate.toISOString().split('T')[0]}
            onChange={handleStartDateChange}
            className={styles.dateInput}
          />
        </div>
        <div className={styles.dateInputGroup}>
          <label htmlFor="endDate">Check-out</label>
          <input
            id="endDate"
            type="date"
            value={endDate}
            min={startDate || minDate.toISOString().split('T')[0]}
            max={maxDate.toISOString().split('T')[0]}
            onChange={handleEndDateChange}
            className={styles.dateInput}
            disabled={!startDate}
          />
        </div>
      </div>
      {policies.minNights && policies.maxNights && (
        <p className={styles.nightsInfo}>
          Minimum {policies.minNights} night{policies.minNights > 1 ? 's' : ''}, maximum{' '}
          {policies.maxNights} nights
        </p>
      )}
    </div>
  );
}

