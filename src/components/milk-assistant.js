// milk-assistant — the core interaction of our app (storyboard steps 2-6) as a small state machine.
//
//   waiting --(user reaches the shelf)--> analysing --(delay)--> options --"Brand 1/2"--> chosen
//                                                                 |                         |
//                     next 2 options (or "nothing else fits") <--"Neither"   "Save it" / "Not now"
//                                                                                           v
//                                         done (pick up the highlighted milk -> it goes into the trolley)
//
// Everything is mocked: the "comparison" is a fixed list of rounds written in the HTML, and the
// voice commands ("Brand 1", "Neither", "Save it") are buttons that work with mouse, controller
// trigger, pinch or gaze dwell (?input=gaze).
//
// Use:  <a-entity milk-assistant="panel: #milk-panel; list: #shopping-list; delay: 2500;
//                                 rounds: milk-1 milk-2, milk-5 milk-3;
//                                 tags: Best price/More protein, Cheaper/Organic;
//                                 items: Milk, Eggs, Apples, Bread"></a-entity>
// The panel is a hint-card with three hint-buttons (#btn-1, #btn-2, #btn-3); this component
// changes their labels and events for every state.
// AI-generated (Claude, 2026-11-26): imports for the option cards and the trolley - not adapted
import { TEXT_BASE } from '../utils/url-params.js';

const THREE = AFRAME.THREE;
// End of AI-generated code

// AI-generated (Claude, 2026-12-15): panel heights in metres - not adapted
// waiting 0.17 -> 0.2: the 3 text lines of the entry screen stuck out of the panel (AI-generated, Claude, 2026-12-17)
const PANEL_HEIGHT = { waiting: 0.2, analysing: 0.17, options: 0.56, chosen: 0.56, none: 0.28, done: 0.3 };
// End of AI-generated code

AFRAME.registerComponent('milk-assistant', {
  schema: {
    panel: { type: 'selector' },
    list: { type: 'selector' },
    delay: { default: 2500 }, // ms the "analysis" takes (storyboard step 2)
    compared: { default: 6 }, // how many milks the agent says it compared
    rounds: { type: 'array', default: [] }, // each round: two carton ids separated by a space
    tags: { type: 'array', default: [] }, // each round: two tag titles separated by "/"
    items: { type: 'array', default: ['Milk'] }, // shopping list, the first item is the milk
    cart: { type: 'selector' }, // the shopping trolley (shopping-cart); the chosen milk goes in there (AI-generated, Claude, 2026-11-26)
    // AI-generated (Claude, 2026-12-15): start at the shelf + guidance arrows - not adapted
    start: { type: 'selector' }, // the milk shelf: the analysis starts when the user gets near it
    startDistance: { default: 4 }, // metres (on the floor) between the head and the shelf
    guide: { type: 'selector' }, // guide-arrows entity (storyboard step 5)
    // End of AI-generated code
  },

  init() {
    this.buttons = ['#btn-1', '#btn-2', '#btn-3'].map((id) => this.data.panel.querySelector(id));
    this.cartons = () => [...this.el.sceneEl.querySelectorAll('[milk-carton]')];
    // AI-generated (Claude, 2026-11-26): option cards, chosen card, trolley state - not adapted
    // Two option cards INSIDE the panel (storyboard step 3): a small milk picture, the tag,
    // the English name, the price and the protein. The same two cartons are also highlighted
    // on the shelf, with the same number on their tag, so the user can find them (see showOptions).
    this.cards = [-0.155, 0.155].map((x) => this.buildCard(x));
    // After the choice: one bigger card with the chosen milk, in the middle of the panel.
    this.chosenCard = this.buildCard(0);
    this.chosenCard.setAttribute('scale', '1.15 1.15 1.15');

    // Where every carton stands on the shelf, so restart() can put a picked-up carton back.
    this.home = new Map();
    this.move = null; // the carton flying into the trolley: { carton, from, t }
    this.inCart = null; // the carton that is in the trolley
    this.tmp = new THREE.Vector3();
    // End of AI-generated code
    // AI-generated (Claude, 2026-12-15): "You said" feedback + proximity check - not adapted
    // Journey stage 4: the store is noisy, so the user sees what the assistant understood.
    this.heard = this.buildHeard();
    this.headPos = new THREE.Vector3();
    this.shelfPos = new THREE.Vector3();
    // End of AI-generated code

    // Button events (bubble up from the buttons) and clicks on highlighted cartons.
    // AI-generated (Claude, 2026-12-15): each voice command is first echoed with say() - not adapted
    const voice = (phrase, action) => () => {
      this.say(phrase);
      action();
    };
    this.handlers = {
      'pick-0': voice('Brand 1', () => this.choose(this.candidates[0])),
      'pick-1': voice('Brand 2', () => this.choose(this.candidates[1])),
      neither: voice('Neither', () => this.showOptions(this.round + 1)),
      'first-again': voice('Again', () => this.showOptions(0)),
      'save-it': voice('Save it', () => this.finish(true)),
      'not-now': voice('Not now', () => this.finish(false)),
      restart: () => this.restart(),
    };
    // End of AI-generated code
    Object.entries(this.handlers).forEach(([evt, fn]) => this.el.addEventListener(evt, fn));
    // AI-generated (Claude, 2026-11-26): click the chosen carton to put it in the trolley - not adapted
    // Clicking a carton: in the options state it chooses it; after the choice, clicking the
    // highlighted carton picks it up and puts it in the trolley (storyboard step 6).
    this.onProduct = (evt) => {
      const carton = evt.detail.carton;
      if (this.state === 'options') this.choose(carton);
      else if (carton === this.chosen && !this.inCart) this.pickUp(carton);
    };
    // End of AI-generated code
    this.el.sceneEl.addEventListener('product-chosen', this.onProduct);

    // Wait until the cards and buttons exist before the first state.
    this.el.sceneEl.hasLoaded
      ? this.restart()
      : this.el.sceneEl.addEventListener('loaded', () => this.restart());
  },

  // ---------- states ----------

  restart() {
    this.done = false;
    this.putBack(); // AI-generated line (Claude, 2026-11-26)
    this.renderList();
    this.cartons().forEach((c) => c.components['milk-carton'].reset());
    clearTimeout(this.timer);
    // AI-generated (Claude, 2026-12-15): wait until the user gets near the shelf - not adapted
    this.data.guide?.components['guide-arrows']?.hide();
    if (this.data.start && !this.nearShelf()) {
      // Storyboard step 1: the user walks down the aisle with the shopping list. The comparison
      // starts a few metres before the shelf, so the choice is made while walking and the
      // arrows (step 5) then lead the user to the product, as in the user journey.
      this.setState('waiting', 'Milk', 'Walk down the aisle.\nI compare the milks when you get close.', []);
    } else {
      this.analyse();
    }
  },

  // Storyboard step 2. Journey stage 2: while he waits, show how many products are compared
  // and by which criteria, so the waiting does not feel empty.
  analyse() {
    this.setState('analysing', 'Milk', `Comparing ${this.data.compared} milks: price, protein...`, []);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.showOptions(0), this.data.delay);
  },

  // Is the user's head within startDistance of the shelf (measured on the floor)?
  nearShelf() {
    const camera = this.el.sceneEl.camera;
    if (!camera || !this.data.start) return false;
    camera.getWorldPosition(this.headPos);
    this.data.start.object3D.getWorldPosition(this.shelfPos);
    const d = Math.hypot(this.headPos.x - this.shelfPos.x, this.headPos.z - this.shelfPos.z);
    return d <= this.data.startDistance;
  },
  // End of AI-generated code

  showOptions(round) {
    this.cartons().forEach((c) => c.components['milk-carton'].reset());
    if (round >= this.data.rounds.length) {
      this.setState('none', 'Milk', 'No other milk on this shelf fits your preferences.', [
        ['Again', 'first-again'],
        ['Restart', 'restart'],
      ]);
      return;
    }
    this.round = round;
    const left = this.data.compared - round * 2; // milks not rejected yet, these 2 included
    const ids = this.data.rounds[round].trim().split(/\s+/);
    const tags = (this.data.tags[round] || 'Option 1/Option 2').split('/');
    this.candidates = ids.map((id) => this.el.sceneEl.querySelector(`#${id}`));
    this.candidates.forEach((c, i) => {
      this.fillCard(this.cards[i], c, `${i + 1} - ${tags[i]}`); // card in the panel (AI-generated, Claude, 2026-11-26)
      // AI-generated (Claude, 2026-12-15): highlight both options on the shelf too - not adapted
      // Same number and title as the card ("1 - Best price"), so card and carton belong together
      // without remembering anything (working memory limits, Hornbaek et al. 2025, pp. 91-92).
      // The highlighted cartons are also clickable / gaze-selectable (milk-carton recommend()).
      c.components['milk-carton'].recommend(`${i + 1} - ${tags[i]}`);
      // End of AI-generated code
    });
    this.setState(
      'options',
      round === 0 ? 'Milk: 2 best matches' : `Milk: ${left} options left`,
      `Compared ${this.data.compared} milks: price + protein.\nSay "Brand 1", "Brand 2" or "Neither".`,
      [
        ['Brand 1', 'pick-0'],
        ['Brand 2', 'pick-1'],
        ['Neither', 'neither'],
      ],
    );
  },

  choose(carton) {
    this.chosen = carton;
    this.cartons().forEach((c) => c !== carton && c.components['milk-carton'].reset());
    carton.components['milk-carton'].recommend('Your choice', true); // step 6: highlighted, can be picked up (AI-generated, Claude, 2026-11-26)
    this.data.guide?.components['guide-arrows']?.show(carton); // step 5 (AI-generated, Claude, 2026-12-15)
    this.fillCard(this.chosenCard, carton, 'Your choice'); // AI-generated line (Claude, 2026-11-26)
    const name = carton.getAttribute('milk-carton').en;
    this.setState('chosen', `Added: ${name}`, 'Save it as your default milk?\nNext time I pick it directly.', [
      ['Save it', 'save-it'],
      ['Not now', 'not-now'],
    ]);
  },

  finish(saved) {
    this.done = true;
    this.renderList();
    this.saved = saved; // AI-generated line (Claude, 2026-11-26)
    this.showDone(); // AI-generated line (Claude, 2026-11-26)
  },

  // AI-generated (Claude, 2026-11-26): done text depends on whether the milk is in the trolley - not adapted
  showDone() {
    const next = this.data.items[1] ? `Next item: ${this.data.items[1].trim()}` : 'List complete!';
    const saved = this.saved ? 'Saved as your default milk. ' : '';
    const text = this.inCart ? `${saved}Milk is in your cart.\n${next}` : `${saved}\nPick up the highlighted milk\nand put it in your cart.`;
    this.setState('done', 'Milk done', text, [['Restart', 'restart']]);
  },
  // End of AI-generated code

  // AI-generated (Claude, 2026-11-26): pick up the chosen milk and put it in the trolley - not adapted
  // ---------- picking up ----------

  // Take the carton off the shelf: it flies into the trolley (animated in tick).
  pickUp(carton) {
    if (!this.data.cart) return;
    if (!this.home.has(carton)) {
      this.home.set(carton, { pos: carton.object3D.position.clone(), quat: carton.object3D.quaternion.clone() });
    }
    carton.components['milk-carton'].reset(); // no frame, no tag, not clickable any more
    this.data.guide?.components['guide-arrows']?.hide(); // arrived (AI-generated, Claude, 2026-12-15)
    this.move = { carton, from: carton.object3D.getWorldPosition(new THREE.Vector3()), t: 0 };
    this.inCart = carton;
    if (this.state === 'done') this.showDone();
  },

  // Put a carton from the trolley back on the shelf (restart).
  putBack() {
    this.move = null;
    this.inCart = null;
    this.home.forEach((h, carton) => {
      carton.object3D.position.copy(h.pos);
      carton.object3D.quaternion.copy(h.quat);
    });
  },

  // Every frame: keep the picked carton in the trolley (the trolley moves with the user).
  tick(time, dt) {
    if (this.state === 'waiting' && this.nearShelf()) this.analyse(); // AI-generated (Claude, 2026-12-15)
    if (!this.inCart || !this.data.cart) return;
    const carton = this.inCart;
    const cart = this.data.cart.object3D;
    const spot = this.tmp.copy(this.data.cart.components['shopping-cart'].slot(0));
    cart.localToWorld(spot); // where the carton should be, in world space
    if (this.move) {
      this.move.t = Math.min(1, this.move.t + dt / 600); // 0.6 s flight
      const e = 1 - Math.pow(1 - this.move.t, 3); // ease-out
      spot.lerpVectors(this.move.from, spot, e);
      if (this.move.t >= 1) this.move = null;
    }
    const parent = carton.object3D.parent;
    parent.worldToLocal(spot); // the carton stays a child of the shelf, so convert back
    carton.object3D.position.copy(spot);
    // Same direction as the trolley (the shelf itself is not rotated).
    carton.object3D.quaternion.copy(cart.quaternion);
  },
  // End of AI-generated code

  // ---------- helpers ----------

  // AI-generated (Claude, 2026-11-26): option cards in the panel (milk picture, tag, name, price, protein) - not adapted
  // One option card: dark plate, small milk carton picture on the left, four text lines on the right.
  buildCard(x) {
    const add = (parent, tag, attrs) => {
      const el = document.createElement(tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      parent.appendChild(el);
      return el;
    };
    const card = add(this.data.panel, 'a-entity', { position: `${x} -0.03 0.003`, visible: false });
    // Slightly see-through, so the shelf behind stays visible (AI-generated, Claude, 2026-12-17)
    add(card, 'a-plane', { width: 0.29, height: 0.23, material: 'shader: flat; color: #232a35; transparent: true; opacity: 0.6' });
    // Milk picture: white carton, coloured band, small cap (same look as on the shelf).
    const pic = add(card, 'a-entity', { position: '-0.09 -0.01 0.01' });
    add(pic, 'a-plane', { width: 0.055, height: 0.12, material: 'shader: flat; color: #f4f4f0' });
    card.band = add(pic, 'a-plane', { width: 0.055, height: 0.035, position: '0 0.015 0.001', material: 'shader: flat; color: #4da3ff' });
    card.cap = add(pic, 'a-plane', { width: 0.014, height: 0.012, position: '0.012 0.066 0', material: 'shader: flat; color: #4da3ff' });
    const text = (y, color) =>
      add(card, 'a-entity', {
        position: `-0.045 ${y} 0.01`,
        text: { ...TEXT_BASE, value: '', color, anchor: 'left', align: 'left', baseline: 'top', width: 0.24, wrapCount: 22 },
      });
    card.tagText = text(0.095, '#7fc4ff');
    card.nameText = text(0.045, '#ffffff');
    card.infoText = text(-0.005, '#d6dbe4');
    return card;
  },

  // Put one carton's data on a card.
  fillCard(card, carton, title) {
    const d = carton.getAttribute('milk-carton');
    card.band.setAttribute('material', 'color', d.color);
    card.cap.setAttribute('material', 'color', d.color);
    card.tagText.setAttribute('text', 'value', title);
    card.nameText.setAttribute('text', 'value', d.en);
    card.infoText.setAttribute('text', 'value', `${Number(d.price).toFixed(2)} EUR\n${d.protein} g protein`);
  },
  // End of AI-generated code

  // AI-generated (Claude, 2026-12-15): "You said" bubble under the panel - not adapted
  // A small dark label just below the panel that shows the recognised command for 2.5 s.
  buildHeard() {
    const bubble = document.createElement('a-entity');
    bubble.setAttribute('position', '0 -0.335 0.003');
    bubble.setAttribute('visible', false);
    bubble.setAttribute('geometry', 'primitive: plane; width: 0.36; height: 0.06');
    bubble.setAttribute('material', 'shader: flat; color: #14181f; opacity: 0.85; transparent: true');
    bubble.text = document.createElement('a-entity');
    bubble.text.setAttribute('position', '0 0 0.002');
    bubble.text.setAttribute('text', {
      ...TEXT_BASE, value: '', color: '#7fc4ff', align: 'center', anchor: 'center', width: 0.34, wrapCount: 24,
    });
    bubble.appendChild(bubble.text);
    this.data.panel.appendChild(bubble);
    return bubble;
  },

  // Show what the assistant "heard" (the buttons stand in for voice commands).
  say(phrase) {
    this.heard.text.setAttribute('text', 'value', `You said: "${phrase}"`);
    this.heard.setAttribute('visible', true);
    clearTimeout(this.heardTimer);
    this.heardTimer = setTimeout(() => this.heard.setAttribute('visible', false), 2500);
  },
  // End of AI-generated code

  // Update the panel text and up to three buttons: [[label, event], ...]
  setState(state, title, text, buttons) {
    this.state = state;
    // AI-generated (Claude, 2026-11-26): show the cards only in their state - not adapted
    this.cards.forEach((card) => card.setAttribute('visible', state === 'options'));
    this.chosenCard.setAttribute('visible', state === 'chosen');
    // End of AI-generated code
    // AI-generated (Claude, 2026-12-15): panel height per state - not adapted
    // Only as tall as its content: a short panel while walking and waiting blocks less of the
    // aisle (journey stage 5: "the display may block his view"; Lecture 6: avoid clutter).
    const height = PANEL_HEIGHT[state] ?? 0.56;
    this.data.panel.setAttribute('hint-card', { title, text, height });
    this.buttons.forEach((btn) => btn.object3D.position.setY(-height / 2 + 0.06)); // bottom row
    this.heard.object3D.position.setY(-height / 2 - 0.055); // just below the panel
    // End of AI-generated code
    this.buttons.forEach((btn, i) => {
      const cfg = buttons[i];
      if (cfg) btn.setAttribute('hint-button', { label: cfg[0], event: cfg[1] });
      btn.components['hint-button'].setEnabled(!!cfg);
    });
    this.el.emit('assistant-state', { state }); // handy for debugging and tests
  },

  renderList() {
    if (!this.data.list) return;
    const lines = this.data.items.map((item, i) => {
      const name = item.trim();
      if (i === 0) return this.done ? `[x] ${name}` : `>  ${name}`;
      if (i === 1 && this.done) return `>  ${name}`;
      return `[ ] ${name}`;
    });
    this.data.list.setAttribute('hint-card', 'text', lines.join('\n'));
  },

  remove() {
    clearTimeout(this.timer);
    clearTimeout(this.heardTimer);
    Object.entries(this.handlers).forEach(([evt, fn]) => this.el.removeEventListener(evt, fn));
    this.el.sceneEl.removeEventListener('product-chosen', this.onProduct);
  },
});
