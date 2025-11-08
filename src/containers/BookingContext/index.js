'use client';

import { createContext, useContext, useState } from 'react';

const BookingContext = createContext(undefined);

export function BookingProvider({
  config,
  children,
}) {
  const [state, setState] = useState({});
  const [bookingResult, setBookingResult] = useState(null);

  const updateState = (updates) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const resetState = () => {
    setState({});
    setBookingResult(null);
  };

  return (
    <BookingContext.Provider value={{ config, state, updateState, resetState, bookingResult, setBookingResult }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return context;
}

