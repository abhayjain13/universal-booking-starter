'use client';

import styles from './page.module.scss';
import CardLink from '../components/ui/CardLink';

const bookingOptions = [
  {
    id: 'salon',
    icon: '✂️',
    title: 'Salon',
    subtitle: 'Book appointments',
    href: '/booking?vertical=salon',
  },
  {
    id: 'class',
    icon: '📚',
    title: 'Classes',
    subtitle: 'Join sessions',
    href: '/booking?vertical=class',
  },
  {
    id: 'rental',
    icon: '🏠',
    title: 'Rentals',
    subtitle: 'Reserve items',
    href: '/booking?vertical=rental',
  },
];

export default function Home() {
  return (
    <div className={styles.home}>
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.subtitle}>
            Choose a service to get started
          </p>
        </div>
        <div className={styles.options}>
          {bookingOptions.map((o) => (
            <CardLink key={o.id} href={o.href} icon={o.icon} title={o.title} subtitle={o.subtitle} />
          ))}
        </div>
      </div>
    </div>
  );
}

