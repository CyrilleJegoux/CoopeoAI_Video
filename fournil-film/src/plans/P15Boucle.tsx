import { AbsoluteFill } from "remotion";
import { COULEURS as C, FORMAT, MESURE, PLANS, POLICE } from "../config.ts";
import { Calque, Carte, Dessin, type PropsPlan, Texte } from "../composants/Base.tsx";
import { EclairPose } from "../composants/EclairPose.tsx";
import { glisse, lineaire, mix, mixBoite, ressort } from "../mouvement.ts";
import { P02Facture } from "./P02Facture.tsx";
import { P03Ingredients } from "./P03Ingredients.tsx";
import { P04Dictee } from "./P04Dictee.tsx";
import { P05Preparation } from "./P05Preparation.tsx";
import { P07Production } from "./P07Production.tsx";
import { P08Planning } from "./P08Planning.tsx";
import { P09Ventes } from "./P09Ventes.tsx";
import { P10Simulation } from "./P10Simulation.tsx";
import { P11Ecarts } from "./P11Ecarts.tsx";
import { P12Inventaire } from "./P12Inventaire.tsx";
import { P13Commande } from "./P13Commande.tsx";
import { P14Equipe } from "./P14Equipe.tsx";

const PLAN = PLANS[14];
const T = PLAN.textes;
/** Le module Recettes a trois plans : on montre le premier encore actif. */
const RECETTES = [
  { nom: T.b2, plan: 4, Scene: P05Preparation }, { nom: T.b2, plan: 2, Scene: P03Ingredients }, { nom: T.b2, plan: 3, Scene: P04Dictee },
].reduce((choix, m) => (PLANS[choix.plan].actif ? choix : m));
/** Chaque module et la scène du film qui l'a montré (numéro dans PLANS). */
const MODULES = [
  { nom: T.b1, plan: 1, Scene: P02Facture }, RECETTES, { nom: T.b3, plan: 6, Scene: P07Production },
  { nom: T.b4, plan: 7, Scene: P08Planning }, { nom: T.b5, plan: 8, Scene: P09Ventes }, { nom: T.b6, plan: 9, Scene: P10Simulation },
  { nom: T.b7, plan: 10, Scene: P11Ecarts }, { nom: T.b8, plan: 11, Scene: P12Inventaire }, { nom: T.b9, plan: 12, Scene: P13Commande },
  { nom: T.b10, plan: 13, Scene: P14Equipe },
].filter((m) => PLANS[m.plan].actif as boolean);
/** Vignette : 15 % de l'écran. */
const V = 0.15;
const CENTRE = { x: 320, y: 186 };
const place = (i: number, tour: number) => {
  const a = -Math.PI / 2 + (i / MODULES.length) * 2 * Math.PI + tour;
  return { x: CENTRE.x + 228 * Math.cos(a), y: CENTRE.y + 124 * Math.sin(a) };
};

export const P15Boucle: React.FC<PropsPlan> = ({ image, duree, suivant, photo }) => {
  // La dernière scène remplissait l'écran : la caméra recule et découvre toutes les autres.
  const recul = glisse(image, 0, 24);
  const zoom = Math.exp(mix(Math.log(1 / V), 0, recul));
  const foyer = place(MODULES.length - 1, 0);
  const suit = (zoom - 1) / (1 / V - 1);
  const pastille = (i: number) => glisse(image, 26 + i, 36 + i);
  const t = Math.max(0, image - 40);
  const tour = 0.00006 * t * t + 0.001 * t;
  const coeur = ressort(image, 28);

  return (
    <AbsoluteFill style={{ backgroundColor: C.fond }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0",
        transform: `translate(${mix(0, 960 - foyer.x * 3 / V, suit)}px, ${mix(0, 540 - foyer.y * 3 / V, suit)}px) scale(${zoom})` }}>
        <Dessin>
          <ellipse cx={CENTRE.x} cy={CENTRE.y} rx={228} ry={124} fill="none" stroke={C.vert} strokeWidth={3} pathLength={1}
            strokeDasharray={`${glisse(image, 16, 38)} 2`} />
        </Dessin>
        {MODULES.map(({ nom, plan, Scene }, i) => {
          const p = pastille(i);
          const c = place(i, tour);
          const b = mixBoite({ x: c.x - 320 * V, y: c.y - 180 * V, l: 640 * V, h: 360 * V, r: 0.01 + 4 * recul }, { x: c.x - 54, y: c.y - 17, l: 108, h: 34, r: 17 }, p);
          return (
            <div key={nom}>
              {p < 1 ? (
                <div style={{ position: "absolute", left: b.x * 3, top: b.y * 3, width: b.l * 3, height: b.h * 3, borderRadius: b.r * 3, overflow: "hidden", backgroundColor: C.fond, boxShadow: `0 0 0 ${2 * recul}px ${C.vertBordure}` }}>
                  <div style={{ position: "absolute", left: "50%", top: "50%", width: FORMAT.largeur, height: FORMAT.hauteur, transform: `translate(-50%, -50%) scale(${V})`, opacity: 1 - p }}>
                    <Scene image={PLANS[plan].mesures * MESURE - 4} duree={PLANS[plan].mesures * MESURE} photo={photo} />
                  </div>
                </div>
              ) : null}
              {p > 0 ? (
                <Dessin>
                  <Carte b={b} bord={C.vertBordure} o={lineaire(p, 0, 0.6)} />
                  <Texte x={c.x} y={c.y + 5} t={14.5} g={600} a="middle" o={lineaire(p, 0.5, 1)}>{nom}</Texte>
                </Dessin>
              ) : null}
            </div>
          );
        })}
      </div>
      {image < duree || suivant !== "signature" ? (
        <Calque zoom={coeur} origine={[320, 164]}><EclairPose x={320} y={164} l={196} photo={photo} /></Calque>
      ) : null}
      <Dessin>
        <Texte x={320} y={232} t={18} g={POLICE.titre} a="middle" o={lineaire(image, 34, 42)}>{PLAN.titres[0]}</Texte>
      </Dessin>
    </AbsoluteFill>
  );
};
