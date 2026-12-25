import {
  BoxGeometry,
  CapsuleGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry
} from "three";

const kitMaterial = new MeshStandardMaterial({
  color: 0xe8edf5,
  roughness: 0.78
});

const trimMaterial = new MeshStandardMaterial({
  color: 0x1767d2,
  roughness: 0.62
});

const skinMaterial = new MeshStandardMaterial({
  color: 0xb97854,
  roughness: 0.82
});

const bootMaterial = new MeshStandardMaterial({
  color: 0x202631,
  roughness: 0.7
});

function capsule(parent: Group, radius: number, length: number, material: MeshStandardMaterial, y: number): Mesh {
  const mesh = new Mesh(new CapsuleGeometry(radius, length, 4, 8), material);
  mesh.position.y = y;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createArm(side: -1 | 1, parent: Group): Group {
  const shoulder = new Group();
  shoulder.name = side === -1 ? "LeftShoulder" : "RightShoulder";
  shoulder.position.set(side * 0.31, 0.2, 0);
  parent.add(shoulder);

  capsule(shoulder, 0.085, 0.28, kitMaterial, -0.2);

  const elbow = new Group();
  elbow.name = side === -1 ? "LeftElbow" : "RightElbow";
  elbow.position.y = -0.4;
  shoulder.add(elbow);
  capsule(elbow, 0.068, 0.27, skinMaterial, -0.18);

  const hand = new Mesh(new SphereGeometry(0.075, 12, 10), skinMaterial);
  hand.position.y = -0.37;
  elbow.add(hand);

  return shoulder;
}

function createLeg(side: -1 | 1, parent: Group): Group {
  const hip = new Group();
  hip.name = side === -1 ? "LeftHip" : "RightHip";
  hip.position.set(side * 0.13, -0.08, 0);
  parent.add(hip);

  capsule(hip, 0.115, 0.36, trimMaterial, -0.25);

  const knee = new Group();
  knee.name = side === -1 ? "LeftKnee" : "RightKnee";
  knee.position.y = -0.48;
  hip.add(knee);
  capsule(knee, 0.085, 0.34, kitMaterial, -0.23);

  const ankle = new Group();
  ankle.name = side === -1 ? "LeftAnkle" : "RightAnkle";
  ankle.position.y = -0.48;
  knee.add(ankle);

  const boot = new Mesh(new BoxGeometry(0.16, 0.12, 0.3), bootMaterial);
  boot.position.set(0, -0.035, 0.09);
  boot.castShadow = true;
  ankle.add(boot);

  return hip;
}

export function createProceduralRig(): Group {
  const root = new Group();
  root.name = "FootballPlayer_Root";
  root.position.y = 1.05;

  const hips = new Group();
  hips.name = "Hips";
  root.add(hips);

  const pelvis = new Mesh(new CapsuleGeometry(0.19, 0.2, 4, 10), trimMaterial);
  pelvis.rotation.z = Math.PI * 0.5;
  pelvis.castShadow = true;
  hips.add(pelvis);

  const spine = new Group();
  spine.name = "Spine";
  spine.position.y = 0.16;
  hips.add(spine);

  capsule(spine, 0.22, 0.42, kitMaterial, 0.25);

  const chest = new Group();
  chest.name = "Chest";
  chest.position.y = 0.48;
  spine.add(chest);

  const chestBadge = new Mesh(new BoxGeometry(0.16, 0.19, 0.025), trimMaterial);
  chestBadge.position.set(0, 0.12, 0.205);
  chest.add(chestBadge);

  const neck = new Group();
  neck.name = "Neck";
  neck.position.y = 0.5;
  chest.add(neck);

  const neckMesh = new Mesh(new CapsuleGeometry(0.065, 0.09, 3, 8), skinMaterial);
  neckMesh.position.y = 0.04;
  neck.add(neckMesh);

  const head = new Group();
  head.name = "Head";
  head.position.y = 0.18;
  neck.add(head);

  const headMesh = new Mesh(new SphereGeometry(0.145, 18, 14), skinMaterial);
  headMesh.scale.set(0.88, 1.12, 0.94);
  headMesh.castShadow = true;
  head.add(headMesh);

  const hair = new Mesh(new SphereGeometry(0.148, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), bootMaterial);
  hair.position.y = 0.035;
  head.add(hair);

  createArm(-1, chest);
  createArm(1, chest);
  createLeg(-1, hips);
  createLeg(1, hips);

  return root;
}
