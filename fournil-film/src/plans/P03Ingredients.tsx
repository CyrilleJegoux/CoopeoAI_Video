import { AbsoluteFill } from "remotion";
import { COULEURS as C, DONNEES, PLANS, POLICE, TEMPS } from "../config.ts";
import { Calque, Carte, Dessin, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { EclairPose } from "../composants/EclairPose.tsx";
import { FACTURE, LIGNES_Y, surFacture } from "../composants/Facture.tsx";
import { glisse, lineaire, mix, part, ressort } from "../mouvement.ts";

const PLAN = PLANS[2];
const PASTILLES = [
  { nom: "Farine T55", ligne: 0, x: 40, y: 100, vers: 146 },
  { nom: "Beurre doux", ligne: 1, x: 70, y: 158, vers: 186.6 },
  { nom: "Lait entier", ligne: 2, x: 30, y: 216, vers: 227.2 },
  { nom: "Chocolat noir", ligne: 4, x: 84, y: 274, vers: 267.8 },
];
const { pate, creme, glacage } = DONNEES.eclair.recette;
const LIGNES = [
  { nom: PLAN.textes.pate, g: pate, y: 177 },
  { nom: PLAN.textes.creme, g: creme, y: 221 },
  { nom: PLAN.textes.glacage, g: glacage, y: 265 },
];
/** Une ligne par temps : trois notes montantes. */
const NOTES = [2, 3, 4].map((t) => t * TEMPS);

/** Point sur une courbe de Bézier cubique. */
const bezier = (a: number, b: number, c: number, d: number, t: number) =>
  (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;

export const P03Ingredients: React.FC<PropsPlan> = ({ image, duree, suivant, photo }) => {
  const arrivee = ressort(image, 6);
  const sortie = part(image, duree - 1, duree + 9);
  const etiquette = ressort(image, 5 * TEMPS - 4, 12);
  const ouverture = [72, 44, 44, 90].reduce((h, pas, i) => h + pas * (i === 0 ? 1 : glisse(image, NOTES[i - 1] - 6, NOTES[i - 1] + 5)), 0);

  return (
    <AbsoluteFill>
      <Dessin>
        {PASTILLES.map((p, i) => {
          const d = i * 3;
          const vol = glisse(image, d, d + 18);
          const de = surFacture(108, LIGNES_Y[p.ligne] - 5);
          const x = mix(de.x, p.x + 68, vol) + Math.sin(Math.PI * vol) * 70 - sortie * (260 + i * 30);
          const y = mix(de.y, p.y + 18, vol) - Math.sin(Math.PI * vol) * 24;
          const x0 = p.x + 136, y0 = p.y + 18;
          const lien = glisse(image, 18 + d, 30 + d);
          const o = 1 - lineaire(image, duree, duree + 6);
          return (
            <g key={p.nom}>
              <g opacity={o}>
                <Trait d={`M${x0} ${y0}C${x0 + 64} ${y0} 270 ${p.vers - 6} 318 ${p.vers}`} c={C.vertBordure} e={2.5} tirets="2 8" o={lien} />
                {[0, 0.5].map((phase) => {
                  const t = ((image - 24 - d) / 36 + phase) % 1;
                  return image > 24 + d && t > 0 ? (
                    <circle key={phase} r={3.6 * Math.sin(Math.PI * t) + 1} fill={C.vert}
                      cx={bezier(x0, x0 + 64, 270, 318, t)} cy={bezier(y0, y0, p.vers - 6, p.vers, t)} />
                  ) : null;
                })}
              </g>
              <g transform={`translate(${x} ${y}) rotate(${FACTURE.angle * (1 - vol)})`}>
                <Carte b={{ x: -68, y: -18, l: 136, h: 36, r: 18 }} ombre />
                <Texte x={0} y={5} t={14} g={600} a="middle">{p.nom}</Texte>
              </g>
            </g>
          );
        })}
      </Dessin>

      <Calque x={(1 - arrivee) * 330 + sortie * 360}>
        <Dessin>
          <Carte b={{ x: 322, y: 78, l: 282, h: ouverture, r: 10 }} ombre />
          <Texte x={448} y={108} t={15} g={POLICE.titre}>{PLAN.textes.produit}</Texte>
          <Texte x={448} y={127} t={13} c={C.texteSecondaire}>{PLAN.textes.sousTitre}</Texte>
          {LIGNES.map((l, i) => {
            const a = ressort(image, NOTES[i], 12);
            const poids = Math.round(l.g * glisse(image, NOTES[i], NOTES[i] + 12));
            return a <= 0 ? null : (
              <g key={l.nom} opacity={Math.min(1, a * 1.5)} transform={`translate(${(1 - a) * -26} 0)`}>
                <Trait d={`M340 ${l.y - 27}h246`} c={C.bordure} e={1.5} />
                <Texte x={340} y={l.y} t={15}>{l.nom}</Texte>
                <Texte x={586} y={l.y} t={15} tab g={600} a="end">{poids} g</Texte>
              </g>
            );
          })}
          {image < duree || suivant !== "dictee" ? (
            <g transform={`translate(425 304) scale(${etiquette})`}>
              <rect x={-85} y={-12} width={170} height={24} rx={12} fill={C.vertClair} />
              <Texte x={0} y={5} t={13} g={600} c={C.vertTexte} a="middle">{PLAN.textes.etiquette}</Texte>
            </g>
          ) : null}
        </Dessin>
        <EclairPose x={388} y={109} l={96} photo={photo} />
      </Calque>
      <Titre image={image} lignes={PLAN.titres} debuts={[8]} y={44} fin={duree - 2} />
    </AbsoluteFill>
  );
};
