import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const mix = (a, b, t) => a + (b - a) * t;

function hash(x, y) {
  let n = Math.imul(x + 451, 374761393) + Math.imul(y + 927, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function noise(u, v, f) {
  const x = u * f, y = v * f;
  const ix = Math.floor(x), iy = Math.floor(y);
  const dx = x - ix, dy = y - iy;
  const sx = dx * dx * (3 - 2 * dx), sy = dy * dy * (3 - 2 * dy);
  const a = (ix + f) % f, b = (a + 1) % f;
  return mix(mix(hash(a, iy), hash(b, iy), sx), mix(hash(a, iy + 1), hash(b, iy + 1), sx), sy);
}

function skinMaps() {
  const width = 1024, height = 512;
  const color = new Uint8Array(width * height * 4);
  const bump = new Uint8Array(color.length);
  const rough = new Uint8Array(color.length);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const i = 4 * (x + y * width);
      const broad = noise(u, v * .78, 5);
      const mottling = .56 * noise(u, v, 24) + .28 * noise(u, v, 53) + .16 * noise(u, v, 117);
      const grain = hash(x, y) - .5;
      const sunny = clamp(.14 + .88 * broad + .22 * Math.sin(u * TAU - .6));
      const scar = Math.max(0, 1 - v * 15, 1 - (1 - v) * 13);
      const russet = clamp((mottling + broad * .33 + scar * .7 - .60) * 1.95) * .60;
      const red = mix(139, 213, sunny) + (mottling - .46) * 24;
      const green = mix(145, 174, sunny) + (mottling - .46) * 22;
      const blue = mix(45, 64, sunny) + (mottling - .46) * 23;
      color[i] = mix(red, 128, russet) + grain * 7;
      color[i + 1] = mix(green, 91, russet) + grain * 7;
      color[i + 2] = mix(blue, 48, russet) + grain * 5;
      color[i + 3] = 255;
      bump.fill(124 + grain * 19 + mottling * 24, i, i + 3);
      bump[i + 3] = 255;
      rough.fill(121 + russet * 58 + mottling * 18, i, i + 3);
      rough[i + 3] = 255;
    }
  }

  for (let j = 0; j < 5300; j++) {
    const cx = Math.floor(hash(j, 2) * width);
    const cy = Math.floor(hash(j, 3) * height);
    const radius = .65 + 2.45 * hash(j, 4) ** 3;
    const strength = .18 + .64 * hash(j, 5) ** 2;
    const reach = Math.ceil(radius * 1.5);
    for (let dy = -reach; dy <= reach; dy++) {
      if (cy + dy < 0 || cy + dy >= height) continue;
      for (let dx = -reach; dx <= reach; dx++) {
        const d = Math.hypot(dx * .82, dy) / radius;
        const amount = Math.max(0, 1 - d) * strength;
        const i = 4 * ((cy + dy) * width + (cx + dx + width) % width);
        color[i] = mix(color[i], 77, amount);
        color[i + 1] = mix(color[i + 1], 53, amount);
        color[i + 2] = mix(color[i + 2], 25, amount);
        bump.fill(mix(bump[i], 97, amount), i, i + 3);
      }
    }
  }

  const texture = data => {
    const map = new THREE.DataTexture(data, width, height);
    map.wrapS = THREE.RepeatWrapping;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.magFilter = THREE.LinearFilter;
    map.generateMipmaps = true;
    map.anisotropy = 4;
    map.needsUpdate = true;
    return map;
  };

  const map = texture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap: texture(bump), roughnessMap: texture(rough) };
}

function bodyGeometry() {
  // The base turns inward around the old blossom and rests on its outer ring.
  const contour = [
    [0, .032], [.045, .023], [.09, .006], [.133, 0], [.19, .012],
    [.249, .049], [.3, .105], [.333, .177], [.343, .264], [.329, .351],
    [.3, .433], [.255, .508], [.218, .585], [.184, .669], [.156, .742],
    [.115, .801], [.077, .83], [.045, .832], [.02, .811], [0, .809],
  ];
  const curve = new THREE.SplineCurve(contour.map(([x, y]) => new THREE.Vector2(x, y)));
  const rings = 104, sides = 112;
  const geometry = new THREE.LatheGeometry(curve.getPoints(rings), sides);
  const p = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const y = Math.max(0, p.getY(i));
    const theta = uv.getX(i) * TAU;
    const taper = clamp(y / .12);
    const bend = y / .83;
    const wobble = 1 + taper * (.045 * Math.sin(theta * 3 + y * 6) + .025 * Math.sin(theta * 5 - y * 8));
    p.setXYZ(i,
      p.getX(i) * wobble + .068 * bend ** 2 - .013 * bend,
      y + .012 * taper * Math.sin(theta * 2 + 5 * y) * Math.sin(Math.PI * bend),
      .94 * p.getZ(i) * wobble + .042 * bend ** 2);
  }
  geometry.computeVertexNormals();

  const n = geometry.attributes.normal;
  const step = rings + 1;
  const average = new THREE.Vector3();
  for (let ring = 0; ring <= rings; ring++) {
    const a = ring, b = sides * step + ring;
    average.fromBufferAttribute(n, a).add(new THREE.Vector3().fromBufferAttribute(n, b)).normalize();
    for (const index of [a, b]) n.setXYZ(index, average.x, average.y, average.z);
  }
  return geometry;
}

function stemMesh() {
  const curve = new THREE.CatmullRomCurve3([
    [.055, .801, .042], [.064, .842, .038], [.088, .885, .039],
    [.117, .925, .051], [.144, .959, .064],
  ].map(p => new THREE.Vector3(...p)));
  const turns = 22, sides = 14;
  const geometry = new THREE.TubeGeometry(curve, turns, .014, sides);
  const p = geometry.attributes.position;
  const colors = [];
  const palette = new THREE.Color();
  for (let i = 0; i <= turns; i++) {
    const center = curve.getPointAt(i / turns);
    for (let j = 0; j <= sides; j++) {
      const index = i * (sides + 1) + j;
      const angle = TAU * j / sides;
      const scale = mix(1.37, .72, i / turns) + .13 * Math.cos(angle * 5);
      p.setXYZ(index, mix(center.x, p.getX(index), scale), mix(center.y, p.getY(index), scale), mix(center.z, p.getZ(index), scale));
      palette.setHSL(.08 + .028 * hash(j % sides, 7), .45, .15 + .12 * hash(j % sides, 8) + .035 * hash(i, j % sides));
      colors.push(palette.r, palette.g, palette.b);
    }
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const stem = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .91 }));
  const cut = new THREE.Mesh(new THREE.CircleGeometry(.0117, sides), new THREE.MeshStandardMaterial({ color: 0x84613a, roughness: .98 }));
  cut.position.copy(curve.getPointAt(1));
  cut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), curve.getTangentAt(1));
  stem.add(cut);
  return stem;
}

export function createPear() {
  const pear = new THREE.Group();
  pear.name = 'Russet pear';
  const skin = new THREE.MeshPhysicalMaterial({
    ...skinMaps(),
    bumpScale: .005,
    roughness: .89,
    ior: 1.42,
    clearcoat: .07,
    clearcoatRoughness: .55,
  });
  pear.add(new THREE.Mesh(bodyGeometry(), skin), stemMesh());
  pear.traverse(object => {
    if (object.isMesh) object.castShadow = object.receiveShadow = true;
  });
  return pear;
}

