'use client';

import { useBooking } from '../../containers/BookingContext';
import styles from './styles.module.scss';

export default function ServiceSelector() {
  const { config, state, updateState } = useBooking();
  const { catalog, copy } = config;
  const isSalon = config.vertical === 'salon';

  return (
    <div className={styles.serviceSelector}>
      {!isSalon && <h2>{copy.servicesLabel || 'Choose a service'}</h2>}
      <div className={styles.services}>
        {catalog
          .filter((item) => item.type === 'service')
          .map((service) => (
            <button
              key={service.id}
              className={`${styles.serviceCard} ${state.serviceId === service.id ? styles.selected : ''}`}
              onClick={() => updateState({ serviceId: service.id })}
            >
              <div className={styles.serviceName}>{service.name}</div>
              {service.durationMinutes && (
                <div className={styles.serviceDuration}>
                  {service.durationMinutes} minutes
                </div>
              )}
              {service.price && (
                <div className={styles.servicePrice}>${service.price}</div>
              )}
            </button>
          ))}
      </div>
    </div>
  );
}

