// Helicopter models for the flight page (simple shapes, front = -z, up = +y, about 1 unit = 1 m)
// and the engine sound each one gets (see sound.js: setProfile).
// build(THREE) returns a Group with userData.rotors (spin about y) and userData.tails (spin about x).
const M = (THREE, c) => new THREE.MeshLambertMaterial({ color: c });

function blades(THREE, n, len, w, mat) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(len, .08, w), mat); b.position.x = len / 2; const a = new THREE.Group(); a.rotation.y = i * 2 * Math.PI / n; a.add(b); g.add(a); }
  return g;
}
function tailRotor(THREE, r, mat) {
  const g = new THREE.Group();
  for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.06, r * 2, .22), mat); b.rotation.x = i * Math.PI / 2; g.add(b); }
  return g;
}

export const HELIS = {
  // modern rescue helicopter, turbine, two-blade look (the original one)
  rettung: {
    name: 'Rettungshubschrauber',
    sound: { blade: [8.5, 11.5], band: [140, 260], slap: .32, hum: [52, 62, .12], whine: [2000, 2500, .012] },
    build(THREE) {
      const h = new THREE.Group(), red = M(THREE, 0xd8342c), dark = M(THREE, 0x222831), glass = M(THREE, 0x9ad0e8), white = M(THREE, 0xf2f2f2);
      const body = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 14), red); body.scale.set(1, .9, 1.9); h.add(body);
      const stripe = new THREE.Mesh(new THREE.SphereGeometry(2.22, 20, 4, 0, Math.PI * 2, 1.45, .25), white); stripe.scale.set(1, .9, 1.9); h.add(stripe);
      const win = new THREE.Mesh(new THREE.SphereGeometry(1.7, 16, 10), glass); win.position.set(0, .5, -2.3); win.scale.set(1, .8, 1); h.add(win);
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(.25, .45, 7, 8), red); boom.rotation.x = Math.PI / 2; boom.position.set(0, .4, 6.5); h.add(boom);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(.2, 2.2, 1.2), red); fin.position.set(0, 1.4, 9.8); h.add(fin);
      for (const s of [-1, 1]) { const sk = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, 5), dark); sk.position.set(1.6 * s, -2.3, 0); h.add(sk); }
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .9, 6), dark); mast.position.y = 2.3; h.add(mast);
      const rot = blades(THREE, 2, 7, .5, dark); rot.position.y = 2.75; h.add(rot);
      const tr = tailRotor(THREE, 1, dark); tr.position.set(.25, 1.6, 9.8); h.add(tr);
      h.userData = { rotors: [rot], tails: [tr] }; return h;
    },
  },
  // pink piston-engined transport helicopter of the late 1950s (Sikorsky S-58 type): engine in the nose,
  // cockpit high above it, tail-wheel gear, four blades. A pink one flew in the TV series "Trio mit vier Fäusten".
  pink: {
    name: 'Pinke S-58 (Trio mit vier Fäusten)',
    sound: { blade: [13, 16], band: [90, 170], slap: .36, hum: [40, 46, .05], piston: [95, 120, .16], whine: null },
    build(THREE) {
      const h = new THREE.Group(), pink = M(THREE, 0xff6fae), pink2 = M(THREE, 0xe24f92), dark = M(THREE, 0x2a2a30), glass = M(THREE, 0xa9d8ee), white = M(THREE, 0xf4f0f2);
      // cabin: tall box tapering to the tail
      const cab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 6.5), pink); cab.position.set(0, .4, .2); h.add(cab);
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 6.5, 14, 1, false, -Math.PI / 2, Math.PI), pink); roof.rotation.x = Math.PI / 2; roof.rotation.z = Math.PI / 2; roof.position.set(0, 2.1, .2); roof.scale.set(1, 1, .45); h.add(roof);
      // nose with the radial engine (round, blunt), clamshell doors darker
      const nose = new THREE.Mesh(new THREE.SphereGeometry(1.75, 18, 12), pink2); nose.scale.set(1, .95, 1.1); nose.position.set(0, -.2, -3.4); h.add(nose);
      const grille = new THREE.Mesh(new THREE.CircleGeometry(.9, 18), dark); grille.position.set(0, -.25, -5.3); grille.rotation.y = Math.PI; h.add(grille);
      // cockpit perched above the engine
      const ck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.3, 1.8), pink); ck.position.set(0, 2.2, -2.6); h.add(ck);
      const ws = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1, .1), glass); ws.position.set(0, 2.3, -3.52); ws.rotation.x = -.35; h.add(ws);
      for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(.1, .9, 1.4), glass); sw.position.set(1.31 * s, 2.3, -2.6); h.add(sw); }
      // white cheat line and cabin door
      for (const s of [-1, 1]) { const ln = new THREE.Mesh(new THREE.BoxGeometry(.05, .25, 6.4), white); ln.position.set(1.62 * s, .9, .2); h.add(ln); }
      const door = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.9, 1.6), pink2); door.position.set(1.62, .1, .8); h.add(door);
      // tapering tail cone, upswept pylon with the tail rotor on the left
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(.35, 1.4, 7.5, 12), pink); cone.rotation.x = Math.PI / 2; cone.position.set(0, .9, 7.1); h.add(cone);
      const pyl = new THREE.Mesh(new THREE.BoxGeometry(.35, 2.6, 1.1), pink); pyl.position.set(0, 2.1, 11.1); pyl.rotation.x = -.3; h.add(pyl);
      const tr = tailRotor(THREE, 1.4, dark); tr.position.set(-.35, 3.1, 11.4); h.add(tr);
      // tail-wheel gear: two main legs with wheels, one tail wheel
      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 2.4, 6), dark); leg.position.set(2.1 * s, -1.6, -1); leg.rotation.z = .55 * s; h.add(leg);
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .35, 14), dark); wh.rotation.z = Math.PI / 2; wh.position.set(2.6 * s, -2.55, -1); h.add(wh);
      }
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .2, 12), dark); tw.rotation.z = Math.PI / 2; tw.position.set(0, -.2, 9.6); h.add(tw);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, 1.2, 8), dark); mast.position.set(0, 3.2, -.6); h.add(mast);
      const rot = blades(THREE, 4, 8.5, .45, dark); rot.position.set(0, 3.85, -.6); h.add(rot);
      h.userData = { rotors: [rot], tails: [tr] }; return h;
    },
  },
  // small piston trainer with the glass bubble and an open lattice tail (Bell 47 type)
  bubble: {
    name: 'Glaskuppel (Bell 47)',
    sound: { blade: [9, 11], band: [160, 300], slap: .3, hum: [60, 70, .05], piston: [140, 170, .12], whine: null },
    build(THREE) {
      const h = new THREE.Group(), yel = M(THREE, 0xf0c419), dark = M(THREE, 0x30343a), metal = M(THREE, 0x8c939b);
      const glassM = new THREE.MeshLambertMaterial({ color: 0xbfe6f5, transparent: true, opacity: .45 });
      const bub = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 14), glassM); bub.position.set(0, .6, -1.2); h.add(bub);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, .4, 1), dark); seat.position.set(0, -.3, -1); h.add(seat);
      const eng = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.6, 1.4), metal); eng.position.set(0, .2, .6); h.add(eng);
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 1.4, 10), yel); tank.rotation.z = Math.PI / 2; tank.position.set(0, 1.4, .7); h.add(tank);
      // lattice boom: four longerons
      for (const [dx, dy] of [[-.25, .5], [.25, .5], [0, 1], [0, .1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 7, 4), yel); l.rotation.x = Math.PI / 2 - .05; l.position.set(dx, dy + .1, 4.6); h.add(l); }
      for (let z = 2; z < 8; z += 1) { const r = new THREE.Mesh(new THREE.BoxGeometry(.5, .04, .04), yel); r.position.set(0, .55, z); h.add(r); }
      const tr = tailRotor(THREE, .8, dark); tr.position.set(.3, .7, 8.1); h.add(tr);
      for (const s of [-1, 1]) {
        const sk = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 4, 6), metal); sk.rotation.x = Math.PI / 2; sk.position.set(1.3 * s, -1.6, -.3); h.add(sk);
        for (const z of [-1.3, .7]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.6, 5), metal); st.position.set(1.05 * s, -.9, z); st.rotation.z = .35 * s; h.add(st); }
      }
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1.4, 6), metal); mast.position.set(0, 1.9, .3); h.add(mast);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.6, .06, .06), dark); bar.position.set(0, 2.5, .3); h.add(bar);
      const rot = blades(THREE, 2, 5.6, .35, dark); rot.position.set(0, 2.65, .3); rot.add(bar.clone()); h.add(rot);
      h.userData = { rotors: [rot], tails: [tr] }; return h;
    },
  },
  // big tandem-rotor transporter (Chinook type): deep, heavy double beat
  tandem: {
    name: 'Tandem-Transporter (Chinook)',
    sound: { blade: [6.5, 8], band: [70, 140], slap: .4, hum: [38, 44, .1], whine: [1500, 1800, .01] },
    build(THREE) {
      const h = new THREE.Group(), olive = M(THREE, 0x58613f), dark = M(THREE, 0x25282a), glass = M(THREE, 0x8fb8c8);
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, 14), olive); body.position.y = .3; h.add(body);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(1.6, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), olive); nose.rotation.x = -Math.PI / 2; nose.position.set(0, .3, -7); nose.scale.set(1, 1, .7); h.add(nose);
      const ws = new THREE.Mesh(new THREE.BoxGeometry(2.6, .9, .1), glass); ws.position.set(0, 1.1, -7.6); ws.rotation.x = -.5; h.add(ws);
      const aft = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 3), olive); aft.position.set(0, 2.6, 6); h.add(aft);
      const fwd = new THREE.Mesh(new THREE.BoxGeometry(1, 1.2, 2), olive); fwd.position.set(0, 2.3, -5.5); h.add(fwd);
      for (const s of [-1, 1]) {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 3, 10), dark); pod.rotation.x = Math.PI / 2; pod.position.set(1.4 * s, 2.6, 5.5); h.add(pod);
        for (const z of [-4.5, 4.5]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .4, 12), dark); wh.rotation.z = Math.PI / 2; wh.position.set(1.7 * s, -1.6, z); h.add(wh); }
      }
      const r1 = blades(THREE, 3, 9, .5, dark); r1.position.set(0, 3.1, -5.6); h.add(r1);
      const r2 = blades(THREE, 3, 9, .5, dark); r2.position.set(0, 4.4, 6.2); h.add(r2);
      h.userData = { rotors: [r1, r2], tails: [], counter: true }; return h;
    },
  },
};
export const HELI_DEFAULT = 'rettung';
