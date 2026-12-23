import { AbsoluteFill, Easing, interpolate, interpolateColors } from "remotion";
import { CALCULS, COULEURS as C, DONNEES, PLANS, POLICE, TEMPS, euros, nombre } from "../config.ts";
import { Calque, Carte, Dessin, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { FACTURE, LIGNES_Y } from "../composants/Facture.tsx";
import { glisse, lineaire, mix, mixBoite, part, pulse, ressort } from "../mouvement.ts";

const PLAN = PLANS[1];
/** Une ligne lue par temps ; le chocolat tombe juste avant la 3e mesure. */
const LUE = [3, 4, 5, 6, 7].map((t) => t * TEMPS);
const HAUSSE = 8 * TEMPS;
const CHOCOLAT = "#3B1A10";

export const P02Facture: React.FC<PropsPlan> = ({ image, duree, suivant }) => {
  const recul = interpolate(image, [12, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0, 0.15, 1) });
  const sortie = part(image, duree, duree + 16);
  const panneau = mixBoite({ x: 44, y: 216, l: 320, h: 128, r: 6 }, { x: 44, y: 264, l: 320, h: 32, r: 6 }, recul);
  const orange = lineaire(image, LUE[4], LUE[4] + 8);
  const carte = ressort(image, LUE[4] + 4);
  const prix = mix(DONNEES.chocolat.ancienPrix, DONNEES.chocolat.nouveauPrix, glisse(image, HAUSSE - 8, HAUSSE + 3));
  const barre = glisse(image, HAUSSE - 8, HAUSSE);
  const badge = ressort(image, HAUSSE + 5, 12);

  // Le trait vert descend de ligne en ligne et s'arrête sous le chocolat.
  let traitY = 118;
  LUE.forEach((t, i) => { traitY = mix(traitY, LIGNES_Y[i] + 11, glisse(image, t - 9, t + 2)); });
  const trait = ressort(image, LUE[0] - 14, 12);

  return (
    <AbsoluteFill>
      <Calque zoom={mix(4.2, 1, recul)} origine={[204, 280]} x={mix(116, 0, recul) - sortie * 460} y={mix(-100, 0, recul)}
        angle={-sortie * 8} opacite={image < 12 ? 0 : 1}>
        <Calque angle={FACTURE.angle} origine={FACTURE.pivot}>
          <Dessin>
            <Carte b={{ x: 36, y: 78, l: 336, h: 250, r: 4 }} ombre />
            <Texte x={54} y={106} t={15} g={POLICE.titre}>{PLAN.textes.entete}</Texte>
            <Texte x={354} y={106} t={14} g={600} a="end">{euros(CALCULS.totalFacture)} HT</Texte>
            {DONNEES.facture.map((l, i) => {
              const y = LIGNES_Y[i];
              const lue = lineaire(image, LUE[i] - 4, LUE[i] + 2);
              const souleve = pulse(image, LUE[i] - 4, 16);
              const choc = i === 4;
              return (
                <g key={l.nom} transform={`translate(0 ${-souleve * 4})`}>
                  {choc ? (
                    <rect x={44} y={y - 22} width={320} height={32} rx={6} fill={C.orangeFond} opacity={orange} />
                  ) : (
                    <Carte b={{ x: 44, y: y - 22, l: 320, h: 32, r: 6 }} o={souleve} ombre />
                  )}
                  <g opacity={mix(0.5, 1, lue)}>
                    <Texte x={54} y={y} t={14} g={choc && orange > 0.5 ? 600 : 400}
                      o={image >= duree && suivant === "ingredients" && i !== 3 ? 0 : 1}>{l.nom}</Texte>
                    <Texte x={228} y={y} t={14} tab c={C.texteSecondaire} a="end">{l.quantite} {l.unite}</Texte>
                    <Texte x={286} y={y} t={14} tab a="end" g={choc && orange > 0.5 ? 650 : 400}
                      c={choc ? interpolateColors(orange, [0, 1], [C.texte, C.orangeTexte]) : C.texte}>{nombre(l.prix, 2)}</Texte>
                    <Texte x={354} y={y} t={14} tab a="end">{nombre(l.quantite * l.prix, 2)}</Texte>
                  </g>
                </g>
              );
            })}
            {recul < 1 ? (
              <rect x={panneau.x} y={panneau.y} width={panneau.l} height={panneau.h} rx={panneau.r} fill={CHOCOLAT}
                opacity={1 - lineaire(recul, 0.45, 0.95)} />
            ) : null}
          </Dessin>
        </Calque>
        {trait > 0 ? (
          <Dessin>
            <Trait d={`M${mix(200, 24, trait)} ${traitY + 6.4 * trait}L${mix(200, 384, trait)} ${traitY - 6.2 * trait}`} c={C.vert} e={4} />
          </Dessin>
        ) : null}
      </Calque>
      {/* Pendant la plongée, le chocolat remplit l'écran. */}
      {image < 12 ? <AbsoluteFill style={{ backgroundColor: CHOCOLAT, opacity: lineaire(image, 8, 11) }} /> : null}

      <Calque zoom={mix(0.6, 1, carte) * (1 - sortie * 0.5)} opacite={lineaire(image, LUE[4] + 4, LUE[4] + 8) * (1 - lineaire(sortie, 0.1, 0.6))} origine={[414, 226]} x={(1 - carte) * -40}>
        <Dessin>
          <Carte b={{ x: 414, y: 150, l: 196, h: 130, r: 10 }} ombre />
          <Texte x={430} y={178} t={15} g={600}>{DONNEES.facture[4].nom}</Texte>
          <Texte x={430} y={206} t={15} c={C.texteSecondaire}>{euros(DONNEES.chocolat.ancienPrix)}/kg</Texte>
          <Trait d="M430 201h72" c={C.texteSecondaire} e={1.5} trace={barre} />
          <Texte x={430} y={238} t={23} tab g={650} c={C.orangeTexte}>{euros(prix)}/kg</Texte>
          <g transform={`translate(484 260) scale(${badge})`}>
            <rect x={-54} y={-12} width={108} height={24} rx={12} fill={C.orangeFond} />
            <Texte x={0} y={5} t={13} g={600} c={C.orangeTexte} a="middle">+{euros(DONNEES.chocolat.nouveauPrix - DONNEES.chocolat.ancienPrix)}/kg</Texte>
          </g>
        </Dessin>
      </Calque>
      <Dessin>
        <Trait d="M372 270C392 268 398 240 414 226" c={C.orange} e={2} trace={glisse(image, LUE[4], LUE[4] + 9)} o={1 - lineaire(image, duree, duree + 4)} />
      </Dessin>
      <Titre image={image} lignes={PLAN.titres} debuts={[26]} y={44} fin={duree - 2} />
    </AbsoluteFill>
  );
};
