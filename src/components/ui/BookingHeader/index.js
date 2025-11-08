"use client";

import { useBooking } from "../../../containers/BookingContext";
import styles from "./styles.module.scss";

export default function BookingHeader({ config }) {
  const { bookingResult } = useBooking();

  return (
    <header className={styles.header}>
      <h1>{config.branding.name}</h1>
    </header>
  );
}
