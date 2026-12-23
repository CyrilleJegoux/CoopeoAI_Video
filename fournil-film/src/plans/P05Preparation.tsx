import { AbsoluteFill } from "remotion";
import { COULEURS as C, DONNEES, PLANS, POLICE, TEMPS } from "../config.ts";
import { Calque, Carte, Coche, Dessin, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { glisse, lineaire, mix, mixBoite, part, pulse, ressort } from "../mouvement.ts";

const PLAN = PLANS[4];
const T = PLAN.textes;
/** Le chiffre change sur la 2e mesure ; 4 échos à la croche. */
const CHANGE = 4 * TEMPS;
const ECHO = CHANGE + TEMPS;
const CARTES = [
  { nom: T.recette1, x: 44, y: 112, lien: "M320 215L188 142" },
  { nom: T.recette3, x: 452, y: 112, lien: "M320 215L452 142" },
  { nom: T.recette4, x: 452, y: 248, lien: "M320 215L452 278" },
  { nom: T.recette2, x: 44, y: 248, lien: "M320 215L188 278" },
];

export const P05Preparation: React.FC<PropsPlan> = ({ image, duree, suivant }) => {
  // La ligne de recette du plan 4 s'arrondit et devient la préparation.
  const n = ressort(image, 0, 14);
  const halo = mixBoite({ x: 222, y: 262, l: 382, h: 50, r: 10 }, { x: 232, y: 127, l: 176, h: 176, r: 88 }, n);
  const disque = ressort(image, 7, 14);
  const sortie = part(image, duree, duree + 13);
  const battement = pulse(image, CHANGE, 14);
  const jaunes = Math.round(mix(DONNEES.jaunes.avant, DONNEES.jaunes.apres, glisse(image, CHANGE - 6, CHANGE + 6)));

  return (
    <AbsoluteFill>
      <Dessin>
        {CARTES.map((c, i) => {
          const o = 1 - lineaire(image, duree, duree + 5);
          return (
            <g key={c.nom} opacity={o}>
              <Trait d={c.lien} c={C.vertBordure} e={3} trace={glisse(image, 14 + i * 3, 26 + i * 3)} />
              <Trait d={c.lien} c={C.vert} e={3} trace={glisse(image, CHANGE + 4 + i * 4, ECHO + i * 7.5)} />
            </g>
          );
        })}
      </Dessin>
      <Calque zoom={(1 + battement * 0.07) * (1 - sortie)} origine={[320, 215]}>
        <Dessin>
          <rect x={halo.x} y={halo.y} width={halo.l} height={halo.h} rx={Math.min(halo.r, halo.h / 2)} fill={C.vertClair} />
          <circle cx={320} cy={215} r={72 * disque} fill={C.vert} />
          <g opacity={lineaire(image, 13, 19)}>
            <Texte x={320} y={196} t={14} g={600} c="#fff" a="middle">{T.centre1}</Texte>
            <Texte x={320} y={214} t={14} g={600} c="#fff" a="middle">{T.centre2}</Texte>
            <Texte x={320} y={243} t={15} tab g={POLICE.titre} c="#fff" a="middle">{T.jaunes} : {jaunes} g</Texte>
          </g>
        </Dessin>
      </Calque>
      {CARTES.map((c, i) => {
        if (i === 0 && image >= duree && suivant === "cout") return null;
        const a = ressort(image, 18 + i * 3);
        const recu = ECHO + i * 7.5;
        const cote = c.x < 320 ? -1 : 1;
        return a <= 0 ? null : (
          <Calque key={c.nom} origine={[c.x + 72, c.y + 30]} zoom={mix(0.5, 1, a) + pulse(image, recu, 12) * 0.08}
            opacite={Math.min(1, a * 2)} x={cote * (1 - a) * 70 + cote * sortie * 260}>
            <Dessin>
              <Carte b={{ x: c.x, y: c.y, l: 144, h: 60, r: 10 }} ombre bord={image >= recu ? C.vertBordure : C.bordure} />
              <Texte x={c.x + 14} y={mix(c.y + 35, c.y + 25, glisse(image, recu - 2, recu + 5))} t={15} g={600}>{c.nom}</Texte>
              <Texte x={c.x + 14} y={c.y + 46} t={13} c={C.vertTexte} o={lineaire(image, recu, recu + 6)}>{T.etat}</Texte>
              <Coche x={c.x + 124} y={c.y + 20} p={ressort(image, recu, 10)} />
            </Dessin>
          </Calque>
        );
      })}
      <Titre image={image} lignes={PLAN.titres} debuts={[9, CHANGE + 2]} y={40} fin={duree - 2} />
    </AbsoluteFill>
  );
};
