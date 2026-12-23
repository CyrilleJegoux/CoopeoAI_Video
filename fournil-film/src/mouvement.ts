import { Easing, interpolate, spring } from "remotion";
import { FORMAT } from "./config.ts";

/** Arrivée en ressort : 0 → 1 en `duree` images (8 à 14), avec un léger rebond. */
export const ressort = (image: number, debut: number, duree = 14) =>
  spring({ frame: image - debut, fps: FORMAT.ips, durationInFrames: duree, config: { damping: 14, stiffness: 150, mass: 0.8 } });

const borne = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Mouvement continu, doux au départ et à l'arrivée. */
export const glisse = (image: number, debut: number, fin: number) =>
  interpolate(image, [debut, fin], [0, 1], { ...borne, easing: Easing.inOut(Easing.cubic) });
/** Départ : lent puis rapide. */
export const part = (image: number, debut: number, fin: number) =>
  interpolate(image, [debut, fin], [0, 1], { ...borne, easing: Easing.in(Easing.cubic) });
export const lineaire = (image: number, debut: number, fin: number) => interpolate(image, [debut, fin], [0, 1], borne);

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Impulsion : 0 → 1 → 0. */
export const pulse = (image: number, debut: number, duree = 12) => Math.sin(Math.PI * lineaire(image, debut, debut + duree));

export type Boite = { x: number; y: number; l: number; h: number; r: number };
export const mixBoite = (a: Boite, b: Boite, t: number): Boite => ({
  x: mix(a.x, b.x, t), y: mix(a.y, b.y, t),
  l: Math.max(0, mix(a.l, b.l, t)), h: Math.max(0, mix(a.h, b.h, t)), r: Math.max(0, mix(a.r, b.r, t)),
});
