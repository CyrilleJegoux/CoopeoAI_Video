import { AbsoluteFill, interpolateColors } from "remotion";
import { CALCULS, COULEURS as C, PLANS, POLICE, MESURE, pourcent } from "../config.ts";
import { Calque, Carte, Dessin, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { EclairPose } from "../composants/EclairPose.tsx";
import { glisse, lineaire, mix, mixBoite, part, ressort } from "../mouvement.ts";
import { CHOCOLATIER } from "./P13Commande.tsx";

const PLAN = PLANS[13];
const T = PLAN.textes;
/** Un message toutes les 2 secondes. */
const MESSAGES = [
  { qui: 0, t: 0, x: 80, y: 74, l: 304, h: 36, lignes: [T.m1a] },
  { qui: 1, t: MESURE, x: 296, y: 118, l: 264, h: 36, lignes: [T.m2a] },
  { qui: 0, t: 2 * MESURE, x: 80, y: 186, l: 340, h: 56, lignes: [T.m3a, T.m3b] },
  { qui: 1, t: 3 * MESURE, x: 224, y: 252, l: 336, h: 56, lignes: [T.m4a, T.m4b] },
];
const ETIQUETTE = 3 * MESURE + 52;

export const P14Equipe: React.FC<PropsPlan> = ({ image, duree, suivant, photo }) => {
  if (image >= duree && suivant === "boucle") return null;
  const n = ressort(image, 0, 14);
  const jointe = ressort(image, 2 * MESURE + 12);
  const etiquette = ressort(image, ETIQUETTE);
  const sortie = part(image, duree, duree + 12);

  return (
    <AbsoluteFill>
      <Calque x={-sortie * 700}>
        {MESSAGES.map((m, i) => {
          const cathy = m.qui === 0;
          const cx = cathy ? 54 : 586;
          const cy = m.y + m.h / 2 + (i === 2 ? -2 : 0);
          const a = i === 0 ? 1 : ressort(image, m.t);
          // L'autre personne écrit : trois points avant la réponse.
          const saisie = i > 0 ? lineaire(image, m.t - 26, m.t - 20) * (image < m.t ? 1 : 0) : 0;
          const avatar = i === 0 ? ressort(image, 7, 12) : ressort(image, m.t - 28, 12);
          const fond = cathy ? C.carte : C.vert;
          const b = i === 0 ? mixBoite(CHOCOLATIER, { x: m.x, y: m.y, l: m.l, h: m.h, r: 14 }, n) : { x: m.x, y: m.y, l: m.l, h: m.h, r: 14 };
          const lu = i === 0 ? lineaire(image, 9, 15) : lineaire(image, m.t + 2, m.t + 7);
          const coin: [number, number] = cathy ? [m.x, cy] : [m.x + m.l, cy];
          return (
            <Calque key={i}>
              <Dessin>
                <g transform={`translate(${cx} ${cy}) scale(${avatar})`}>
                  <circle r={17} fill={cathy ? C.vertClair : C.texte} />
                  <Texte x={0} y={5} t={14} g={POLICE.titre} c={cathy ? C.vertTexte : "#fff"} a="middle">{(cathy ? T.prenom1 : T.prenom2)[0]}</Texte>
                </g>
                {saisie > 0 ? (
                  <g opacity={saisie} transform={`translate(${cathy ? 108 : 532} ${cy})`}>
                    <Carte b={{ x: -28, y: -15, l: 56, h: 30, r: 14 }} fond={fond} bord={cathy ? C.bordure : C.vert} />
                    {[-1, 0, 1].map((k) => (
                      <circle key={k} cx={k * 11} cy={-3 * Math.max(0, Math.sin(image * 0.45 - k * 0.9))} r={3.2} fill={cathy ? C.texteSecondaire : "#fff"} />
                    ))}
                  </g>
                ) : null}
              </Dessin>
              {a > 0 ? (
                <Calque origine={coin} zoom={mix(0.3, 1, a)} opacite={Math.min(1, a * 3)}>
                  <Dessin>
                    <Carte b={b} fond={i === 0 ? interpolateColors(n, [0, 0.9], [C.vertClair, C.carte]) : fond} bord={cathy ? C.bordure : C.vert} ombre={cathy} />
                    {m.lignes.map((l, k) => (
                      <Texte key={k} x={m.x + 16} y={m.y + 23 + k * 20} t={14.5} g={500} c={cathy ? C.texte : "#fff"} o={lu}>{l}</Texte>
                    ))}
                  </Dessin>
                </Calque>
              ) : null}
            </Calque>
          );
        })}
        <Dessin><Trait d="M36 172h568" c={C.bordure} e={1.5} trace={glisse(image, 2 * MESURE - 26, 2 * MESURE - 10)} /></Dessin>
        {/* La recette, attachée au message. */}
        {jointe > 0 ? (
          <Calque origine={[430, 214]} zoom={jointe}>
            <Dessin>
              <rect x={432} y={200} width={156} height={28} rx={14} fill={C.orangeFond} />
              <Texte x={490} y={219} t={13} g={600} c={C.orangeTexte}>{T.jointe}, {pourcent(CALCULS.margeApres)}</Texte>
            </Dessin>
            <EclairPose x={464} y={214} l={40} photo={photo} />
          </Calque>
        ) : null}
        <Calque origine={[319, 318]} zoom={mix(1.4, 1, etiquette)} opacite={lineaire(image, ETIQUETTE, ETIQUETTE + 4)}>
          <Dessin>
            <rect x={224} y={318} width={190} height={24} rx={12} fill={C.vertClair} />
            <Texte x={319} y={335} t={13} g={600} c={C.vertTexte} a="middle">{T.etiquette}</Texte>
          </Dessin>
        </Calque>
      </Calque>
      <Titre image={image} lignes={PLAN.titres} debuts={[8]} y={44} fin={duree + 1} />
    </AbsoluteFill>
  );
};
