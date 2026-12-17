import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createHudAudioEngine,
  HUD_SOUND_PROFILES,
  HudSoundCue,
  shouldTriggerHudCue,
} from './hudAudio';

test('all HUD sound profiles define positive cooldowns and non-zero bounded tone steps', () => {
  const cues = Object.keys(HUD_SOUND_PROFILES) as HudSoundCue[];
  assert.ok(cues.includes('hover'));
  assert.ok(cues.includes('click'));
  assert.ok(cues.includes('chirp'));
  assert.ok(cues.includes('terminal-submit'));
  assert.ok(cues.includes('terminal-response'));
  assert.ok(cues.includes('suit-switch'));

  for (const cue of cues) {
    const profile = HUD_SOUND_PROFILES[cue];
    assert.ok(profile.cooldownMs > 0);
    assert.ok(profile.steps.length > 0);
    for (const step of profile.steps) {
      assert.ok(step.startHz > 40 && step.endHz > 40);
      assert.ok(step.durationSec > 0 && step.durationSec <= 0.2);
      assert.ok(step.gain > 0 && step.gain <= 0.12, `${cue} gain stays subtle`);
    }
  }
});

test('shouldTriggerHudCue enforces cooldown throttling and mute state', () => {
  const history: Partial<Record<HudSoundCue, number>> = {};

  assert.equal(shouldTriggerHudCue('hover', 1000, history, false), true);
  history.hover = 1000;

  // Within 90ms cooldown -> blocked
  assert.equal(shouldTriggerHudCue('hover', 1020, history, false), false);

  // Past cooldown -> allowed
  assert.equal(shouldTriggerHudCue('hover', 1100, history, false), true);

  // Muted -> always blocked
  assert.equal(shouldTriggerHudCue('click', 2000, history, true), false);
});

test('createHudAudioEngine degrades safely without window/AudioContext and tracks mute state', () => {
  const engine = createHudAudioEngine();
  assert.equal(engine.isMuted(), false);
  assert.equal(engine.play('hover'), false); // No AudioContext in Node test env, must not throw

  engine.setMuted(true);
  assert.equal(engine.isMuted(), true);
  assert.equal(engine.getState().muted, true);
});
