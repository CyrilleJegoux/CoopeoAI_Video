import { AbsoluteFill } from "remotion";
import { COULEURS as C, PLANS, POLICE, TEMPS } from "../config.ts";
import { Calque, Carte, Dessin, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { glisse, lineaire, mix, part, pulse, ressort } from "../mouvement.ts";
import { BOUTON } from "./P10Simulation.tsx";

const PLAN = PLANS[10];
const T = PLAN.textes;
const GRIS = "#929C97";
const ROUGE_TEXTE = "#A32F2F";
/** 4 s de calme, puis les courbes s'écartent sur la 3e mesure. */
const ECART = 8 * TEMPS;
const PISTES = 11 * TEMPS;

type Segment = [number, number, number, number, number, number, number, number];
const HAUT: Segment[] = [[56, 204, 110, 186, 150, 190, 200, 158], [200, 158, 250, 126, 270, 128, 292, 116]];
const BAS = HAUT.map((s) => s.map((v, i) => (i % 2 ? v + 22 : v)) as Segment);
const ACHATS: Segment[] = [[350, 204, 400, 188, 440, 178, 490, 146], [490, 146, 540, 114, 560, 112, 586, 98]];
const VENTES: Segment[] = [[350, 226, 400, 216, 440, 208, 490, 206], [490, 206, 540, 204, 560, 200, 586, 196]];

/** Hauteur de la courbe à l'abscisse x (recherche par moitiés). */
const hauteur = (segments: Segment[], x: number) => {
  const s = segments.find((q) => x <= q[6]) ?? segments[segments.length - 1];
  const b = (k: number, t: number) => (1 - t) ** 3 * s[k] + 3 * (1 - t) ** 2 * t * s[k + 2] + 3 * (1 - t) * t * t * s[k + 4] + t ** 3 * s[k + 6];
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (b(0, m) < x) lo = m; else hi = m; }
  return b(1, (lo + hi) / 2);
};
/** Courbe tracée jusqu'à x, point par point. */
const points = (segments: Segment[], fin: number) => {
  const debut = segments[0][0];
  const pas = Math.max(1, Math.ceil((fin - debut) / 3));
  return Array.from({ length: pas + 1 }, (_, i) => { const x = mix(debut, fin, i / pas); return `${x.toFixed(2)} ${hauteur(segments, x).toFixed(2)}`; });
};

export const P11Ecarts: React.FC<PropsPlan> = ({ image, duree, suivant }) => {
  const carte = ressort(image, 3);
  const cede = glisse(image, ECART - 18, ECART - 2);
  const calme = mix(56, 292, lineaire(image, 14, ECART - 14));
  const seconde = ressort(image, ECART - 12);
  const xE = mix(350, 586, glisse(image, ECART - 2, ECART + 30));
  const sortie = part(image, duree, duree + 12);
  const cam = { zoom: mix(1.2, 1, cede), x: mix(147, 0, cede) - sortie * 340, y: mix(18, 0, cede) };
  const pose = glisse(image, 0, 13);
  const depart = { x: 320 + (56 - 173) * 1.2, y: 189 + (204 - 171) * 1.2 };
  const bilan = ressort(image, ECART + 24, 12);
  const pistes = [
    { t: T.piste1, x: 213, l: 74 }, { t: T.piste2, x: 305, l: 86 }, { t: T.piste3, x: 456, l: 192 },
  ];
  const haut = points(HAUT, calme), bas = points(BAS, calme);
  const achats = points(ACHATS, xE), ventes = points(VENTES, xE);

  return (
    <AbsoluteFill>
      <Calque {...cam} origine={[173, 171]}>
        <Calque y={(1 - carte) * 320}>
          <Dessin>
            <Carte b={{ x: 36, y: 62, l: 274, h: 218, r: 10 }} ombre />
            <g transform={`translate(100 88) scale(${ressort(image, 30, 12)})`}>
              <rect x={-48} y={-12} width={96} height={24} rx={12} fill={C.vertClair} />
              <Texte x={0} y={5} t={13} g={600} c={C.vertTexte} a="middle">{T.bien}</Texte>
            </g>
            <Texte x={74} y={262} t={14} g={600} c={C.vertTexte}>{T.achats}</Texte>
            <Texte x={140} y={262} t={14} g={500} c={C.texteSecondaire}>{T.ventes}</Texte>
            {pose >= 1 ? (
              <>
                <Trait d={`M${bas.join("L")}`} c={GRIS} e={4} />
                <Trait d={`M${haut.join("L")}`} c={C.vert} e={4} />
                <circle cx={calme} cy={hauteur(BAS, calme)} r={5} fill="#fff" stroke={GRIS} strokeWidth={3} />
                <circle cx={calme} cy={hauteur(HAUT, calme)} r={5} fill="#fff" stroke={C.vert} strokeWidth={3} />
              </>
            ) : null}
          </Dessin>
        </Calque>
      </Calque>
      {/* Le bouton du curseur devient la tête de la courbe des achats. */}
      {pose < 1 ? (
        <Dessin>
          <circle cx={mix(BOUTON.x, depart.x, pose)} cy={mix(BOUTON.y, depart.y, pose)} r={mix(14, 6, pose)} fill="#fff" stroke={C.vert} strokeWidth={4} />
        </Dessin>
      ) : null}

      {seconde > 0 && (image < duree || suivant !== "inventaire") ? (
        <Calque x={(1 - seconde) * 310 + sortie * 330}>
          <Dessin>
            <Carte b={{ x: 330, y: 62, l: 274, h: 218, r: 10 }} bord={image > ECART + 8 ? "#F0B9B9" : C.bordure} ombre />
            {image > ECART ? (
              <>
            <path d={`M${achats.join("L")}L${[...ventes].reverse().join("L")}Z`} fill={C.rougeFond} />
            <Trait d={`M${ventes.join("L")}`} c={GRIS} e={4} />
            <Trait d={`M${achats.join("L")}`} c={image > ECART + 4 ? C.rouge : C.vert} e={4} />
              </>
            ) : null}
            <g transform={`translate(410 88) scale(${ressort(image, ECART + 14, 12)})`}>
              <rect x={-64} y={-12} width={128} height={24} rx={12} fill={C.rougeFond} />
              <Texte x={0} y={5} t={13} g={600} c={ROUGE_TEXTE} a="middle">{T.ecart}</Texte>
            </g>
            <Texte x={350} y={262 + (1 - bilan) * 8} t={15} g={POLICE.titre} c={ROUGE_TEXTE} o={Math.min(1, bilan)}>{T.bilan}</Texte>
          </Dessin>
        </Calque>
      ) : null}
      <Dessin>
        {pistes.map((p, i) => {
          const debut = PISTES + i * (TEMPS / 2);
          const a = ressort(image, debut, 10);
          return a <= 0 ? null : (
            <g key={p.t} transform={`translate(${p.x} ${314 + sortie * 70}) scale(${mix(1.5, 1, a) + pulse(image, debut, 6) * 0.06})`} opacity={lineaire(image, debut, debut + 3)}>
              <rect x={-p.l / 2} y={-12} width={p.l} height={24} rx={12} fill={C.texte} />
              <Texte x={0} y={5} t={13} g={600} c="#fff" a="middle">{p.t}</Texte>
            </g>
          );
        })}
      </Dessin>
      <Titre image={image} lignes={PLAN.titres} debuts={[8]} y={42} t={25} fin={duree - 2} />
    </AbsoluteFill>
  );
};
