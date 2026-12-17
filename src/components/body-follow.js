// AI-generated (Claude, 2026-12-17): body-follow component - compared in the browser by us, not adapted
//
// Problem: lazy-follow measured the dead zone around the head, so the shopping list came in
// front of the user when he turned his head, stayed behind when he turned his body, and then
// jumped back too fast.
// Fix: the list stays 28 degrees left of the body (estimated from walking direction and long
// head turns), ignores head-only turns, and turns slowly (max 40 degrees per second).
const THREE = AFRAME.THREE;
const rad = THREE.MathUtils.degToRad;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // angle to -PI..PI

AFRAME.registerComponent('body-follow', {
  schema: {
    distance: { default: 0.75 }, // metres in front of the body
    height: { default: -0.65 }, // metres relative to eye height
    walkSpeed: { default: 0.3 }, // m/s: walking faster than this counts as walking
    holdAngle: { default: 45 }, // degrees the head may stay turned away ...
    holdTime: { default: 1500 }, // ... for this long (ms) before we assume the body turned
    maxNeck: { default: 80 }, // degrees: head turned further than this = body turned at once
    // How it glides to a new direction: it starts gently, turns at most maxTurn degrees per
    // second, and slows down at the end, so the list does not jump and startle the user.
    speed: { default: 1.5 }, // higher = catches up faster (1/s)
    maxTurn: { default: 40 }, // degrees per second, top turning speed
  },

  init() {
    this.head = new THREE.Vector3();
    this.dir = new THREE.Vector3();
    this.last = new THREE.Vector3(); // head position in the previous frame
    this.vel = new THREE.Vector3(); // smoothed walking velocity (m/s, on the floor)
    this.bodyYaw = null; // estimated body direction, in radians
    this.targetYaw = null; // direction the body estimate is gliding to
    this.awaySince = null; // time when the head turned more than holdAngle away
    this.turnRate = 0; // current turning speed of the body estimate (rad/s)
  },

  tick(time, dt) {
    const camera = this.el.sceneEl.camera;
    if (!camera || !dt) return;
    camera.getWorldPosition(this.head);
    camera.getWorldDirection(this.dir);
    // Looking straight up/down: the head direction on the floor is undefined.
    const headYaw = Math.hypot(this.dir.x, this.dir.z) < 0.2 ? null : Math.atan2(this.dir.x, this.dir.z);
    if (this.bodyYaw === null) {
      if (headYaw === null) return;
      this.bodyYaw = headYaw;
      this.last.copy(this.head);
    }

    // 1. Walking: smoothed velocity on the floor (head bobbing is filtered out).
    const s = 1000 / dt;
    const vx = (this.head.x - this.last.x) * s;
    const vz = (this.head.z - this.last.z) * s;
    this.vel.set(this.vel.x + (vx - this.vel.x) * 0.1, 0, this.vel.z + (vz - this.vel.z) * 0.1);
    if (headYaw !== null && Math.hypot(this.vel.x, this.vel.z) > this.data.walkSpeed) {
      const moveYaw = Math.atan2(this.vel.x, this.vel.z);
      // Only walking FORWARD tells the body direction (not side steps or walking backwards).
      if (Math.abs(wrap(moveYaw - headYaw)) < rad(60)) this.targetYaw = moveYaw;
    }

    // 2. Head turned far, or for a long time: the body has turned.
    if (headYaw !== null) {
      const away = Math.abs(wrap(headYaw - this.bodyYaw));
      if (away > rad(this.data.maxNeck)) {
        this.targetYaw = headYaw;
      } else if (away > rad(this.data.holdAngle)) {
        if (this.awaySince === null) this.awaySince = time;
        if (time - this.awaySince > this.data.holdTime) this.targetYaw = headYaw;
      } else {
        this.awaySince = null;
      }
    }

    // Glide all the way to the new body direction, then rest: soft start (turnRate eases in),
    // capped top speed (maxTurn), soft stop (the wanted speed shrinks with the remaining angle).
    if (this.targetYaw !== null) {
      const rest = wrap(this.targetYaw - this.bodyYaw);
      const max = rad(this.data.maxTurn);
      const wanted = Math.max(-max, Math.min(max, rest * this.data.speed));
      this.turnRate += (wanted - this.turnRate) * Math.min(1, (4 * dt) / 1000);
      this.bodyYaw += (this.turnRate * dt) / 1000;
      if (Math.abs(rest) < rad(1)) {
        this.targetYaw = null;
        this.turnRate = 0;
      }
    }
    this.last.copy(this.head);

    const { distance, height } = this.data;
    this.el.object3D.position.set(
      this.head.x + Math.sin(this.bodyYaw) * distance,
      this.head.y + height,
      this.head.z + Math.cos(this.bodyYaw) * distance,
    );
    this.el.object3D.lookAt(this.head.x, this.head.y + height, this.head.z);
  },
});
// End of AI-generated code
