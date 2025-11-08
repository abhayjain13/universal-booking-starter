"use client";

import { Suspense } from "react";
import { useBooking } from "../../containers/BookingContext";
import ServiceSelector from "../ServiceSelector";
import ProviderSelector from "../ProviderSelector";
import TimeSlotSelector from "../TimeSlotSelector";
import SessionSelector from "../SessionSelector";
import DateRangeSelector from "../DateRangeSelector";
import ItemSelector from "../ItemSelector";
import BookingSummary from "../BookingSummary";
import styles from "./styles.module.scss";

export default function BookingFlow() {
  const { config, state } = useBooking();
  const { flow, variant } = config.layout;
  const isSalon = config.vertical === 'salon';

  // Determine the current step index from config-driven flow
  // Note: order matters; first unmet requirement determines current step
  const getCurrentStep = () => {
    for (let i = 0; i < flow.length; i++) {
      const step = flow[i];
      if (step === "service" && !state.serviceId) return i;
      if (step === "provider" && !state.providerId) return i;
      if (step === "session" && !state.sessionId) return i;
      if (step === "dateRange" && !state.dateRange) return i;
      if (step === "item" && !state.itemId) return i;
      if (step === "timeslot" && !state.timeSlot) return i;
    }
    return flow.length; // All steps complete, show summary
  };

  const currentStep = getCurrentStep();

  // Renders the step component when active or completed (for list/split variants)
  const renderStep = (step, index) => {
    const isActive = index === currentStep;
    const isCompleted = index < currentStep;

    if (!isActive && !isCompleted) return null;

    switch (step) {
      case "service":
        return <ServiceSelector key={step} />;
      case "provider":
        return <ProviderSelector key={step} />;
      case "timeslot":
        return <TimeSlotSelector key={step} />;
      case "session":
        return <SessionSelector key={step} />;
      case "dateRange":
        return <DateRangeSelector key={step} />;
      case "item":
        return <ItemSelector key={step} />;
      default:
        return null;
    }
  };

  if (currentStep === flow.length) {
    return (
      <Suspense fallback={<div className={styles.loading}>Loading...</div>}>
        <BookingSummary />
      </Suspense>
    );
  }

  const effectiveVariant = isSalon ? 'simple' : variant;

  if (effectiveVariant === "tabs") {
    return (
      <div className={styles.tabsLayout}>
        <div className={styles.tabs}>
          {flow.map((step, index) => (
            <div
              key={step}
              className={`${styles.tab} ${
                index === currentStep ? styles.active : ""
              } ${index < currentStep ? styles.completed : ""}`}
            >
              {config.copy[`${step}Label`] || step}
            </div>
          ))}
        </div>
        <div className={styles.tabContent}>
          {renderStep(flow[currentStep], currentStep)}
        </div>
      </div>
    );
  }

  if (effectiveVariant === "list") {
    return (
      <div className={styles.listLayout}>
        {flow.map((step, index) => (
          <div key={step} className={styles.listItem}>
            {renderStep(step, index)}
          </div>
        ))}
      </div>
    );
  }

  if (effectiveVariant === "split") {
    return (
      <div className={styles.splitLayout}>
        <div className={styles.splitLeft}>
          {flow.map((step, index) => (
            <div key={step} className={styles.splitItem}>
              {renderStep(step, index)}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default: simple flow
  return (
    <div className={styles.simpleLayout}>
      {renderStep(flow[currentStep], currentStep)}
    </div>
  );
}
