import { AbsoluteFill, interpolateColors } from "remotion";
import { COULEURS as C, DONNEES, PLANS, POLICE, TEMPS, euros } from "../config.ts";
import { Calque, Carte, Coche, Dessin, Doigt, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { glisse, lineaire, mix, mixBoite, part, pulse, ressort } from "../mouvement.ts";

const PLAN = PLANS[11];
const T = PLAN.textes;
const { zones, beurreKg } = DONNEES.inventaire;
const PRIX_BEURRE = DONNEES.facture[1].prix;
const COMPTE = 22;
/** Un clic par zone, un par temps. */
const CLIC = zones.map((_, i) => (4 + i) * TEMPS);
/** Cadre du téléphone : repris par le plan 13. */
export const TELEPHONE = { x: 382, y: 18, l: 204, h: 380, r: 28 };

export const P12Inventaire: React.FC<PropsPlan> = ({ image, duree, suivant }) => {
  // L'espace rouge du plan 11 se replie et devient le téléphone.
  const n = ressort(image, 0, 14);
  const cadre = mixBoite({ x: 330, y: 62, l: 274, h: 218, r: 10 }, TELEPHONE, n);
  const ecran = lineaire(image, 9, 15);
  const sortie = part(image, duree, duree + 12);
  const total = zones.reduce((s, z, i) => s + z.valeur * glisse(image, CLIC[i], CLIC[i] + 9), 0);
  const kg = Math.round(beurreKg * glisse(image, COMPTE + 6, COMPTE + 24));
  const fond = Math.min(glisse(image, 0, 15), 1 - glisse(image, duree, duree + 13));
  const foyer = image < duree ? { x: 484, y: 180 } : { x: 143, y: 208 };

  // Le pouce compte le beurre, puis valide les zones.
  const etapes = [{ t: COMPTE, x: 540, y: 311 }, ...CLIC.map((t, i) => ({ t, x: 550, y: 101 + i * 50 }))];
  let px = 610, py = 420;
  etapes.forEach((e, i) => { const v = glisse(image, i === 0 ? e.t - 10 : e.t - 11, e.t - 2); px = mix(px, e.x, v); py = mix(py, e.y, v); });
  const parti = glisse(image, CLIC[3] + 5, CLIC[3] + 18);
  const appui = Math.max(...etapes.map((e, i) => i === 0
    ? lineaire(image, e.t - 2, e.t + 2) * (1 - lineaire(image, e.t + 22, e.t + 26)) : pulse(image, e.t - 3, 9)));

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: C.vertClair, clipPath: `circle(${fond * 1750}px at ${foyer.x * 3}px ${foyer.y * 3}px)` }} />
      <Calque x={-sortie * 340}>
        <Dessin>
          <g opacity={lineaire(image, 20, 28)}>
            <Texte x={36} y={192} t={15} g={500} c={C.texteSecondaire}>{T.valeur}</Texte>
            <Texte x={36} y={266} t={14} c={C.texteSecondaire}>{T.note}</Texte>
            <g transform={`translate(36 238) scale(${1 + pulse(image, CLIC[3] + 6, 12) * 0.06})`}>
              <Texte x={0} y={0} t={44} tab g={POLICE.titre}>{euros(total, 0)}</Texte>
            </g>
          </g>
        </Dessin>
      </Calque>
      {image < duree || suivant !== "commande" ? (
        <Calque y={sortie * 380}>
          <Dessin>
            <Carte b={cadre} fond={interpolateColors(n, [0, 0.45, 1], [C.rougeFond, C.rouge, C.texte])} bord="none" ombre />
            <g opacity={ecran}>
              <rect x={390} y={26} width={188} height={372} rx={21} fill="#fff" />
              <Texte x={406} y={62} t={17} g={POLICE.titre}>{T.ecran}</Texte>
              {zones.map((z, i) => {
                const y = 78 + i * 50;
                const fait = image >= CLIC[i];
                const active = !fait && image >= (i === 0 ? COMPTE : CLIC[i - 1]);
                return (
                  <g key={z.nom}>
                    <rect x={402} y={y} width={164} height={42} rx={9} fill={active ? C.vertClair : "#F3F5F4"} stroke={active ? C.vert : "#F3F5F4"} />
                    <Texte x={412} y={y + 18} t={13} g={600}>{z.nom}</Texte>
                    <Texte x={412} y={y + 35} t={13} c={C.texteSecondaire}>{euros(z.valeur, 0)}</Texte>
                    <circle cx={550} cy={y + 21} r={9} fill="#fff" stroke={active ? C.vert : GRIS_CERCLE} strokeWidth={2} />
                    <Coche x={550} y={y + 21} p={ressort(image, CLIC[i], 10)} />
                  </g>
                );
              })}
              <Texte x={406} y={302} t={14} g={600}>{T.beurre}</Texte>
              <Texte x={406} y={320} t={13} tab c={C.texteSecondaire}>{kg} kg = {euros(kg * PRIX_BEURRE)}</Texte>
              <circle cx={540} cy={309} r={18} fill={C.vert} />
              <Trait d="M533 309h14M540 302v14" c="#fff" e={2.5} />
              <Doigt x={px + parti * 70} y={py + parti * 200} appui={appui} o={image >= COMPTE - 10 && parti < 1 ? 1 : 0} />
            </g>
          </Dessin>
        </Calque>
      ) : null}
      <Titre image={image} lignes={PLAN.titres} debuts={[10, 24]} y={120} fin={duree - 2} />
    </AbsoluteFill>
  );
};
const GRIS_CERCLE = "#CDD4D0";
