import test from 'node:test';
import assert from 'node:assert/strict';
import { animateVisible } from '../js/animation.js';

test('frame limits, visibility, reduced motion and cleanup', () => {
  const queue = new Map();
  let id = 0;
  let visibility;
  const motion = new EventTarget();
  const canvas = new EventTarget();
  globalThis.document = new EventTarget();
  globalThis.matchMedia = () => motion;
  globalThis.requestAnimationFrame = fn => { queue.set(++id, fn); return id; };
  globalThis.cancelAnimationFrame = key => queue.delete(key);
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      visibility = value => callback([{ isIntersecting: value }]);
    }
    observe() {}
    disconnect() {}
  };
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };

  function tick(now) {
    const callbacks = [...queue.values()];
    queue.clear();
    for (const callback of callbacks) callback(now);
  }

  let fps = 30;
  const samples = [];
  const stop = animateVisible({}, { domElement: canvas }, dt => samples.push(dt), () => fps);
  assert.equal(queue.size, 0);
  visibility(true);
  for (let i = 0; i < 144; i++) tick(i * 1000 / 144);
  assert.equal(samples.length, 30);
  fps = 60;
  for (let i = 144; i < 288; i++) tick(i * 1000 / 144);
  assert.equal(samples.length, 90);
  visibility(false);
  assert.equal(queue.size, 0);
  visibility(true);
  tick(6000);
  assert.equal(samples.at(-1), 0);

  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(queue.size, 0);
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(queue.size, 1);
  canvas.dispatchEvent(new Event('webglcontextlost'));
  assert.equal(queue.size, 0);
  canvas.dispatchEvent(new Event('webglcontextrestored'));
  assert.equal(queue.size, 1);

  motion.matches = true;
  motion.dispatchEvent(new Event('change'));
  tick(7000);
  assert.equal(samples.length, 92);
  assert.equal(queue.size, 0);
  motion.matches = false;
  motion.dispatchEvent(new Event('change'));
  assert.equal(queue.size, 1);
  stop();
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(queue.size, 0);
});
