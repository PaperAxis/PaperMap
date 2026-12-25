import test from 'node:test';
import assert from 'node:assert/strict';
import { dateKey, filterHistory, playbackPosition } from '../src/lib/history.js';

const points = [
  '2026-03-22T23:59:59', '2026-03-23T00:00:00',
  '2026-03-28T23:59:59', '2026-03-29T00:00:00',
  '2026-03-29T23:59:59', '2026-03-30T00:00:00',
].map(local => ({ recordedAt: new Date(local).toISOString() }));
const sunday = new Date(2026, 2, 29, 23, 59, 59);

test('local day boundaries and custom date, including empty days', () => {
  assert.deepEqual(filterHistory(points, 'today', sunday), points.slice(3, 5));
  assert.deepEqual(filterHistory(points, 'yesterday', sunday), [points[2]]);
  assert.deepEqual(filterHistory(points, dateKey(sunday), sunday), points.slice(3, 5));
  assert.deepEqual(filterHistory(points, '2026-03-26', sunday), []);
  assert.equal(filterHistory(points, 'all', sunday), points);
});

test('week starts on Monday', () => {
  assert.deepEqual(filterHistory(points, 'week', sunday), points.slice(1, 5));
  assert.deepEqual(filterHistory(points, 'week', new Date(2026, 2, 30)), [points[5]]);
});

test('playback interpolates between fixes and stops at final fix', () => {
  const route = [{ lat: 40, lng: 28 }, { lat: 42, lng: 29 }, { lat: 41, lng: 31 }];
  assert.deepEqual(playbackPosition(route, 0.5), { lat: 41, lng: 28.5 });
  assert.deepEqual(playbackPosition(route, 1.25), { lat: 41.75, lng: 29.5 });
  assert.deepEqual(playbackPosition(route, 2), route[2]);
  assert.deepEqual(playbackPosition(route.slice(0, 1), 2), route[0]);
});
