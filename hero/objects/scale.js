import * as THREE from 'three';

export function createScale() {
  const group = new THREE.Group();
  group.name = 'Equal-arm balance';

  // A finely grained height field breaks up highlights on the cast finish.
  const size = 128;
  const grains = new Uint8Array(size * size);
  let seed = 7263;
  for (let i = 0; i < grains.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    grains[i] = 110 + (seed >>> 26);
  }
  const texture = new THREE.DataTexture(grains, size, size, THREE.RedFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;

  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0x243e35, metalness: 0.16, roughness: 0.37, clearcoat: 0.23,
    clearcoatRoughness: 0.38, bumpMap: texture, bumpScale: 0.009
  });
  const bronze = new THREE.MeshPhysicalMaterial({
    color: 0xb99160, metalness: 0.84, roughness: 0.31,
    anisotropy: 0.36, bumpMap: texture, bumpScale: 0.002
  });
  const panMetal = new THREE.MeshPhysicalMaterial({
    color: 0xc8a87e, metalness: 0.87, roughness: 0.30,
    anisotropy: 0.68, bumpMap: texture, bumpScale: 0.001
  });
  const steel = new THREE.MeshStandardMaterial({
    color: 0x605e52, metalness: 0.89, roughness: 0.36
  });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x242523, roughness: 0.88 });
  const ivory = new THREE.MeshStandardMaterial({ color: 0xd5bd93, roughness: 0.46 });
  const ink = new THREE.MeshStandardMaterial({ color: 0x30281d, roughness: 0.7 });

  function mesh(geometry, material, parent = group) {
    const result = new THREE.Mesh(geometry, material);
    result.castShadow = result.receiveShadow = true;
    parent.add(result);
    return result;
  }

  function lathe(profile, material, parent = group) {
    return mesh(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 80),
      material, parent);
  }

  function peg(radius, height, material, x, y, z, parent = group) {
    const part = mesh(new THREE.CylinderGeometry(radius, radius, height, 24), material, parent);
    part.position.set(x, y, z);
    return part;
  }

  function shaft(radius, length, material, x, y, z) {
    const part = peg(radius, length, material, x, y, z);
    part.rotation.x = Math.PI / 2;
    return part;
  }

  function bar(start, end, radius, material, parent = group) {
    const direction = new THREE.Vector3().subVectors(end, start);
    const piece = peg(radius, direction.length(), material, 0, 0, 0, parent);
    piece.position.copy(start).lerp(end, 0.5);
    piece.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    return piece;
  }

  const base = lathe([
    [0, 0.045], [0.62, 0.045], [0.67, 0.055], [0.695, 0.08], [0.695, 0.118],
    [0.678, 0.139], [0.646, 0.148], [0.632, 0.18], [0.598, 0.204],
    [0.55, 0.215], [0.39, 0.223], [0, 0.225]
  ], enamel);
  base.position.z = -0.17;
  base.scale.set(1.45, 1, 1);
  for (const [x, z] of [[-0.57, 0.09], [0.57, 0.09], [-0.42, -0.48], [0.42, -0.48]]) {
    peg(0.097, 0.052, rubber, x, 0.026, z);
  }
  const trim = lathe([[0.687, 0.073], [0.698, 0.082], [0.698, 0.098], [0.691, 0.106]], bronze);
  trim.position.z = -0.17;
  trim.scale.x = 1.45;

  const column = lathe([
    [0, 0.195], [0.265, 0.195], [0.276, 0.211], [0.277, 0.25], [0.251, 0.277],
    [0.211, 0.304], [0.18, 0.352], [0.157, 0.424], [0.129, 0.585], [0.103, 0.852],
    [0.088, 1.20], [0.080, 1.70], [0.091, 1.88], [0.12, 1.96],
    [0.12, 2.04], [0.102, 2.067], [0, 2.067]
  ], enamel);
  column.position.z = -0.43;
  peg(0.122, 0.053, bronze, 0, 0.767, -0.43);
  peg(0.116, 0.040, bronze, 0, 0.70, -0.43);

  const pivotY = 1.97;
  const pivotZ = -0.31;
  const tilt = -Math.atan2(0.10, 1.22);
  const beam = new THREE.Group();
  beam.position.set(0, pivotY, pivotZ);
  beam.rotation.z = tilt;
  group.add(beam);
  const arm = new THREE.Shape();
  arm.moveTo(-1.25, 0.022);
  arm.bezierCurveTo(-0.92, 0.042, -0.34, 0.045, -0.165, 0.095);
  arm.quadraticCurveTo(0, 0.147, 0.165, 0.095);
  arm.bezierCurveTo(0.34, 0.045, 0.92, 0.042, 1.25, 0.022);
  arm.quadraticCurveTo(1.27, 0, 1.25, -0.023);
  arm.bezierCurveTo(0.92, -0.039, 0.34, -0.047, 0.165, -0.082);
  arm.quadraticCurveTo(0, -0.134, -0.165, -0.082);
  arm.bezierCurveTo(-0.34, -0.047, -0.92, -0.039, -1.25, -0.023);
  arm.quadraticCurveTo(-1.27, 0, -1.25, 0.022);
  const blade = mesh(new THREE.ExtrudeGeometry(arm, {
    depth: 0.047, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3
  }), bronze, beam);
  blade.position.z = -0.0235;

  shaft(0.094, 0.234, steel, 0, pivotY, -0.364);
  shaft(0.071, 0.033, bronze, 0, pivotY, -0.237);
  shaft(0.038, 0.034, steel, 0, pivotY, -0.216);
  shaft(0.031, 0.035, bronze, 0, pivotY, -0.534);

  // Dial is fixed to the upright. The index needle is attached to the beam.
  shaft(0.162, 0.059, bronze, 0, 1.622, -0.343);
  shaft(0.142, 0.020, ivory, 0, 1.622, -0.307);
  for (let i = -5; i <= 5; i++) {
    const angle = i * 0.178;
    const inner = i % 5 === 0 ? 0.099 : 0.112;
    const mark = length => new THREE.Vector3(
      Math.sin(angle) * length, 1.622 - Math.cos(angle) * length, -0.293);
    bar(mark(inner), mark(0.129), 0.0019, ink);
  }
  bar(new THREE.Vector3(0, -0.087, 0.049),
    new THREE.Vector3(0, -0.44, 0.049), 0.009, steel, beam);

  for (const side of [-1, 1]) {
    const x = side * 1.22;
    const panY = side < 0 ? 1.30 : 1.10;
    const armEndY = pivotY - side * 0.10;
    shaft(0.048, 0.095, steel, x, armEndY, pivotZ);
    shaft(0.061, 0.016, bronze, x, armEndY, pivotZ + 0.052);

    // Each pivot carries a curved hanger behind the pan and a support under its center.
    const route = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, armEndY, pivotZ - 0.042),
      new THREE.Vector3(x, armEndY - 0.095, -0.45),
      new THREE.Vector3(x, panY + 0.37, -0.51),
      new THREE.Vector3(x, panY + 0.035, -0.51),
      new THREE.Vector3(x, panY - 0.099, -0.40),
      new THREE.Vector3(x, panY - 0.107, 0)
    ]);
    mesh(new THREE.TubeGeometry(route, 50, 0.034, 12, false), steel);
    peg(0.082, 0.055, bronze, x, panY - 0.082, 0);

    const pan = lathe([
      [0, -0.064], [0.29, -0.064], [0.355, -0.057], [0.405, -0.032],
      [0.450, 0.011], [0.471, 0.040], [0.472, 0.049], [0.465, 0.055],
      [0.454, 0.053], [0.447, 0.038], [0.421, 0.017], [0.375, 0.003],
      [0.323, 0], [0, 0]
    ], panMetal);
    pan.position.set(x, panY, 0);
  }

  return group;
}

