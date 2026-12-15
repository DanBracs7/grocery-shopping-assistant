// AI-generated (Claude, 2026-12-15): guide-arrows component - reviewed and tested by us, not adapted
//
// guide-arrows — storyboard step 5 ("the agent guides the user to the product"): a row of
// chevrons on the floor that leads to the chosen milk, plus a small arrow above the carton.
// The chevrons form one continuous line and light up one after the other towards the product,
// so the eye follows them (Gestalt law of continuation, Hornbaek et al. 2025, ch. 3, p. 55).
// They are world-stabilised: they stay on the floor while you walk; the ones you have already
// passed disappear.
//
// Use:  <a-entity guide-arrows></a-entity>   (child of <a-scene>: it writes world positions)
//       el.components['guide-arrows'].show(cartonEl)  /  .hide()
const THREE = AFRAME.THREE;

AFRAME.registerComponent('guide-arrows', {
  schema: {
    color: { type: 'color', default: '#2f8cff' },
    spacing: { default: 0.35 }, // metres between two chevrons
    max: { default: 16 }, // chevrons in the pool (16 x 0.35 m = 5.6 m of path)
    startOffset: { default: 0.6 }, // no chevrons closer than this to the user's feet
    stopBefore: { default: 0.45 }, // the path ends this far in front of the shelf
  },

  init() {
    this.target = null; // the carton we lead to
    this.head = new THREE.Vector3(); // reused every frame
    this.goal = new THREE.Vector3();
    this.dir = new THREE.Vector3();
    this.chevrons = Array.from({ length: this.data.max }, () => this.makeChevron());
    // Arrow above the carton: a cone with its tip pointing down.
    this.marker = this.add(this.el, 'a-cone', {
      'radius-top': 0.035,
      'radius-bottom': 0.001,
      height: 0.07,
      material: `shader: flat; color: ${this.data.color}`,
    });
    this.el.setAttribute('visible', false);
  },

  add(parent, tag, attrs) {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    parent.appendChild(el);
    return el;
  },

  // One chevron ("^") lying flat on the floor. Its tip points along -Z before we turn it.
  makeChevron() {
    const chevron = this.add(this.el, 'a-entity', {});
    const flat = this.add(chevron, 'a-entity', { rotation: '-90 0 0' }); // lie down: +Y becomes -Z
    const material = `shader: flat; color: ${this.data.color}; transparent: true; opacity: 0.8; side: double`;
    chevron.bars = [-1, 1].map((s) =>
      this.add(flat, 'a-plane', {
        width: 0.045,
        height: 0.16,
        position: `${s * 0.052} -0.015 0`,
        rotation: `0 0 ${s * 41}`,
        material,
      }),
    );
    return chevron;
  },

  show(carton) {
    this.target = carton;
    this.el.setAttribute('visible', true);
  },

  hide() {
    this.target = null;
    this.el.setAttribute('visible', false);
  },

  tick(time) {
    const camera = this.el.sceneEl.camera;
    if (!this.target || !camera) return;

    // Arrow above the carton, bobbing up and down.
    this.target.object3D.getWorldPosition(this.goal);
    this.marker.object3D.position.set(
      this.goal.x,
      this.goal.y + 0.4 + 0.03 * Math.sin(time / 250),
      this.goal.z,
    );

    // Path: from the floor in front of the shelf back towards the user. The shelf faces +Z.
    this.goal.set(this.goal.x, 0.01, this.goal.z + this.data.stopBefore);
    camera.getWorldPosition(this.head);
    this.dir.set(this.goal.x - this.head.x, 0, this.goal.z - this.head.z);
    const length = this.dir.length();
    const count =
      length > this.data.startOffset
        ? Math.min(
            this.data.max,
            Math.floor((length - this.data.startOffset) / this.data.spacing) + 1,
          )
        : 0;
    this.dir.normalize();
    const yaw = Math.atan2(-this.dir.x, -this.dir.z); // turn the chevrons towards the goal

    this.chevrons.forEach((chevron, i) => {
      const on = i < count;
      chevron.object3D.visible = on;
      if (!on) return;
      // i = 0 sits at the shelf; the others step back towards the user.
      chevron.object3D.position.set(
        this.goal.x - this.dir.x * i * this.data.spacing,
        0.01,
        this.goal.z - this.dir.z * i * this.data.spacing,
      );
      chevron.object3D.rotation.set(0, yaw, 0);
      // A wave of light that runs from the user to the shelf (j = 0 is closest to the user).
      const j = count - 1 - i;
      const opacity = 0.3 + 0.7 * (0.5 + 0.5 * Math.cos(time / 120 - j * 0.9));
      chevron.bars.forEach((bar) => {
        const mesh = bar.getObject3D('mesh');
        if (mesh) mesh.material.opacity = opacity;
      });
    });
  },
});
// End of AI-generated code
