import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPlasmaTrailPool,
  getActivePlasmaTrailCount,
  spawnPlasmaTrailBurst,
  stepPlasmaTrails,
} from './plasmaTrails';

test('createPlasmaTrailPool starts with all particles inactive', () => {
  const pool = createPlasmaTrailPool(48);
  assert.equal(pool.capacity, 48);
  assert.equal(getActivePlasmaTrailCount(pool), 0);
});

test('spawnPlasmaTrailBurst activates high-velocity outward plasma particles from reactor core', () => {
  const pool = createPlasmaTrailPool(64);
  const spawned = spawnPlasmaTrailBurst(pool, {
    count: 24,
    intensity: 1.3,
    biasX: -0.5,
    biasY: 0.4,
    randomFn: () => 0.5,
  });

  assert.ok(spawned >= 20);
  assert.equal(getActivePlasmaTrailCount(pool), spawned);

  const first = pool.particles[0];
  const initialDist = Math.hypot(first.x, first.y, first.z);
  const initialSpeed = Math.hypot(first.vx, first.vy, first.vz);
  assert.ok(initialDist > 0.2 && initialDist < 0.8, 'starts near central Arc Reactor core');
  assert.ok(initialSpeed > 15, 'has high outward velocity');
  assert.ok(first.length > 1.2, 'stretches into a visible plasma streak');
});

test('stepPlasmaTrails advances particles radially and expires them after lifetime', () => {
  const pool = createPlasmaTrailPool(32);
  spawnPlasmaTrailBurst(pool, { count: 12, intensity: 1.0, randomFn: () => 0.25 });

  const p0 = pool.particles[0];
  const r0 = Math.hypot(p0.x, p0.y, p0.z);

  const activeAfterStep = stepPlasmaTrails(pool, 0.03);
  assert.ok(activeAfterStep > 0);
  const r1 = Math.hypot(p0.x, p0.y, p0.z);
  assert.ok(r1 > r0, 'particle moves outward from core');

  // Step through full lifetime
  for (let i = 0; i < 30; i++) {
    stepPlasmaTrails(pool, 0.04);
  }
  assert.equal(getActivePlasmaTrailCount(pool), 0);
});
