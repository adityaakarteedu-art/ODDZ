import * as THREE from 'three';

const pits = [
  [-.72, .34, .73, .20, .31], [.05, .19, 1, .18, .27],
  [.58, .52, .72, .13, .25], [.52, -.48, .81, .14, .28],
  [-.42, -.55, .8, .09, .21], [-.85, .35, -.52, .15, .31],
  [.10, .47, -.95, .20, .32], [.74, -.11, -.69, .15, .25],
  [-.25, .98, .15, .10, .25], [.15, .89, -.65, .10, .24],
  [-1, -.10, .01, .11, .25], [1, .12, .10, .10, .24],
].map(([x, y, z, depth, width]) => ({
  direction: new THREE.Vector3(x, y, z).normalize(),
  depth,
  width,
}));

function hash(x, y, z) {
  let bits = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801) ^ Math.imul(z, 2798796415);
  bits = Math.imul(bits ^ (bits >>> 16), 2246822519);
  return ((bits ^ (bits >>> 13)) >>> 0) / 4294967295;
}

function noise(x, y, z) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const smooth = value => value * value * (3 - 2 * value);
  const sx = smooth(x - ix);
  const sy = smooth(y - iy);
  const sz = smooth(z - iz);
  const lerp = THREE.MathUtils.lerp;
  const row = (rowY, rowZ) => lerp(hash(ix, rowY, rowZ), hash(ix + 1, rowY, rowZ), sx);
  return lerp(
    lerp(row(iy, iz), row(iy + 1, iz), sy),
    lerp(row(iy, iz + 1), row(iy + 1, iz + 1), sy),
    sz,
  );
}

function abrasion(x, y, z) {
  let depth = 0;
  for (const pit of pits) {
    const d = pit.direction;
    const dx = x - d.x;
    const dy = y - d.y;
    const dz = z - d.z;
    const distance = (dx * dx + dy * dy * .72 + dz * dz) / (pit.width * pit.width);
    depth += pit.depth * Math.exp(-distance * 1.25);
  }
  return depth;
}

function specimenGeometry() {
  const columns = 136;
  const rows = 96;
  const geometry = new THREE.SphereGeometry(1, columns, rows);
  const positions = geometry.attributes.position;
  for (let index = 0; index < positions.count; index++) {
    const x = positions.getX(index);
    const y = positions.getY(index);
    const z = positions.getZ(index);
    const silhouette = noise(x * 3.4 + 7, y * 3.4, z * 3.4);
    const scale = 1 + .26 * (silhouette - .48)
      + .067 * (noise(x * 8 + 10, y * 8, z * 8) - .5)
      + .025 * (noise(x * 19, y * 19 + 5, z * 19) - .5)
      - abrasion(x, y, z);
    const width = x * scale + .12 * y - .08 * y * z;
    const height = y * scale + .23 * x - .07 * z;
    const depth = z * scale + .19 * x * y;
    positions.setXYZ(index, width, Math.max(-.69, height), depth);
  }
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  geometry.translate(-center.x, -box.min.y, -center.z);
  geometry.scale(.76 / size.x, .55 / size.y, .56 / size.z);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();

  // Make split UV seam vertices share shading.
  const normals = geometry.attributes.normal;
  const sum = new THREE.Vector3();
  const normal = new THREE.Vector3();
  function smoothGroup(indices) {
    sum.set(0, 0, 0);
    for (const index of indices) sum.add(normal.fromBufferAttribute(normals, index));
    sum.normalize();
    for (const index of indices) normals.setXYZ(index, sum.x, sum.y, sum.z);
  }
  for (let row = 1; row < rows; row++) {
    const start = row * (columns + 1);
    smoothGroup([start, start + columns]);
  }
  const pole = Array.from({ length: columns + 1 }, (_, index) => index);
  smoothGroup(pole);
  smoothGroup(pole.map(index => rows * (columns + 1) + index));
  return geometry;
}

function crustTextures() {
  const width = 512;
  const height = 256;
  const albedo = new Uint8Array(width * height * 4);
  const minerals = new Uint8Array(albedo.length);
  for (let row = 0; row < height; row++) {
    const theta = (1 - (row + .5) / height) * Math.PI;
    const y = Math.cos(theta);
    for (let column = 0; column < width; column++) {
      const phi = (column + .5) / width * Math.PI * 2;
      const x = -Math.cos(phi) * Math.sin(theta);
      const z = Math.sin(phi) * Math.sin(theta);
      const patches = noise(x * 6 + 19, y * 6, z * 6);
      const chips = noise(x * 24, y * 24 + 11, z * 24);
      const grit = noise(x * 81 + 6, y * 81, z * 81);
      const grains = noise(x * 148, y * 148, z * 148 + 27);
      const rust = THREE.MathUtils.smoothstep(patches * .68 + chips * .32, .50, .78);
      const ridge = Math.max(0, chips + grit * .2 - .74);
      const value = 37 + patches * 17 + grit * 20 + grains * 7 + ridge * 61;
      const offset = (row * width + column) * 4;
      albedo[offset] = value + rust * 22;
      albedo[offset + 1] = value + rust * 4;
      albedo[offset + 2] = value - rust * 14;
      albedo[offset + 3] = 255;
      minerals[offset] = chips * 120 + grit * 74 + grains * 37;
      minerals[offset + 1] = 163 + rust * 45 + chips * 49;
      minerals[offset + 2] = 145 - rust * 90 + grit * 66;
      minerals[offset + 3] = 255;
    }
  }

  function texture(data) {
    const map = new THREE.DataTexture(data, width, height);
    map.wrapS = THREE.RepeatWrapping;
    map.magFilter = THREE.LinearFilter;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    map.needsUpdate = true;
    return map;
  }

  const colorMap = texture(albedo);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  return { colorMap, mineralMap: texture(minerals) };
}

export function createMeteorite() {
  const geometry = specimenGeometry();
  const { colorMap, mineralMap } = crustTextures();
  const material = new THREE.MeshStandardMaterial({
    map: colorMap,
    bumpMap: mineralMap,
    bumpScale: .012,
    roughnessMap: mineralMap,
    roughness: 1,
    metalnessMap: mineralMap,
    metalness: .78,
  });
  const stone = new THREE.Mesh(geometry, material);
  stone.castShadow = true;
  stone.receiveShadow = true;
  stone.name = 'Scalloped iron meteorite';
  const group = new THREE.Group();
  group.name = 'Iron meteorite';
  group.add(stone);
  return group;
}

