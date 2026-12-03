import { useEffect, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group, MathUtils, Mesh } from 'three';
import { BEAN_PREVIEW_FLOOR, BEAN_PREVIEW_HEIGHT, useBeanPreview, type BeanEmblemPreview, type BeanMotion, type BeanRestMotion } from './useBeanPreview';
import { ENERGY_HALO_OUTER_RADIUS, ENERGY_HALO_VIEW_SIZE } from './progressArc';
export type Motion = BeanMotion | 'walk';
type BeanTurn = {
  pivot: RefObject<Group | null>;
  angle: number | null;
  reduceAnimation: boolean;
};

export type BeanFraming = { scale: number; lowerByHalo: number };

export type SceneProps = { motion: Motion; restMotion?: BeanRestMotion; motionRequest?: number; beanTurn?: BeanTurn; beanFraming?: BeanFraming; playing: boolean; speed: number; greenProgress: number; blueProgress: number; showPlatform?: boolean; beanPreview?: boolean; emblemPreview?: BeanEmblemPreview; appearance?: { base_hex: string; accent_hex: string } };
export type ViewportProps = SceneProps & { rendering?: boolean; zoom?: number };

function Limb({ x, leg = false, side, motion, time, baseColor, accentColor }: { baseColor: string; accentColor: string; x: number; leg?: boolean; side: number; motion: Motion; time: React.MutableRefObject<number> }) {
  const pivot = useRef<Group>(null);
  useFrame(() => {
    if (!pivot.current) return;
    const t = time.current;
    pivot.current.rotation.x = motion === 'walk' ? Math.sin(t * 5 + side * Math.PI / 2) * (leg ? .65 : .7) : 0;
    pivot.current.rotation.z = leg ? side * .07 : motion === 'celebrate' ? side * (2.2 + Math.sin(t * 7) * .18) : side * (.22 + Math.sin(t * 2) * .06);
  });
  return <group ref={pivot} position={[x, leg ? -.35 : .85, 0]}>
    <mesh position={[0, leg ? -.53 : -.4, 0]} scale={[leg ? .13 : .105, leg ? .56 : .43, .13]}><sphereGeometry args={[1, 16, 16]} /><meshStandardMaterial color={baseColor} roughness={.55} /></mesh>
    <mesh position={[0, leg ? -1.07 : -.82, leg ? .12 : 0]} scale={[leg ? .16 : .11, .11, leg ? .28 : .14]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color={leg ? baseColor : accentColor} /></mesh>
  </group>;
}

export function AvatarScene({ motion, restMotion = 'idle', motionRequest = 0, beanTurn, beanFraming, playing, speed, greenProgress, blueProgress, showPlatform = true, beanPreview = false, emblemPreview, appearance }: SceneProps) {
  const beanModel = useBeanPreview(beanPreview, motion === 'walk' ? 'idle' : motion, restMotion, playing && motion !== 'walk', speed, motionRequest, appearance?.base_hex, appearance?.accent_hex, emblemPreview);
  const showBean = beanPreview && motion !== 'walk';
  const bean = showBean ? beanModel : null;
  const floor = bean ? BEAN_PREVIEW_FLOOR : -1.65;
  const baseColor = appearance?.base_hex ?? '#58e52d';
  const accentColor = appearance?.accent_hex ?? '#087fbc';
  const body = useRef<Group>(null);
  const time = useRef(0);
  const base = useRef<Mesh>(null);
  const invalidate = useThree(state => state.invalidate);
  const haloDiameter = useThree(({ camera, size, viewport }) => size.height
    ? viewport.height / camera.zoom * Math.min(size.width, size.height) / size.height
      * (2 * ENERGY_HALO_OUTER_RADIUS / ENERGY_HALO_VIEW_SIZE)
    : 0);
  const beanScale = beanFraming?.scale ?? 1;
  const beanCenter = BEAN_PREVIEW_FLOOR + BEAN_PREVIEW_HEIGHT / 2;
  const beanY = beanCenter * (1 - beanScale) - haloDiameter * (beanFraming?.lowerByHalo ?? 0);
  const angle = beanTurn?.angle;
  const reduceAnimation = beanTurn?.reduceAnimation;
  useEffect(() => { invalidate(); }, [angle, reduceAnimation, invalidate]);
  useFrame((_, delta) => {
    if (playing) time.current += Math.min(delta, .05) * speed;
    const t = time.current;
    if (body.current) {
      body.current.position.y = motion === 'celebrate' ? Math.abs(Math.sin(t * 4)) * .3 : Math.sin(t * (motion === 'walk' ? 10 : 2)) * .035;
      body.current.rotation.y = motion === 'celebrate' ? Math.sin(t * 2) * .35 : -.15;
    }
    const pivot = beanTurn?.pivot.current;
    if (pivot) {
      if (angle != null || reduceAnimation) {
        pivot.rotation.y = angle ?? 0;
      } else if (pivot.rotation.y !== 0) {
        const next = MathUtils.damp(pivot.rotation.y, 0, 9, Math.min(delta, .05));
        pivot.rotation.y = Math.abs(next) < .005 ? 0 : next;
        if (pivot.rotation.y !== 0) invalidate();
      }
    }
    if (base.current) base.current.rotation.z = t * .2;
  });
  return <>
    <ambientLight intensity={1.8} /><directionalLight position={[3, 5, 5]} intensity={2.5} color="#c9faff" />
    <pointLight position={[-3, 1, 2]} intensity={12} color="#0a9ff5" />
    <group ref={beanTurn?.pivot}>
      {bean && <group position-y={beanY} scale={beanScale}><primitive object={bean} /></group>}
      {!showBean && <group ref={body}>
        <mesh position={[0, .25, 0]} scale={[.42, .78, .25]}><sphereGeometry args={[1, 24, 24]} /><meshStandardMaterial color={baseColor} roughness={.45} /></mesh>
        <mesh position={[0, -.27, .02]} rotation={[0, 0, -.2]} scale={[.44, .45, .27]}><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color={baseColor} /></mesh>
        <mesh position={[0, 1.15, 0]}><cylinderGeometry args={[.1, .13, .3, 12]} /><meshStandardMaterial color={baseColor} /></mesh>
        <mesh position={[0, 1.65, -.05]} scale={[.4, .64, .28]}><sphereGeometry args={[1, 24, 24]} /><meshStandardMaterial color={accentColor} roughness={.35} /></mesh>
        <mesh position={[.02, 2.2, -.06]} rotation={[0, 0, .13]}><coneGeometry args={[.29, .85, 24]} /><meshStandardMaterial color={accentColor} roughness={.35} /></mesh>
        <mesh position={[0, 1.53, .21]} scale={[.29, .36, .14]}><sphereGeometry args={[1, 24, 24]} /><meshStandardMaterial color={baseColor} roughness={.5} /></mesh>
        <Limb baseColor={baseColor} accentColor={accentColor} x={-.43} side={-1} motion={motion} time={time} /><Limb baseColor={baseColor} accentColor={accentColor} x={.43} side={1} motion={motion} time={time} />
        <Limb baseColor={baseColor} accentColor={accentColor} x={-.21} side={-1} leg motion={motion} time={time} /><Limb baseColor={baseColor} accentColor={accentColor} x={.21} side={1} leg motion={motion} time={time} />
      </group>}
    </group>
    {showPlatform && <>
    <mesh ref={base} position={[0, floor, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[.65, .72, 64]} /><meshBasicMaterial color="#0a9ff5" side={2} /></mesh>
    <mesh position={[0, floor - .01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[.5, 48]} /><meshBasicMaterial color="#124d59" side={2} /></mesh>
    </>}
  </>;
}
