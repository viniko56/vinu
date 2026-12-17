export interface PlasmaTrailParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  lifetime: number;
  baseRadius: number;
  streakFactor: number;
  colorSlot: 0 | 1 | 2;
  length: number;
  thickness: number;
  intensity: number;
}

export interface PlasmaBurstOptions {
  count?: number;
  intensity?: number;
  biasX?: number;
  biasY?: number;
  randomFn?: () => number;
}

export interface PlasmaTrailPool {
  capacity: number;
  cursor: number;
  particles: PlasmaTrailParticle[];
}

export function createPlasmaTrailPool(capacity = 140): PlasmaTrailPool {
  const safeCap = Math.max(8, Math.floor(capacity));
  const particles: PlasmaTrailParticle[] = Array.from({ length: safeCap }, () => ({
    active: false,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    age: 0,
    lifetime: 0.5,
    baseRadius: 0.035,
    streakFactor: 0.11,
    colorSlot: 0,
    length: 0,
    thickness: 0,
    intensity: 0,
  }));

  return {
    capacity: safeCap,
    cursor: 0,
    particles,
  };
}

export function spawnPlasmaTrailBurst(
  pool: PlasmaTrailPool,
  options: PlasmaBurstOptions = {}
): number {
  const {
    count = 32,
    intensity = 1.2,
    biasX = 0,
    biasY = 0,
    randomFn = Math.random,
  } = options;

  const clampedIntensity = Math.max(0.6, Math.min(2.2, intensity));
  const spawnCount = Math.max(4, Math.min(pool.capacity, Math.round(count * (0.85 + clampedIntensity * 0.25))));

  for (let i = 0; i < spawnCount; i++) {
    const p = pool.particles[pool.cursor];
    pool.cursor = (pool.cursor + 1) % pool.capacity;

    // Distribute angles around the Arc Reactor ring with slight clustering toward UI bias
    const baseAngle = (i / spawnCount) * Math.PI * 2 + (randomFn() - 0.5) * 0.45;
    const zSpread = (randomFn() - 0.5) * 0.85;
    const radialStart = 0.34 + randomFn() * 0.28;

    let dirX = Math.cos(baseAngle);
    let dirY = Math.sin(baseAngle);
    let dirZ = zSpread;

    // Half the burst leans gently toward the interacted UI quadrant so navigation feels physically linked
    if ((biasX !== 0 || biasY !== 0) && i % 2 === 0) {
      dirX += biasX * 0.65;
      dirY += biasY * 0.65;
    }

    const dirLen = Math.hypot(dirX, dirY, dirZ) || 1;
    dirX /= dirLen;
    dirY /= dirLen;
    dirZ /= dirLen;

    const speed = (11.5 + randomFn() * 13.5) * clampedIntensity;

    p.active = true;
    p.x = dirX * radialStart;
    p.y = dirY * radialStart;
    p.z = dirZ * radialStart * 0.5;
    p.vx = dirX * speed;
    p.vy = dirY * speed;
    p.vz = dirZ * speed;
    p.age = 0;
    p.lifetime = 0.38 + randomFn() * 0.34;
    p.baseRadius = 0.024 + randomFn() * 0.022;
    p.streakFactor = 0.085 + randomFn() * 0.055;
    p.colorSlot = (i % 3) as 0 | 1 | 2;
    p.length = speed * p.streakFactor;
    p.thickness = p.baseRadius;
    p.intensity = 1;
  }

  return spawnCount;
}

export function stepPlasmaTrails(pool: PlasmaTrailPool, dt: number): number {
  if (dt <= 0) {
    return getActivePlasmaTrailCount(pool);
  }

  const clampedDt = Math.min(0.05, dt);
  const drag = Math.exp(-1.25 * clampedDt);
  let activeCount = 0;

  for (let i = 0; i < pool.capacity; i++) {
    const p = pool.particles[i];
    if (!p.active) continue;

    p.age += clampedDt;
    if (p.age >= p.lifetime) {
      p.active = false;
      p.length = 0;
      p.thickness = 0;
      p.intensity = 0;
      continue;
    }

    // Subtle tangential curl around Z axis for Stark plasma arc dynamism
    const swirl = 1.35 * clampedDt;
    const curVx = p.vx;
    const curVy = p.vy;
    p.vx = (curVx - curVy * swirl * 0.22) * drag;
    p.vy = (curVy + curVx * swirl * 0.22) * drag;
    p.vz *= drag;

    p.x += p.vx * clampedDt;
    p.y += p.vy * clampedDt;
    p.z += p.vz * clampedDt;

    const lifeProgress = p.age / p.lifetime;
    const speed = Math.hypot(p.vx, p.vy, p.vz);

    // Fast ignition followed by smooth exponential tail taper
    const envelope = Math.sin(Math.min(1, lifeProgress) * Math.PI);
    const fade = Math.pow(1 - lifeProgress, 0.72);

    p.length = Math.max(0.18, speed * p.streakFactor * (1 - 0.35 * lifeProgress));
    p.thickness = p.baseRadius * (0.45 + 0.85 * envelope);
    p.intensity = Math.max(0, Math.min(1, fade * 1.15));
    activeCount++;
  }

  return activeCount;
}

export function getActivePlasmaTrailCount(pool: PlasmaTrailPool): number {
  let count = 0;
  for (let i = 0; i < pool.capacity; i++) {
    if (pool.particles[i].active) count++;
  }
  return count;
}
