export function dateKey(date) {
  const two = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function filterHistory(points, period, now = new Date()) {
  if (period === 'all') return points;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  if (period === 'week') {
    start.setDate(start.getDate() - (start.getDay() + 6) % 7);
  } else {
    if (period === 'yesterday') start.setDate(start.getDate() - 1);
    else if (period !== 'today') start.setTime(new Date(period + 'T00:00:00').getTime());
    end.setTime(start.getTime());
    end.setDate(end.getDate() + 1);
  }
  return points.filter(p => {
    const t = Date.parse(p.recordedAt);
    return t >= start && t < end;
  });
}

export function playbackPosition(points, cursor) {
  const index = Math.min(Math.floor(cursor), points.length - 1);
  const a = points[index], b = points[index + 1];
  if (!b) return a;
  const fraction = cursor - index;
  return {
    lng: a.lng + (b.lng - a.lng) * fraction,
    lat: a.lat + (b.lat - a.lat) * fraction,
  };
}
