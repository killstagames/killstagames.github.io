// The party at the finish line: people behind the barriers who clap when the car crosses the line,
// and Father Christmas who comes out with a gold cup when the lap is a new record.
// Everything is built from simple shapes, no images.

const COATS = ['#2f4f7f', '#7a2e2e', '#3f6b3f', '#5a4a6e', '#8a6a2a', '#2e2e33', '#a0483a', '#3b6f82'];
const HATS = ['#c0392b', '#f1f1f1', '#2c3e50', '#e1b12c', '#27ae60', '#8e44ad'];
const SKINS = ['#f1c9a5', '#e0ac85', '#c68863', '#8d5a3b'];

export function createCelebration(THREE, lit, put) {
  const cache = new Map();
  const material = (color) => cache.get(color) || cache.set(color, lit({ color, roughness: 0.85 })).get(color);
  const shape = (geometry, color, x, y, z, parent) => {
    const mesh = new THREE.Mesh(geometry, material(color));
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const legs = new THREE.BoxGeometry(0.32, 0.8, 0.2);
  const body = new THREE.CylinderGeometry(0.19, 0.25, 0.75, 8);
  const head = new THREE.SphereGeometry(0.14, 10, 8);
  const beanie = new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  const arm = new THREE.BoxGeometry(0.1, 0.58, 0.1);

  // Two arms hung from the shoulders, so they can swing up to clap.
  function arms(parent, colour, height, spread) {
    return [-1, 1].map((side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * spread, height, 0);
      shoulder.userData.side = side;
      shape(arm, colour, 0, -0.27, 0, shoulder);
      parent.add(shoulder);
      return shoulder;
    });
  }

  // `facing` turns the figure (it is built looking at +z) towards the street.
  function figure(distance, lateral, facing) {
    const root = new THREE.Group();
    const inner = new THREE.Group();
    inner.rotation.y = facing;
    root.add(inner);
    put(root, distance, lateral, 0);
    return { root, inner };
  }

  const crowd = [];
  function addPerson(distance, lateral, index) {
    const { inner } = figure(distance, lateral, lateral < 0 ? Math.PI / 2 : -Math.PI / 2);
    const coat = COATS[index % COATS.length];
    const scale = 0.9 + ((index * 37) % 7) * 0.03;   // some taller, some shorter
    inner.scale.setScalar(scale);
    shape(legs, '#2b2b30', 0, 0.4, 0, inner);
    shape(body, coat, 0, 1.17, 0, inner);
    shape(head, SKINS[index % SKINS.length], 0, 1.68, 0, inner);
    if (index % 3 !== 2) shape(beanie, HATS[index % HATS.length], 0, 1.71, 0, inner);
    crowd.push({ inner, shoulders: arms(inner, coat, 1.48, 0.27), phase: index * 1.7 });
  }

  // Father Christmas with the cup, hidden until a record.
  const santa = figure(0, 0, 0);
  santa.root.visible = false;
  const s = santa.inner;
  shape(new THREE.BoxGeometry(0.4, 0.75, 0.26), '#b3141b', 0, 0.38, 0, s);
  shape(new THREE.CylinderGeometry(0.3, 0.42, 0.85, 12), '#c8161e', 0, 1.15, 0, s);
  shape(new THREE.TorusGeometry(0.42, 0.06, 6, 16), '#ffffff', 0, 0.74, 0, s).rotation.x = Math.PI / 2;
  shape(new THREE.CylinderGeometry(0.34, 0.37, 0.1, 12), '#1d1d1d', 0, 1.0, 0, s);
  shape(new THREE.BoxGeometry(0.12, 0.1, 0.04), '#e1b12c', 0, 1.0, 0.36, s);
  shape(new THREE.SphereGeometry(0.17, 12, 10), '#f1c9a5', 0, 1.78, 0, s);
  const beard = shape(new THREE.SphereGeometry(0.17, 12, 10), '#ffffff', 0, 1.66, 0.06, s);
  beard.scale.set(1.05, 1.15, 0.8);
  shape(new THREE.TorusGeometry(0.17, 0.05, 6, 14), '#ffffff', 0, 1.9, 0, s).rotation.x = Math.PI / 2;
  const hat = shape(new THREE.ConeGeometry(0.17, 0.42, 12), '#c8161e', 0.05, 2.1, -0.03, s);
  hat.rotation.z = -0.35;
  shape(new THREE.SphereGeometry(0.07, 8, 6), '#ffffff', 0.2, 2.26, -0.03, s);
  const santaArms = arms(s, '#c8161e', 1.5, 0.38);
  // The gold cup in the right hand, held high.
  const cup = new THREE.Group();
  shape(new THREE.CylinderGeometry(0.17, 0.07, 0.24, 14), '#e8b923', 0, 0.2, 0, cup);
  shape(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8), '#e8b923', 0, 0.03, 0, cup);
  shape(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 12), '#c9971a', 0, -0.04, 0, cup);
  for (const side of [-1, 1]) shape(new THREE.TorusGeometry(0.07, 0.02, 6, 10), '#e8b923', side * 0.18, 0.22, 0, cup);
  cup.position.set(0, -0.62, 0);
  cup.rotation.x = Math.PI;   // the arm points up, so the cup is turned back the right way
  santaArms[1].add(cup);

  let cheer = 0;   // seconds of clapping left
  let clock = 0;
  return {
    addPerson,
    cheer(seconds = 7) { cheer = seconds; },
    // A new record: Father Christmas stands in the street just ahead of the car, facing it.
    santa(distance, lateral) {
      put(santa.root, distance, lateral, 0);
      santa.inner.rotation.y = -Math.sign(lateral) * 0.5;   // turned a little towards the car
      santa.root.visible = true;
    },
    reset() { cheer = 0; santa.root.visible = false; },
    update(dt) {
      clock += dt;
      cheer = Math.max(0, cheer - dt);
      const on = cheer > 0;
      for (const person of crowd) {
        const t = clock * 13 + person.phase;
        person.inner.position.y = on ? Math.max(0, Math.sin(clock * 7 + person.phase)) * 0.14 : 0;
        for (const shoulder of person.shoulders) {
          // Clapping: both arms forward and up, the hands meeting and parting fast.
          shoulder.rotation.x = on ? -1.35 : -0.05;
          shoulder.rotation.z = on ? -shoulder.userData.side * (0.2 + Math.sin(t) * 0.2) : 0;
        }
      }
      if (santa.root.visible) {
        // The cup goes up and down over his head, and he bobs with joy.
        santa.inner.position.y = Math.abs(Math.sin(clock * 4)) * 0.08;
        santaArms[1].rotation.x = Math.PI + Math.sin(clock * 4) * 0.25;
        santaArms[0].rotation.z = -0.9 - Math.sin(clock * 6) * 0.3;   // the other hand waves
      }
    },
  };
}
