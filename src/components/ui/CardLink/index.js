import Link from 'next/link';
import styles from './styles.module.scss';

// Generic navigational card with icon, title, subtitle and trailing arrow
export default function CardLink({ href, icon, title, subtitle }) {
  return (
    <Link href={href} className={styles.card}>
      <div className={styles.iconWrapper}>
        <span className={styles.icon}>{icon}</span>
      </div>
      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      <div className={styles.arrow}>→</div>
    </Link>
  );
}


