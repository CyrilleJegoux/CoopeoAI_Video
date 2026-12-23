import { AbsoluteFill, interpolateColors } from "remotion";
import { COULEURS as C, DICTEE, DONNEES, PLANS, POLICE } from "../config.ts";
import { Calque, Carte, Coche, Dessin, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { glisse, lineaire, mix, mixBoite, part, ressort } from "../mouvement.ts";

const PLAN = PLANS[3];
const MOTS = PLAN.textes.phrase.split(" ");
const BARRES = [14, 30, 48, 26, 56, 38, 20, 44, 28, 12];
const FIN = DICTEE.debut + DICTEE.duree;
/** Début de chaque mot, au prorata de sa longueur. */
const total = MOTS.reduce((s, m) => s + m.length + 1, 0);
const DEBUTS = MOTS.map((_, i) => DICTEE.debut + (MOTS.slice(0, i).reduce((s, m) => s + m.length + 1, 0) / total) * DICTEE.duree);
const PHRASE = { x: 222, y: 174, l: 382, h: 58, r: 14 };
const LIGNE = { x: 222, y: 262, l: 382, h: 50, r: 10 };

export const P04Dictee: React.FC<PropsPlan> = ({ image, duree, suivant }) => {
  // L'étiquette verte du plan 3 devient le halo du micro.
  const naissance = ressort(image, 0, 14);
  const halo = mixBoite({ x: 340, y: 292, l: 170, h: 24, r: 12 }, { x: 54, y: 130, l: 148, h: 148, r: 74 }, naissance);
  const parle = lineaire(image, DICTEE.debut - 4, DICTEE.debut + 2) * (1 - lineaire(image, FIN, FIN + 6));
  const souffle = 1 + 0.07 * parle * Math.abs(Math.sin(image * 0.55));
  const micro = ressort(image, 7, 12);
  const sortie = part(image, duree, duree + 11);
  const ecran = ressort(image, 9, 12);
  const chute = glisse(image, FIN + 3, FIN + 14);
  const ligne = mixBoite(PHRASE, LIGNE, chute);
  const ecrit = lineaire(image, FIN + 10, FIN + 16);

  return (
    <AbsoluteFill>
      <Calque x={-sortie * 260}>
        <Dessin>
          <g transform={`translate(${halo.x + halo.l / 2} ${halo.y + halo.h / 2}) scale(${souffle})`}>
            <rect x={-halo.l / 2} y={-halo.h / 2} width={halo.l} height={halo.h} rx={Math.min(halo.r, halo.h / 2)} fill={C.vertClair} />
          </g>
          <g transform={`translate(128 204) scale(${micro})`}>
            <circle r={52} fill={C.vert} />
            <rect x={-11} y={-32} width={22} height={40} rx={11} fill="#fff" />
            <Trait d="M-22 -4a22 22 0 0044 0M0 18v12" c="#fff" e={4} />
          </g>
        </Dessin>
      </Calque>
      {/* La phrase se comprime, glisse sous son cadre et devient la ligne de recette. */}
      {chute > 0 && (image < duree || suivant !== "preparation") ? (
        <Calque x={sortie * 440}>
          <Dessin>
            <Carte b={{ ...ligne, x: ligne.x + Math.sin(Math.PI * chute) * 60, l: ligne.l - Math.sin(Math.PI * chute) * 120 }}
              fond={interpolateColors(chute, [0, 0.45, 1], [C.texte, C.vert, C.vertClair])} bord={interpolateColors(chute, [0, 0.45, 1], [C.texte, C.vert, C.vertBordure])} />
            <g opacity={ecrit}>
              <Texte x={266} y={292} t={15} g={600}>{PLAN.textes.ligne}</Texte>
              <Texte x={586} y={292} t={15} g={POLICE.titre} a="end">{DONNEES.eclair.recette.creme} g</Texte>
            </g>
            <Coche x={246} y={287} p={ressort(image, FIN + 14, 10)} />
          </Dessin>
        </Calque>
      ) : null}
      <Calque x={sortie * 440}>
        <Dessin>
          {BARRES.map((h, i) => {
            const a = ressort(image, 9 + i * 0.6, 10);
            const voix = 0.5 + 0.5 * Math.sin(image * 0.9 + i * 1.9) * Math.sin(image * 0.37 + i * 0.8);
            const haut = a * mix(h, 8 + 58 * voix, parle);
            const x = 226 + i * 13;
            return a <= 0 ? null : <Trait key={i} d={`M${x} ${132 - haut / 2}v${Math.max(0.1, haut)}`} c={C.vert} e={5} />;
          })}
          {ecran > 0 ? (
            <g transform={`translate(413 203) scale(${ecran}) translate(-413 -203)`}>
              <Carte b={PHRASE} fond={C.texte} bord={C.texte} />
              <text x={242} y={209} fontSize={16} fill="#fff" style={{ fontWeight: 500 }}>
                {MOTS.map((m, i) => <tspan key={i} opacity={lineaire(image, DEBUTS[i], DEBUTS[i] + 3)}>{m}{i < MOTS.length - 1 ? " " : ""}</tspan>)}
              </text>
            </g>
          ) : null}
          <Trait d="M413 236v20" c={C.vertBordure} e={3} trace={lineaire(image, FIN + 8, FIN + 14)} />
        </Dessin>
      </Calque>
      <Titre image={image} lignes={PLAN.titres} debuts={[7]} y={44} fin={duree - 2} />
    </AbsoluteFill>
  );
};
