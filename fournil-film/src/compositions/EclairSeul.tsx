import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COULEURS, ECLAIR, FORMAT, POLICE } from "../config.ts";
import type { PropsPlan } from "../composants/Base.tsx";
import { Eclair } from "../composants/Eclair.tsx";

export type PropsEclair = {
  /** Taille réelle du fichier photo (mesurée au lancement). */
  photo: { largeur: number; hauteur: number };
  fichiers?: PropsPlan["fichiers"];
  /** Pour comparer : force la taille de l'image de référence, même si la photo devient floue. */
  agrandir?: boolean;
};

/** On ne dépasse jamais la taille réelle de la photo, sauf autorisation dans config.ts. */
const largeurPermise = (visee: number, reelle: number, agrandir = false) =>
  ECLAIR.autoriserAgrandissement || agrandir ? visee : Math.min(visee, reelle);

/** Étape 1 : l'éclair du plan 1, sans texte. */
export const EclairSeul: React.FC<PropsEclair> = ({ photo, agrandir }) => {
  const image = useCurrentFrame();
  const { fps } = useVideoConfig();
  const largeur = largeurPermise(ECLAIR.largeurPlan1, photo.largeur, agrandir);

  const arrivee = spring({ frame: image, fps, config: { damping: 15, stiffness: 130, mass: 0.9 } });
  const derive = interpolate(image, [0, 120], [0, 1], { extrapolateRight: "clamp" });
  const reflet = interpolate(image, [ECLAIR.reflet.debut, ECLAIR.reflet.debut + ECLAIR.reflet.duree], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const x = (1 - arrivee) * 1500 - derive * 16;

  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.fond }}>
      <div
        style={{
          position: "absolute",
          left: 1200,
          top: 660,
          transform: `translate(-50%, -50%) translateX(${x}px) rotate(${(1 - arrivee) * 7}deg) scale(${0.965 + derive * 0.035})`,
        }}
      >
        <Eclair largeur={largeur} ratio={photo.hauteur / photo.largeur} ombre reflet={reflet} />
      </div>
    </AbsoluteFill>
  );
};

const legende = {
  position: "absolute",
  fontFamily: POLICE.famille,
  fontWeight: POLICE.fort,
  fontSize: 36,
} as const;

/** Planche de contrôle : les trois façons dont l'éclair apparaît dans le film. */
export const PlancheEclair: React.FC<PropsEclair> = ({ photo }) => {
  const ratio = photo.hauteur / photo.largeur;
  const cases = [
    { fond: COULEURS.fond, texte: "Plan 1 : angle naturel", couleur: COULEURS.texte, largeur: 760, ombre: true, redresse: false },
    { fond: COULEURS.vertFin, texte: "Plan 16 : fond vert", couleur: "#FFFFFF", largeur: 760, ombre: true, redresse: false },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.fond }}>
      {cases.map((c, i) => (
        <div key={c.texte} style={{ position: "absolute", left: i * 960, width: 960, height: 600, backgroundColor: c.fond }}>
          <div style={{ ...legende, left: 56, top: 40, color: c.couleur }}>{c.texte}</div>
          <div style={{ position: "absolute", left: 100, top: 130 }}>
            <Eclair largeur={c.largeur} ratio={ratio} ombre={c.ombre} />
          </div>
        </div>
      ))}
      <div style={{ ...legende, left: 56, top: 630, color: COULEURS.texte }}>Dans les interfaces : redressé</div>
      {[620, 320, 170].map((l, i) => (
        <div key={l} style={{ position: "absolute", left: [420, 1090, 1500][i], top: 880, transform: "translate(-50%, -50%)" }}>
          <Eclair largeur={l} ratio={ratio} redresse />
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, top: 600, width: FORMAT.largeur, height: 2, backgroundColor: COULEURS.bordure }} />
    </AbsoluteFill>
  );
};
