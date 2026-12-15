// AI-generated (Claude, 2026-12-15): smoke tests for our grocery prototype - not adapted
// Same approach as smoke.spec.js (production build + vite preview), for /grocery/.
// The tests drive the scene through its own events instead of clicking pixels: the buttons
// emit pick-0 / pick-1 / neither / save-it on #assistant, a carton emits click.
import { test, expect } from '@playwright/test';

async function open(page, path) {
  const problems = [];
  const external = [];
  page.on('console', (m) => {
    const t = m.text();
    if (m.type() === 'error') problems.push(`console.error: ${t}`);
    if (m.type() === 'warning' && /unknown|unregistered|not registered|may not update/i.test(t))
      problems.push(`warning: ${t}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('request', (r) => {
    if (!r.url().startsWith('https://localhost:4173') && !r.url().startsWith('data:'))
      external.push(r.url());
  });
  await page.goto(path);
  await page.waitForFunction(() => document.querySelector('a-scene')?.hasLoaded);
  await page.waitForTimeout(1500);
  return { problems, external };
}

const shot = (page, name) => page.screenshot({ path: `test-results/${name}.png` });
const assistant = (page, key) =>
  page.evaluate((k) => document.querySelector('#assistant').components['milk-assistant'][k], key);
const title = (page) =>
  page.evaluate(() => document.querySelector('#milk-panel').getAttribute('hint-card').title);
const emit = (page, selector, name) =>
  page.evaluate(([s, n]) => document.querySelector(s).emit(n), [selector, name]);
// Walk to the milk shelf (the rig starts 4.5 m away, at z = 4.5).
const walkTo = (page, z) =>
  page.evaluate((v) => document.querySelector('#rig').object3D.position.set(0, 0, v), z);
const worldZ = (page, selector) =>
  page.evaluate((s) => {
    const p = new AFRAME.THREE.Vector3();
    document.querySelector(s).object3D.getWorldPosition(p);
    return p.z;
  }, selector);

test.use({ deviceScaleFactor: 2 });

test('grocery: loads cleanly and waits until the user reaches the shelf', async ({ page }) => {
  const { problems, external } = await open(page, '/grocery/');
  expect(await assistant(page, 'state')).toBe('waiting');
  expect(problems).toEqual([]);
  expect(external).toEqual([]);
  await shot(page, 'grocery-aisle');
});

test('grocery: compare, Neither twice, choose, save, guide, pick up', async ({ page }) => {
  const { problems } = await open(page, '/grocery/');
  await page.evaluate(() =>
    document.querySelector('#assistant').setAttribute('milk-assistant', 'delay', 300),
  );
  await walkTo(page, 0.3);
  await expect.poll(() => assistant(page, 'state')).toBe('options');
  expect(await title(page)).toBe('Milk: 2 best matches');
  const highlighted = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[milk-carton]')]
        .filter((c) => c.components['milk-carton'].recommended)
        .map((c) => c.id)
        .sort(),
    );
  expect(await highlighted()).toEqual(['milk-1', 'milk-2']); // both options are marked on the shelf

  await emit(page, '#assistant', 'neither');
  await emit(page, '#assistant', 'neither');
  expect(await title(page)).toBe('Milk: 2 options left');
  expect(await highlighted()).toEqual(['milk-4', 'milk-6']);
  expect(
    await page.evaluate(
      () =>
        document
          .querySelector('#assistant')
          .components['milk-assistant'].heard.text.getAttribute('text').value,
    ),
  ).toBe('You said: "Neither"');

  await emit(page, '#assistant', 'pick-0'); // "Brand 1" = lactose-free milk in round 3
  expect(await assistant(page, 'state')).toBe('chosen');
  expect(await highlighted()).toEqual(['milk-4']); // only the chosen one stays marked
  expect(
    await page.evaluate(
      () => document.querySelector('#milk-4').components['milk-carton'].recommended,
    ),
  ).toBe(true);
  expect(await page.evaluate(() => document.querySelector('#guide').getAttribute('visible'))).toBe(
    true,
  );
  await shot(page, 'grocery-chosen');

  await emit(page, '#assistant', 'save-it');
  expect(await assistant(page, 'state')).toBe('done');
  await emit(page, '#milk-4', 'click'); // pick the highlighted carton up
  expect(
    await page.evaluate(
      () => document.querySelector('#assistant').components['milk-assistant'].inCart?.id,
    ),
  ).toBe('milk-4');
  expect(await page.evaluate(() => document.querySelector('#guide').getAttribute('visible'))).toBe(
    false,
  );
  expect(
    await page.evaluate(
      () => document.querySelector('#shopping-list').getAttribute('hint-card').text,
    ),
  ).toContain('[x] Milk');
  expect(problems).toEqual([]);
});

test('grocery: a milk does not keep growing when two rays hover it', async ({ page }) => {
  await open(page, '/grocery/');
  const scale = await page.evaluate(() => {
    const milk = document.querySelector('#milk-1');
    const hit = milk.components['milk-carton'].hit;
    const fire = (type) => hit.dispatchEvent(new CustomEvent(type, { bubbles: true }));
    for (let i = 0; i < 3; i++) {
      fire('mouseenter'); // e.g. left controller
      fire('mouseenter'); // e.g. right controller
      fire('mouseleave');
      fire('mouseleave');
    }
    return milk.object3D.scale.x;
  });
  expect(scale).toBeCloseTo(1, 5);
});

test('grocery: the shopping list comes along when the user walks', async ({ page }) => {
  await open(page, '/grocery/');
  const before = await worldZ(page, '#shopping-list');
  await walkTo(page, 0.3);
  await page.waitForTimeout(500);
  const after = await worldZ(page, '#shopping-list');
  expect(before - after).toBeGreaterThan(3.5); // walked 4.2 m towards the shelf
});

test('grocery: with ?input=gaze the panel buttons can be reached by looking at them', async ({
  page,
}) => {
  await open(page, '/grocery/?input=gaze');
  await page.evaluate(() =>
    document.querySelector('#assistant').setAttribute('milk-assistant', 'delay', 300),
  );
  await walkTo(page, 0.3);
  await expect.poll(() => assistant(page, 'state')).toBe('options');
  await page.waitForTimeout(500); // let the panel settle in front of the user
  // Turn the head (look-controls) towards the "Neither" button and dwell on it.
  await page.evaluate(() => {
    const T = AFRAME.THREE;
    const head = document.querySelector('#head');
    const look = head.components['look-controls'];
    const target = new T.Vector3();
    const eye = new T.Vector3();
    document.querySelector('#btn-3').object3D.getWorldPosition(target);
    head.object3D.getWorldPosition(eye);
    const d = target.sub(eye);
    look.yawObject.rotation.y = Math.atan2(-d.x, -d.z);
    look.pitchObject.rotation.x = Math.atan2(d.y, Math.hypot(d.x, d.z));
  });
  await expect.poll(() => title(page), { timeout: 10_000 }).toBe('Milk: 4 options left');
});
// End of AI-generated code
