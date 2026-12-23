import { Box3, DoubleSide, Group, Mesh, MeshBasicMaterial, OrthographicCamera, Scene, Vector3 } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DIORAMA } from './dioramaConfig'
import { type Motion, restingMotion } from './dioramaFrame'

/** Nodi del GLB prodotti da art/blender/scripts/export_models.py */
const NODE = { model: 'modello', shadow: 'ombra' } as const

export interface PreparedDiorama {
  scene: Scene
  camera: OrthographicCamera
  /** ruota e scala attorno al centro del modellino (ombra compresa) */
  pivot: Group
  /** solleva solo il modellino: l'ombra resta a terra */
  lift: Group
  shadow: MeshBasicMaterial
  /** semialtezza della cornice (unità del modello): il lato orizzontale segue la proporzione del riquadro */
  halfHeight: number
  /** quanto si accorcia a schermo un'altezza verticale (proiezione della verticale sull'asse "su" della camera) */
  upFactor: number
  /** stato corrente delle microinterazioni (aggiornato a ogni fotogramma) */
  motion: Motion
  /** asse orizzontale della camera, per l'inclinazione verso il puntatore */
  cameraRight: Vector3
}

/**
 * Scena pronta da disegnare a partire dal GLB (che resta intatto nella cache del loader): la luce è cotta
 * nella texture, quindi i materiali diventano MeshBasicMaterial (nessuna luce in tempo reale, stesso
 * aspetto dell'anteprima renderizzata in Blender).
 */
export function prepareDiorama(gltf: GLTF, anisotropy: number): PreparedDiorama {
  const source = gltf.scene.clone(true)
  source.updateMatrixWorld(true)
  const model = source.getObjectByName(NODE.model)
  const shadowMesh = source.getObjectByName(NODE.shadow)
  const glbCamera = gltf.cameras[0]
  if (!(model instanceof Mesh) || !(shadowMesh instanceof Mesh) || !(glbCamera instanceof OrthographicCamera)) {
    throw new Error('GLB del modellino incompleto: servono i nodi "modello", "ombra" e una camera ortografica')
  }

  const baked = model.material as MeshBasicMaterial
  if (baked.map) baked.map.anisotropy = anisotropy
  model.material = new MeshBasicMaterial({ map: baked.map, side: DoubleSide })
  const shadow = new MeshBasicMaterial({ map: (shadowMesh.material as MeshBasicMaterial).map, transparent: true, depthWrite: false })
  shadowMesh.material = shadow

  // camera: stessa posizione e proiezione del render di anteprima
  gltf.scene.updateMatrixWorld(true)
  const camera = glbCamera.clone()
  glbCamera.matrixWorld.decompose(camera.position, camera.quaternion, camera.scale)
  camera.updateMatrixWorld(true)
  const cameraRight = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize()
  const cameraUp = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1).normalize()

  const center = new Box3().setFromObject(model).getCenter(new Vector3())
  const scene = new Scene()
  const pivot = new Group()
  const inner = new Group()
  const lift = new Group()
  pivot.position.copy(center)
  inner.position.copy(center).negate()
  scene.add(pivot)
  pivot.add(inner)
  inner.add(lift)
  scene.updateMatrixWorld(true)
  inner.attach(shadowMesh)
  lift.attach(model)

  return {
    scene,
    camera,
    pivot,
    lift,
    shadow,
    // l'esportatore glTF di Blender scrive ymag = xmag (metà larghezza): la semialtezza si ricava
    // dalla larghezza e dalla proporzione della cornice (DIORAMA.aspect = CAMERA['aspect'] in config.py)
    halfHeight: glbCamera.right / DIORAMA.aspect,
    upFactor: Math.max(cameraUp.y, 0.1),
    motion: restingMotion(),
    cameraRight,
  }
}
