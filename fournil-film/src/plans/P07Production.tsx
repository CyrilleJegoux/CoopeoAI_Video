import { AbsoluteFill, Easing, interpolate } from "remotion";
import { COULEURS as C, DONNEES, PLANS, POLICE, TEMPS, nombre } from "../config.ts";
import { Calque, Carte, Dessin, Doigt, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { EclairPose } from "../composants/EclairPose.tsx";
import { glisse, lineaire, mix, part, pulse, ressort } from "../mouvement.ts";

const PLAN = PLANS[6];
const T = PLAN.textes;
const { avant, apres } = DONNEES.production;
const { recette } = DONNEES.eclair;
const APPUI = 2 * TEMPS;
/** La plaque : 10 éclairs par rangée. Partagée avec le plan 8. */
export const PLAQUE = { x: 50, y: 99, l: 186, h: 73, r: 6 };
export const GRIS_PLAQUE = "#CDD4D0";
const COLONNES = 10;
const RANGEES = Math.ceil(apres / COLONNES);

const caseDe = (i: number) => ({
  x: PLAQUE.x + 3 + (PLAQUE.l - 6) * (((i % COLONNES) + 0.5) / COLONNES),
  y: PLAQUE.y + 2 + (PLAQUE.h - 4) * ((Math.floor(i / COLONNES) + 0.5) / RANGEES),
});

const LIGNES = [
  { nom: T.pate, g: recette.pate, y: 175 },
  { nom: T.creme, g: recette.creme, y: 231 },
  { nom: T.glacage, g: recette.glacage, y: 287 },
];
const poids = (g: number) => (g < 1000 ? `${Math.round(g)}\u00A0g` : `${nombre(g / 1000, 1)}\u00A0kg`);

export const P07Production: React.FC<PropsPlan> = ({ image, duree, suivant, photo }) => {
  const n = ressort(image, 0, 14);
  const cartes = [ressort(image, 3), ressort(image, 8)];
  const sortie = part(image, duree, duree + 12);
  const range = glisse(image, 17, 27);
  const quantite = Math.round(interpolate(image, [APPUI, APPUI + 28], [avant, apres],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.5, 0, 0.3, 1) }));
  // Le doigt reste appuyé : le compteur s'emballe.
  const appui = lineaire(image, APPUI - 3, APPUI) * (1 - lineaire(image, APPUI + 24, APPUI + 28));
  const doigt = glisse(image, APPUI - 14, APPUI - 3);
  const depart = glisse(image, APPUI + 28, APPUI + 40);
  const enPlaque = image < duree || suivant !== "planning";

  return (
    <AbsoluteFill>
      <Calque x={-(1 - cartes[0]) * 300 - sortie * 300}>
        <Dessin>
          <Carte b={{ x: 36, y: 92, l: 214, h: 220, r: 10 }} ombre />
          <Texte x={143} y={194} t={14} c={C.texteSecondaire} a="middle">{T.quantite}</Texte>
          <circle cx={72} cy={244} r={20} fill="#F3F5F4" />
          <Trait d="M65 244h14" c={C.texte} e={2.5} />
          <g transform={`translate(214 244) scale(${1 - appui * 0.12})`}>
            <circle r={20} fill={C.vert} />
            <Trait d="M-7 0h14M0 -7v14" c="#fff" e={2.5} />
          </g>
          <g transform={`translate(143 244) scale(${1 + pulse(image, APPUI + 26, 10) * 0.12})`}>
            <Texte x={0} y={13} t={38} tab g={POLICE.titre} a="middle">{quantite}</Texte>
          </g>
          <Texte x={143} y={292} t={13} c={C.texteSecondaire} a="middle" o={lineaire(image, APPUI + 6, APPUI + 14)}>{T.auLieuDe}</Texte>
        </Dessin>
      </Calque>
      {enPlaque ? (
        <>
          <Dessin>
            <Carte b={{ ...PLAQUE, x: PLAQUE.x + (1 - range) * 93, l: PLAQUE.l * range }} fond={GRIS_PLAQUE} bord={GRIS_PLAQUE} o={lineaire(range, 0, 0.3)} />
          </Dessin>
          {range <= 0 ? <EclairPose x={mix(161, 143, n)} y={mix(194, 132, n)} l={mix(250, 150, n)} photo={photo} /> : null}
          {/* L'éclair se démultiplie : une première rangée de 10. */}
          {range > 0 && range < 1 ? Array.from({ length: avant }, (_, i) => {
            const c = caseDe(i);
            return <EclairPose key={i} x={mix(143, c.x, range)} y={mix(132, c.y, range)} l={mix(150, 15.6, range)} photo={photo} />;
          }) : null}
          {range >= 1 ? <Plaque combien={quantite} photo={photo} /> : null}
        </>
      ) : null}

      <Calque x={(1 - cartes[1]) * 350 + sortie * 360}>
        <Dessin>
          <Carte b={{ x: 272, y: 92, l: 332, h: 220, r: 10 }} ombre />
          <Texte x={290} y={122} t={16} g={POLICE.titre}>{T.fiche}</Texte>
          {LIGNES.map((l) => (
            <g key={l.nom}>
              <Trait d={`M290 ${l.y - 35}h296`} c={C.bordure} e={1.5} />
              <Texte x={290} y={l.y} t={15}>{l.nom}</Texte>
              <Texte x={500} y={l.y} t={13} c="#929C97" a="end" o={lineaire(image, APPUI + 2, APPUI + 12)}>{poids(l.g * avant)}</Texte>
              <Texte x={586} y={l.y + 1} t={20} tab g={POLICE.titre} c={C.vertTexte} a="end">{poids(l.g * quantite)}</Texte>
            </g>
          ))}
        </Dessin>
      </Calque>
      <Dessin>
        <Doigt x={mix(300, 214, doigt) + depart * 60} y={mix(380, 246, doigt) + depart * 150} appui={appui} o={doigt > 0 && depart < 1 ? 1 : 0} />
      </Dessin>
      <Titre image={image} lignes={PLAN.titres} debuts={[8]} y={44} fin={duree - 2} />
    </AbsoluteFill>
  );
};

/** Les éclairs se rangent sur la plaque, rangée par rangée. */
export const Plaque: React.FC<{ combien: number; photo: PropsPlan["photo"]; taille?: number }> = ({ combien, photo, taille = 1 }) => (
  <>
    {Array.from({ length: combien }, (_, i) => (
      <EclairPose key={i} photo={photo} l={15.6 * taille} {...caseDe(i)} />
    ))}
  </>
);
