import { AbsoluteFill, interpolateColors } from "remotion";
import { CALCULS, COULEURS as C, DONNEES, PLANS, POLICE, TEMPS, euros, pourcent } from "../config.ts";
import { Calque, Carte, Dessin, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { EclairPose } from "../composants/EclairPose.tsx";
import { glisse, lineaire, mix, mixBoite, part, pulse, ressort } from "../mouvement.ts";

const PLAN = PLANS[5];
const T = PLAN.textes;
/** La goutte touche l'éclair sur la 2e mesure. */
const IMPACT = 4 * TEMPS;

export const P06Cout: React.FC<PropsPlan> = ({ image, duree, suivant, photo }) => {
  // La carte « Éclair » du plan 5 s'ouvre et laisse sortir l'éclair.
  const n = ressort(image, 0, 14);
  const b = mixBoite({ x: 44, y: 112, l: 144, h: 60, r: 10 }, { x: 28, y: 136, l: 266, h: 116, r: 20 }, n);
  const roule = glisse(image, IMPACT + 1, IMPACT + 22);
  const chaud = lineaire(image, IMPACT + 1, IMPACT + 12);
  const sortie = part(image, duree, duree + 14);

  const pastille = ressort(image, 22, 12);
  const goutte = glisse(image, IMPACT - 18, IMPACT - 9);
  const chute = part(image, IMPACT - 9, IMPACT);
  const g = mixBoite({ x: 106, y: 88, l: 110, h: 24, r: 12 }, { x: 150, y: 89, l: 22, h: 22, r: 11 }, goutte);
  const gy = chute * 64;
  const anneau = lineaire(image, IMPACT, IMPACT + 20);

  const compteur = (x0: number, x1: number, y: number, ancien: string, valeur: string, cAncien: string, cValeur: string, cFleche: string) => (
    <>
      <Texte x={324} y={y - 2} t={24} c={cAncien} o={lineaire(roule, 0.25, 0.6)}>{ancien}</Texte>
      <Trait d={`M409 ${y - 10}h22m-7-6l7 6-7 6`} c={cFleche} e={2} o={lineaire(roule, 0.35, 0.7)} />
      <Texte x={mix(x0, x1, glisse(image, IMPACT, IMPACT + 9))} y={y} t={36} tab g={POLICE.titre} c={cValeur}>{valeur}</Texte>
    </>
  );

  return (
    <AbsoluteFill>
      <Calque x={-sortie * 360}>
        <Dessin><Carte b={b} o={1 - lineaire(image, 4, 13)} /></Dessin>
        <Calque zoom={mix(0.3, 1, n)} origine={[161, 194]} x={mix(-45, 0, n)} y={mix(-52, 0, n) + pulse(image, IMPACT, 9) * 4}>
          {image < duree || suivant !== "production" ? <EclairPose x={161} y={194} l={250} photo={photo} /> : null}
        </Calque>
        <Dessin>
          <Texte x={160} y={278} t={14} g={500} c={C.texteSecondaire} a="middle" o={lineaire(image, 12, 18)}>{T.prix} : {euros(DONNEES.eclair.prixVente)}</Texte>
          {/* La hausse lue sur la facture se condense en goutte orange. */}
          {pastille > 0 && image < IMPACT ? (
            <g transform={`translate(161 ${100 + gy}) scale(${pastille * mix(1, 0.92, chute)} ${pastille * mix(1, 1.15, chute)}) translate(-161 -100)`}>
              <rect x={g.x} y={g.y} width={g.l} height={g.h} rx={g.r} fill={interpolateColors(goutte, [0, 1], [C.orangeFond, C.orange])} />
              <path d="M151.2 95C154 88 159 84 161 76C163 84 168 88 170.8 95Z" fill={C.orange} opacity={lineaire(goutte, 0.7, 1)} />
              <Texte x={161} y={104.6} t={13} g={600} c={C.orangeTexte} a="middle" o={1 - lineaire(goutte, 0, 0.35)}>+{euros(DONNEES.chocolat.nouveauPrix - DONNEES.chocolat.ancienPrix)}/kg</Texte>
            </g>
          ) : null}
          {anneau > 0 && anneau < 1 ? (
            <>
              <ellipse cx={161} cy={168} rx={12 + anneau * 78} ry={4 + anneau * 18} fill="none" stroke={C.orange} strokeWidth={6 * (1 - anneau)} />
              {[-1, -0.5, 0.5, 1].map((s) => (
                <circle key={s} cx={161 + s * anneau * 50} cy={162 - Math.sin(Math.PI * anneau) * (34 - Math.abs(s) * 12)} r={5 * (1 - anneau)} fill={C.orange} />
              ))}
            </>
          ) : null}
        </Dessin>
      </Calque>

      {[0, 1].map((i) => {
        const a = ressort(image, 12 + i * 4);
        const y = i * 108;
        const marge = i === 1;
        const fond = marge ? interpolateColors(chaud, [0, 1], [C.carte, C.orangeFond]) : C.carte;
        const bord = marge ? interpolateColors(chaud, [0, 1], [C.bordure, "#F3CFA0"]) : C.bordure;
        return a <= 0 ? null : (
          <Calque key={i} x={(1 - a) * 330 + sortie * 360} zoom={1 + pulse(image, IMPACT + i * 3, 12) * 0.03} origine={[455, 160 + y]}>
            <Dessin>
              <Carte b={{ x: 306, y: 112 + y, l: 298, h: 96, r: 10 }} fond={fond} bord={bord} ombre />
              <Texte x={324} y={138 + y} t={14} c={marge ? interpolateColors(chaud, [0, 1], [C.texteSecondaire, C.orangeTexte]) : C.texteSecondaire}>{marge ? T.marge : T.cout}</Texte>
              {marge
                ? compteur(324, 446, 294, pourcent(CALCULS.margeAvant), pourcent(mix(CALCULS.margeAvant, CALCULS.margeApres, roule)), "#A9764A", interpolateColors(chaud, [0, 1], [C.texte, C.orangeTexte]), C.orangeTexte)
                : compteur(324, 446, 186, euros(DONNEES.eclair.coutAvant), euros(mix(DONNEES.eclair.coutAvant, CALCULS.coutApres, roule)), "#929C97", C.texte, C.texteSecondaire)}
            </Dessin>
          </Calque>
        );
      })}
      <Titre image={image} lignes={PLAN.titres} debuts={[8, IMPACT + 2]} y={42} fin={duree - 2} />
    </AbsoluteFill>
  );
};
