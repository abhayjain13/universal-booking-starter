'use client';

import { useEffect, useState } from 'react';
import { useBooking } from '../../containers/BookingContext';
import { getInventory } from '../../utils/api-client';
import styles from './styles.module.scss';

export default function ItemSelector() {
  const { config, state, updateState } = useBooking();
  const { catalog } = config;
  const [inventory, setInventory] = useState({});
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!state.dateRange?.startDate || !state.dateRange?.endDate) return;

    const fetchInventory = async (itemId) => {
      setLoading((prev) => ({ ...prev, [itemId]: true }));
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[itemId];
        return newErrors;
      });

      try {
        const data = await getInventory({
          itemId,
          startDate: state.dateRange.startDate,
          endDate: state.dateRange.endDate,
        });
        setInventory((prev) => ({ ...prev, [itemId]: data.inventory }));
      } catch (e) {
        setErrors((prev) => ({ ...prev, [itemId]: e?.message || 'Failed to load inventory' }));
      } finally {
        setLoading((prev) => ({ ...prev, [itemId]: false }));
      }
    };

    catalog
      .filter((item) => item.type === 'rental')
      .forEach((item) => {
        fetchInventory(item.id);
      });
  }, [state.dateRange, catalog]);

  const getMinAvailability = (itemId) => {
    const itemInventory = inventory[itemId] || [];
    if (itemInventory.length === 0) return 0;
    return Math.min(...itemInventory.map((day) => day.availableCount));
  };

  const items = catalog.filter((item) => item.type === 'rental');

  return (
    <div className={styles.itemSelector}>
      <h2>Select a property</h2>
      <div className={styles.items}>
        {items.map((item) => {
          const minAvailability = getMinAvailability(item.id);
          const isLoading = loading[item.id];
          const error = errors[item.id];
          const isAvailable = minAvailability > 0;

          return (
            <button
              key={item.id}
              className={`${styles.itemCard} ${!isAvailable ? styles.unavailable : ''} ${state.itemId === item.id ? styles.selected : ''}`}
              onClick={() => {
                if (isAvailable && !isLoading && !error) {
                  updateState({ itemId: item.id });
                }
              }}
              disabled={!isAvailable || isLoading}
            >
              <div className={styles.itemName}>{item.name}</div>
              {item.pricePerNight && (
                <div className={styles.itemPrice}>${item.pricePerNight}/night</div>
              )}
              {isLoading && <div className={styles.loading}>Loading...</div>}
              {error && <div className={styles.error}>{error}</div>}
              {!isLoading && !error && (
                <div className={styles.availability}>
                  {isAvailable ? (
                    <>
                      <span className={styles.availableCount}>{minAvailability}</span>
                      <span className={styles.availableLabel}>available</span>
                    </>
                  ) : (
                    <span className={styles.unavailableLabel}>Unavailable</span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

