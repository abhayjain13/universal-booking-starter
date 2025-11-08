// Date/time formatting helpers used across components

export function formatTimeShort(dateString) {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateShort(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTimeParts(dateString) {
  // Returns { date, time } for UI display
  return {
    date: formatDateShort(dateString),
    time: formatTimeShort(dateString),
  };
}


