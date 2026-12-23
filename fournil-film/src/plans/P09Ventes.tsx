import { AbsoluteFill, interpolateColors } from "remotion";
import { COULEURS as C, PLANS, POLICE, TEMPS } from "../config.ts";
import { Calque, Dessin, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { EclairPose } from "../composants/EclairPose.tsx";
import { glisse, lineaire, mix, mixBoite, part, pulse, ressort } from "../mouvement.ts";
import { barreVerte } from "./P08Planning.tsx";

const PLAN = PLANS[8];
const T = PLAN.textes;
const GRIS = "#929C97";
const ZONE = "#F3F5F4";
/** Chaque barre du planning se contracte en point : une percussion par arrivée. */
const POINTS = [
  { nom: T.p1, barre: 0, x: 150, y: 140, r: 12 },
  { nom: T.p3, barre: 1, x: 130, y: 250, r: 10 },
  { nom: T.p2, barre: 2, x: 374, y: 132, r: 17 },
  { nom: T.p4, barre: 3, x: 398, y: 262, r: 21 },
];
const POSE = (i: number) => TEMPS + i * (TEMPS / 2);
const GLISSE = 5 * TEMPS;
/** Place finale de l'éclair : reprise par le plan 10. */
export const ECLAIR_VENTES = { x: 524, y: 237, l: 88 };

export const P09Ventes: React.FC<PropsPlan> = ({ image, duree, suivant, photo }) => {
  const g = glisse(image, GLISSE, GLISSE + 32);
  const arrive = lineaire(image, GLISSE + 22, GLISSE + 34);
  const suivi = glisse(image, GLISSE - 6, GLISSE + 10) * (1 - glisse(image, GLISSE + 40, GLISSE + 60));
  const sortie = part(image, duree, duree + 12);
  const eclair = ressort(image, POSE(4) - 2);
  const xE = 522 + Math.sin(Math.PI * g) * 12 + g * 2;
  const yE = mix(128, ECLAIR_VENTES.y, g) + pulse(image, GLISSE + 31, 10) * 5;
  const zones = [
    { x: 72, y: 72, f: ZONE }, { x: 340, y: 72, f: C.vertClair }, { x: 72, y: 198, f: ZONE },
    { x: 340, y: 198, f: interpolateColors(arrive, [0, 1], [ZONE, C.orangeFond]) },
  ];

  return (
    <AbsoluteFill>
      <Calque zoom={1 + suivi * 0.06} origine={[470, 330]} opacite={1 - lineaire(image, duree + 4, duree + 13)} x={sortie * 120}>
        <Dessin>
          {zones.map((z, i) => {
            const a = ressort(image, 2 + i * 2, 12);
            return <rect key={i} x={z.x + 132 * (1 - a)} y={z.y + 61 * (1 - a)} width={264 * a} height={122 * a} fill={z.f} />;
          })}
          <g opacity={lineaire(image, 10, 18)}>
            <Texte x={84} y={94} t={14} g={600} c={C.texteSecondaire}>{T.enigmes}</Texte>
            <Texte x={592} y={94} t={14} g={600} c={C.vertTexte} a="end">{T.etoiles}</Texte>
            <Texte x={84} y={310} t={14} g={600} c={C.texteSecondaire}>{T.poids}</Texte>
            <Texte x={592} y={310} t={14} g={600} a="end" c={interpolateColors(arrive, [0, 1], [C.texteSecondaire, C.orangeTexte])}>{T.vaches}</Texte>
            <Texte x={338} y={342} t={14} g={500} c={C.texteSecondaire} a="middle">{T.axeX}</Texte>
            <g transform="rotate(-90 56 196)"><Texte x={56} y={196} t={14} g={500} c={C.texteSecondaire} a="middle">{T.axeY}</Texte></g>
          </g>
          {POINTS.map((p, i) => {
            const vol = glisse(image, POSE(i) - 14, POSE(i));
            const b = mixBoite(barreVerte(p.barre), { x: p.x - p.r, y: p.y - p.r, l: 2 * p.r, h: 2 * p.r, r: p.r }, vol);
            const choc = 1 + pulse(image, POSE(i), 8) * 0.22;
            return (
              <g key={p.nom}>
                <g transform={`translate(${b.x + b.l / 2} ${b.y + b.h / 2}) scale(${choc})`}>
                  <rect x={-b.l / 2} y={-b.h / 2} width={b.l} height={b.h} rx={Math.min(b.r, b.l / 2, b.h / 2)} fill={interpolateColors(vol, [0.5, 1], [C.vert, GRIS])} />
                </g>
                <Texte x={p.x + p.r + 6} y={p.y + 5} t={14} o={lineaire(image, POSE(i), POSE(i) + 6)}>{p.nom}</Texte>
              </g>
            );
          })}
          {/* Vendredi et samedi, déjà réunis, forment l'éclair. */}
          {[4, 5].map((i) => {
            const vol = glisse(image, POSE(4) - 16, POSE(4) - 1);
            const b = mixBoite(barreVerte(i), { x: 505, y: 115, l: 34, h: 34, r: 17 }, vol);
            return image < POSE(4) ? <rect key={i} x={b.x} y={b.y} width={b.l} height={b.h} rx={Math.min(b.r, b.l / 2)} fill={C.vert} /> : null;
          })}
          <circle cx={520} cy={132} r={17} fill="none" stroke={C.orange} strokeWidth={2} strokeDasharray="4 4" opacity={lineaire(g, 0.45, 0.7)} />
          <Trait d="M520 153C529 172 530 186 525 206m-7-8l7 9 9-6" c={C.orange} e={2.5} o={lineaire(g, 0.85, 1)} />
        </Dessin>
      </Calque>
      {eclair > 0 && (image < duree || suivant !== "simulation") ? (
        <Calque zoom={(1 + suivi * 0.06) * (1 - sortie)} origine={[470, 330]}>
          <Calque zoom={eclair} origine={[xE, yE]}>
            <EclairPose x={xE} y={yE} l={ECLAIR_VENTES.l} photo={photo} />
          </Calque>
          <Dessin>
            <Texte x={xE} y={yE + 33} t={15} g={POLICE.titre} a="middle" o={lineaire(image, POSE(4), POSE(4) + 6)}
              c={interpolateColors(arrive, [0, 1], [C.texte, C.orangeTexte])}>{T.eclair}</Texte>
          </Dessin>
        </Calque>
      ) : null}
      <Titre image={image} lignes={PLAN.titres} debuts={[8]} y={44} fin={duree - 2} />
    </AbsoluteFill>
  );
};
