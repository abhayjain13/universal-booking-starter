// Booking storage utilities using localStorage

const BOOKINGS_KEY = 'user_bookings';

// Get all bookings for a user
export function getUserBookings(userId) {
  if (typeof window === 'undefined') return [];
  try {
    const allBookings = localStorage.getItem(BOOKINGS_KEY);
    const bookings = allBookings ? JSON.parse(allBookings) : {};
    return bookings[userId] || [];
  } catch {
    return [];
  }
}

// Save a booking for a user
export function saveBooking(userId, booking) {
  if (typeof window === 'undefined') return;
  try {
    const allBookings = localStorage.getItem(BOOKINGS_KEY);
    const bookings = allBookings ? JSON.parse(allBookings) : {};
    
    if (!bookings[userId]) {
      bookings[userId] = [];
    }
    
    // Add booking with timestamp and ID
    const newBooking = {
      id: `booking_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      ...booking,
      createdAt: new Date().toISOString(),
    };
    
    bookings[userId].unshift(newBooking); // Add to beginning (newest first)
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
    
    return newBooking;
  } catch (error) {
    console.error('Failed to save booking:', error);
    throw error;
  }
}

// Delete a booking
export function deleteBooking(userId, bookingId) {
  if (typeof window === 'undefined') return false;
  try {
    const allBookings = localStorage.getItem(BOOKINGS_KEY);
    const bookings = allBookings ? JSON.parse(allBookings) : {};
    
    if (bookings[userId]) {
      bookings[userId] = bookings[userId].filter(b => b.id !== bookingId);
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Failed to delete booking:', error);
    return false;
  }
}

// Check if user has already booked the same slot
export function hasDuplicateBooking(userId, bookingSelection) {
  if (typeof window === 'undefined' || !userId) return false;
  try {
    const userBookings = getUserBookings(userId);
    
    // Check each existing booking for duplicates
    return userBookings.some((booking) => {
      const existing = booking.selection || {};
      const newBooking = bookingSelection || {};
      
      // For time-based bookings (salon appointments)
      if (newBooking.timeSlot && existing.timeSlot) {
        return (
          existing.serviceId === newBooking.serviceId &&
          existing.providerId === newBooking.providerId &&
          existing.timeSlot.start === newBooking.timeSlot.start
        );
      }
      
      // For session-based bookings (classes)
      if (newBooking.sessionId && existing.sessionId) {
        return (
          existing.classId === newBooking.classId &&
          existing.sessionId === newBooking.sessionId
        );
      }
      
      // For date range bookings (rentals)
      if (newBooking.dateRange && existing.dateRange && newBooking.itemId) {
        return (
          existing.itemId === newBooking.itemId &&
          existing.dateRange.startDate === newBooking.dateRange.startDate &&
          existing.dateRange.endDate === newBooking.dateRange.endDate
        );
      }
      
      return false;
    });
  } catch (error) {
    console.error('Failed to check duplicate booking:', error);
    return false;
  }
}

