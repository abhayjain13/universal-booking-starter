'use client';

import { Suspense, useEffect, useState, useRef } from 'react';
import { getConfig } from '../../utils/api-client';
import BookingClient from '../../containers/BookingClient';
import BookingHeader from '../../components/ui/BookingHeader';
import styles from './page.module.scss';

export default function WidgetPage({ searchParams }) {
  const [config, setConfig] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef(null);

  // Send height updates to parent window (for iframe resize)
  useEffect(() => {
    const sendHeight = () => {
      if (containerRef.current && window.parent !== window) {
        const height = containerRef.current.scrollHeight;
        window.parent.postMessage(
          { type: 'ghl-booking-resize', height },
          '*'
        );
      }
    };

    // Send height initially and on resize
    sendHeight();
    const resizeObserver = new ResizeObserver(sendHeight);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Also send on content changes
    const interval = setInterval(sendHeight, 500);

    return () => {
      resizeObserver.disconnect();
      clearInterval(interval);
    };
  }, [config, loading, error]);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        let configPath = searchParams?.config || '/configs/salon.json';
        let configData = null;
        
        // Try to fetch from the provided path first (supports static files in public/configs)
        if (configPath.endsWith('.json')) {
          try {
            // Ensure path starts with /
            if (!configPath.startsWith('/')) {
              configPath = '/' + configPath;
            }
            const response = await fetch(configPath);
            if (response.ok) {
              configData = await response.json();
            }
          } catch (e) {
            // Fall through to API method
          }
        }
        
        // If direct fetch didn't work, extract vertical name and use API
        if (!configData) {
          let vertical = 'salon';
          if (configPath.includes('/')) {
            const parts = configPath.split('/');
            const fileName = parts[parts.length - 1];
            vertical = fileName.replace('.json', '');
          } else if (configPath.endsWith('.json')) {
            vertical = configPath.replace('.json', '');
          } else {
            vertical = configPath;
          }
          
          // Use the API to get config (which reads from src/configs)
          configData = await getConfig(vertical);
        }
        
        setConfig(configData);
      } catch (e) {
        setError(e?.message || 'Failed to load configuration');
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, [searchParams?.config]);

  if (loading) {
    return (
      <div className={styles.widgetContainer}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  if (error || !config) {
    return (
      <div className={styles.widgetContainer}>
        <div className={styles.error}>
          <h2>Error loading booking</h2>
          <p>{error || 'Configuration not found'}</p>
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
    <div ref={containerRef} className={styles.widgetContainer} style={themeStyle}>
      <Suspense fallback={<div className={styles.loading}>Loading...</div>}>
        <BookingClient config={config}>
          <BookingHeader config={config} />
        </BookingClient>
      </Suspense>
    </div>
  );
}

