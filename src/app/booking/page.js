import { Suspense } from 'react';
import { getConfig } from '../../utils/api-client';
import BookingClient from '../../containers/BookingClient';
import BookingHeader from '../../components/ui/BookingHeader';
import styles from './page.module.scss';

export default async function BookingPage({ searchParams }) {
  const vertical = searchParams.vertical || 'salon';
  let config;
  let error = null;

  try {
    config = await getConfig(vertical);
  } catch (e) {
    error = e?.message || 'Failed to load configuration';
  }

  if (error || !config) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <h2>Error loading booking</h2>
          <p>{error || 'Configuration not found'}</p>
          <a href="/">Return home</a>
        </div>
      </div>
    );
  }

  // Helper function to convert hex to RGB
  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  };

  // Helper function to lighten/darken a color
  const adjustColor = (hex, amount) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return hex;
    const r = Math.max(0, Math.min(255, rgb.r + amount));
    const g = Math.max(0, Math.min(255, rgb.g + amount));
    const b = Math.max(0, Math.min(255, rgb.b + amount));
    return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
  };

  // Helper to create accent color by adjusting hue slightly
  const createAccent = (hex) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return hex;
    // Create a slightly lighter and more saturated version
    const r = Math.min(255, Math.floor(rgb.r * 1.1));
    const g = Math.min(255, Math.floor(rgb.g * 1.1));
    const b = Math.min(255, Math.floor(rgb.b * 1.1));
    return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
  };

  // Extract branding colors from config
  const primary = config.branding?.theme?.primary || '#6E56CF';
  const background = config.branding?.theme?.background || '#ffffff';
  const text = config.branding?.theme?.text || '#111827';
  
  const primaryRgb = hexToRgb(primary);
  const primaryHover = adjustColor(primary, -20);
  const primaryLight = primaryRgb 
    ? `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.1)`
    : 'rgba(139, 154, 142, 0.1)';
  const accent = createAccent(primary);
  
  // Calculate background-alt: use a slightly lighter/darker version of the background
  const backgroundAlt = background === '#ffffff' || background === '#FFFFFF' 
    ? '#faf9f7' 
    : adjustColor(background, 5);
  
  const textRgb = hexToRgb(text);
  const textSecondary = textRgb
    ? `rgba(${textRgb.r}, ${textRgb.g}, ${textRgb.b}, 0.65)`
    : '#7a7e80';
  const border = primaryRgb
    ? `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.15)`
    : 'rgba(139, 154, 142, 0.15)';
  const borderLight = primaryRgb
    ? `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.08)`
    : 'rgba(139, 154, 142, 0.08)';

  // Inject comprehensive theme CSS variables from branding config
  const themeStyle = {
    '--primary': primary,
    '--primary-hover': primaryHover,
    '--primary-light': primaryLight,
    '--accent': accent,
    '--background': background,
    '--background-alt': backgroundAlt,
    '--text': text,
    '--text-secondary': textSecondary,
    '--border': border,
    '--border-light': borderLight,
  };

  return (
    <div className={styles.bookingPage} style={themeStyle}>
      <div className={styles.container}>
        <Suspense fallback={<div className={styles.loading}>Loading...</div>}>
          <BookingClient config={config}>
            <BookingHeader config={config} />
          </BookingClient>
        </Suspense>
      </div>
    </div>
  );
}

