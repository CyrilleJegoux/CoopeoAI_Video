import { AbsoluteFill } from "remotion";
import { CALCULS, COULEURS as C, DONNEES, PLANS, POLICE, TEMPS, euros, nombre, pourcent } from "../config.ts";
import { Calque, Carte, Dessin, Doigt, Fleche, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { EclairPose } from "../composants/EclairPose.tsx";
import { glisse, lineaire, mix, part, pulse, ressort } from "../mouvement.ts";
import { ECLAIR_VENTES } from "./P09Ventes.tsx";

const PLAN = PLANS[9];
const T = PLAN.textes;
const { prixVente, prixSimule } = DONNEES.eclair;
const PRIX_MAX = 3.5;
const TIRE = 3 * TEMPS;
const RESOLU = 6 * TEMPS;
/** Position du curseur pour un prix. */
const surPiste = (prix: number) => 64 + (194 * (prix - prixVente)) / (PRIX_MAX - prixVente);
/** Bouton du curseur en fin de plan : repris par le plan 11. */
export const BOUTON = { x: surPiste(prixSimule), y: 232 };

export const P10Simulation: React.FC<PropsPlan> = ({ image, duree, suivant, photo }) => {
  const n = ressort(image, 0, 14);
  const carte = ressort(image, 3);
  const tire = glisse(image, TIRE, RESOLU);
  // On part du produit, puis on recule jusqu'à la boutique entière.
  const recul = glisse(image, TIRE - 2, TIRE + 22);
  const sortie = part(image, duree, duree + 12);
  const prix = mix(prixVente, prixSimule, tire);
  const x = surPiste(prix);
  const doigt = glisse(image, TIRE - 14, TIRE - 2);
  const parti = glisse(image, RESOLU + 2, RESOLU + 14);
  const panneau = ressort(image, TIRE + 13);
  const cam = { zoom: mix(1.14, 1, recul), x: mix(159, 0, recul) - sortie * 330, y: mix(5, 0, recul) };
  const lignes = [
    { nom: T.boutique, a: pourcent(CALCULS.margeBoutiqueAvant, 1), b: pourcent(CALCULS.margeBoutiqueApres, 1), y: 258, t: RESOLU - 4 },
    { nom: T.eclair, a: pourcent(CALCULS.margeApres, 1), b: pourcent(CALCULS.margeSimulee, 1), y: 292, t: RESOLU + 3 },
  ];

  return (
    <AbsoluteFill>
      <Calque {...cam} origine={[161, 199]}>
        <Calque y={(1 - carte) * 320}>
          <Dessin>
            <Carte b={{ x: 36, y: 76, l: 250, h: 246, r: 10 }} ombre />
            <g transform={`translate(161 176) scale(${1 + pulse(image, RESOLU - 2, 12) * 0.08})`}>
              <Texte x={0} y={14} t={40} tab g={POLICE.titre} a="middle">{euros(prix)}</Texte>
            </g>
            <Trait d="M64 232h194" c={C.bordure} e={8} />
            <Trait d={`M64 232h${Math.max(0.1, x - 64)}`} c={C.vert} e={8} />
            {image < duree || suivant !== "ecarts" ? <circle cx={x} cy={232} r={14} fill="#fff" stroke={C.vert} strokeWidth={4} /> : null}
            <Texte x={64} y={268} t={14} c={C.texteSecondaire}>{euros(prixVente)}</Texte>
            <Texte x={258} y={268} t={14} c={C.texteSecondaire} a="end">{euros(PRIX_MAX)}</Texte>
            <Texte x={161} y={302} t={14} c={C.texteSecondaire} a="middle">{T.prix}</Texte>
          </Dessin>
        </Calque>
        <EclairPose x={mix(ECLAIR_VENTES.x - 150, 161, n)} y={mix(ECLAIR_VENTES.y, 120, n)} l={mix(ECLAIR_VENTES.l, 174, n)} photo={photo} />
        <Dessin>
          <Doigt x={mix(300, x, doigt) + parti * 90} y={mix(400, 236, doigt) + parti * 190}
            appui={lineaire(image, TIRE - 3, TIRE) * (1 - lineaire(image, RESOLU, RESOLU + 4))} o={doigt > 0 && parti < 1 ? 1 : 0} />
        </Dessin>
      </Calque>

      <Calque x={(1 - panneau) * 320 + sortie * 360}>
        <Dessin>
          <Texte x={320} y={112} t={16} g={600}>{T.impact}</Texte>
          <g transform={`translate(320 176) scale(${1 + pulse(image, RESOLU, 14) * 0.07})`}>
            <Texte x={0} y={0} t={58} tab g={POLICE.titre} c={C.vert}>+{nombre(CALCULS.gainMois * tire)} €</Texte>
          </g>
          <Texte x={320} y={204} t={17} g={500}>{T.parMois}</Texte>
          <Trait d="M320 226h284" c={C.bordure} e={1.5} trace={glisse(image, RESOLU - 12, RESOLU)} />
          {lignes.map((l) => {
            const a = ressort(image, l.t, 12);
            return a <= 0 ? null : (
              <g key={l.nom} opacity={Math.min(1, a * 1.5)} transform={`translate(${(1 - a) * 30} 0)`}>
                <Texte x={320} y={l.y} t={15} c={C.texteSecondaire}>{l.nom}</Texte>
                <Texte x={515} y={l.y + 1} t={18} g={POLICE.titre} a="end">{l.a}</Texte>
                <Fleche x={522} y={l.y - 5} />
                <Texte x={604} y={l.y + 1} t={18} g={POLICE.titre} a="end">{l.b}</Texte>
              </g>
            );
          })}
          <Texte x={320} y={322} t={13} c={C.texteSecondaire} o={lineaire(image, RESOLU + 8, RESOLU + 16)}>{T.note}</Texte>
        </Dessin>
      </Calque>
      <Titre image={image} lignes={PLAN.titres} debuts={[8]} y={44} fin={duree - 2} />
    </AbsoluteFill>
  );
};
