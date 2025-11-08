'use client';

import { useBooking } from '../../containers/BookingContext';
import styles from './styles.module.scss';

export default function ProviderSelector() {
  const { config, state, updateState } = useBooking();
  const { resources, copy } = config;
  const isSalon = config.vertical === 'salon';

  const providers = resources.filter((r) => r.kind === 'provider');

  if (providers.length === 0) {
    return null;
  }

  return (
    <div className={styles.providerSelector}>
      {!isSalon && <h2>{copy.providersLabel || 'Choose your provider'}</h2>}
      <div className={styles.providers}>
        {providers.map((provider) => (
          <button
            key={provider.id}
            className={`${styles.providerCard} ${state.providerId === provider.id ? styles.selected : ''}`}
            onClick={() => updateState({ providerId: provider.id })}
          >
            <div className={styles.providerName}>{provider.name}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

