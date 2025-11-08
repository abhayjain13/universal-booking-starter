'use client';

import BookingFlow from '../../components/BookingFlow';
import { BookingProvider } from '../BookingContext';

export default function BookingClient({ config, children }) {
  return (
    <BookingProvider config={config}>
      {children}
      <BookingFlow />
    </BookingProvider>
  );
}

