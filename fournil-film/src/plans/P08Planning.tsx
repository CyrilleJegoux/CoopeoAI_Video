import { AbsoluteFill } from "remotion";
import { COULEURS as C, DONNEES, PLANS, POLICE, TEMPS } from "../config.ts";
import { Calque, Carte, Dessin, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { type Boite, glisse, lineaire, mix, mixBoite, part, ressort } from "../mouvement.ts";
import { GRIS_PLAQUE, PLAQUE, Plaque } from "./P07Production.tsx";

const PLAN = PLANS[7];
const T = PLAN.textes;
const P = DONNEES.planning;
const SOL = 262;
const PAR_PIECE = 0.88;
/** Six coups réguliers, un par jour. */
const COUP = P.jours.map((_, i) => 2 * TEMPS + i * (TEMPS / 2));
const REUNION = 5 * TEMPS + 6;
/** Vendredi et samedi se rapprochent. */
const rapproche = (i: number) => (i === 4 ? 10 : i === 5 ? -10 : 0);
/** Barre verte d'un jour, à la fin du plan : reprise par le plan 9. */
export const barreVerte = (i: number): Boite => {
  const h = P.aProduire[i] * PAR_PIECE;
  return { x: 78 + i * 94 + rapproche(i), y: SOL - h, l: 36, h, r: 4 };
};

export const P08Planning: React.FC<PropsPlan> = ({ image, duree, suivant, photo }) => {
  const reunion = glisse(image, REUNION, REUNION + 12);
  const sortie = part(image, duree, duree + 10);
  const etiquette = ressort(image, REUNION + 8);
  const fond = lineaire(image, 12, 20) * (1 - sortie);
  return (
    <AbsoluteFill>
      <Dessin>
        <Trait d="M36 262h568" c={C.bordure} e={1.5} trace={glisse(image, 6, 20)} o={1 - sortie} />
        {P.jours.map((jour, i) => {
          const dx = rapproche(i) * reunion;
          const x = 48 + i * 94;
          // La plaque se partage en six, puis chaque part devient la barre d'un jour.
          const vol = glisse(image, 0, 14);
          const monte = ressort(image, 14 + i * 2);
          const hGris = P.ventesPassees[i] * PAR_PIECE;
          const gris = mixBoite({ ...PLAQUE, x: PLAQUE.x + (i * PLAQUE.l) / 6, l: PLAQUE.l / 6, r: 3 }, { x, y: SOL - 4, l: 26, h: 4, r: 2 }, vol);
          const hg = mix(4, hGris, monte) * (1 - sortie);
          const v = ressort(image, COUP[i]);
          const hv = P.aProduire[i] * PAR_PIECE * v;
          return (
            <g key={jour} transform={`translate(${dx} 0)`}>
              {vol < 1 ? <rect x={gris.x} y={gris.y} width={gris.l + 0.4} height={gris.h} rx={gris.r * vol} fill={GRIS_PLAQUE} />
                : <rect x={x} y={SOL - hg} width={26} height={Math.max(0, hg)} rx={3} fill={GRIS_PLAQUE} />}
              {v > 0 && (image < duree || suivant !== "ventes") ? <rect x={x + 30} y={SOL - hv} width={36} height={hv} rx={4} fill={C.vert} /> : null}
              <Texte x={x + 48} y={SOL - hv - 8} t={15} tab g={POLICE.titre} a="middle" o={lineaire(image, COUP[i] + 2, COUP[i] + 6) * (1 - sortie)}>
                {Math.round(P.aProduire[i] * Math.min(1, v))}
              </Texte>
              <Texte x={x + 33} y={282} t={14} g={500} c={C.texteSecondaire} a="middle" o={fond}>{jour}</Texte>
            </g>
          );
        })}
      </Dessin>
      {image < 9 ? <Plaque combien={DONNEES.production.apres} photo={photo} taille={1 - lineaire(image, 1, 9)} /> : null}
      <Dessin>
        <g opacity={fond}>
          <rect x={40} y={309} width={13} height={13} rx={3} fill={GRIS_PLAQUE} />
          <Texte x={59} y={320} t={14} c={C.texteSecondaire}>{T.passees}</Texte>
        </g>
        <g opacity={lineaire(image, COUP[0], COUP[0] + 8) * (1 - sortie)}>
          <rect x={176} y={309} width={13} height={13} rx={3} fill={C.vert} />
          <Texte x={195} y={320} t={14} c={C.texteSecondaire}>{T.produire}</Texte>
        </g>
        {/* Une seule fournée pour les deux jours. */}
        <Trait d="M434 289v3h148v-3" c={C.texte} e={2} trace={glisse(image, REUNION + 2, REUNION + 12)} o={1 - sortie} />
      </Dessin>
      <Calque origine={[467, 298]} zoom={mix(0.4, 1, etiquette)} opacite={Math.min(1, etiquette * 2) * (1 - sortie)} y={(1 - etiquette) * -10}>
        <Dessin>
          <Carte b={{ x: 330, y: 298, l: 274, h: 36, r: 9 }} fond={C.texte} bord={C.texte} />
          <Texte x={467} y={321} t={14} g={600} c="#fff" a="middle">{T.fournee}</Texte>
        </Dessin>
      </Calque>
      <Titre image={image} lignes={PLAN.titres} debuts={[8, 2 * TEMPS]} y={40} fin={duree - 2} />
    </AbsoluteFill>
  );
};
