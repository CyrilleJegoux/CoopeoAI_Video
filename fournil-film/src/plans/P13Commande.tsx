import { AbsoluteFill, interpolateColors } from "remotion";
import { CALCULS, COULEURS as C, DONNEES, PLANS, POLICE, TEMPS, euros } from "../config.ts";
import { Calque, Carte, Dessin, Doigt, type PropsPlan, Texte, Titre, Trait } from "../composants/Base.tsx";
import { glisse, lineaire, mix, mixBoite, part, pulse, ressort } from "../mouvement.ts";
import { TELEPHONE } from "./P12Inventaire.tsx";

const PLAN = PLANS[12];
const T = PLAN.textes;
const Q = DONNEES.commande;
const APPUI = 4 * TEMPS;
/** Trois départs : un par fournisseur. */
const DEPART = [0, 1, 2].map((i) => APPUI + 5 + i * (TEMPS / 2));
const VOL = 17;
const PRODUITS = [
  { nom: "Beurre doux", q: `${Q.beurreKg}\u00A0kg`, y: 154, vers: 0, retard: 0 },
  { nom: "Lait entier", q: `${Q.laitL}\u00A0L`, y: 182, vers: 0, retard: 4 },
  { nom: "Farine T55", q: `${Q.sacsFarine * Q.kgParSac}\u00A0kg`, y: 210, vers: 1, retard: 0 },
  { nom: "Chocolat noir", q: `${Q.chocolatKg}\u00A0kg`, y: 238, vers: 2, retard: 0 },
];
const FOURNISSEURS = [
  { nom: T.laiterie, detail: T.detailLaiterie, montant: CALCULS.commande.laiterie, y: 92 },
  { nom: T.moulin, detail: T.detailMoulin, montant: CALCULS.commande.moulin, y: 172 },
  { nom: T.chocolatier, detail: T.detailChocolatier, montant: CALCULS.commande.chocolatier, y: 252 },
];
/** Carte du chocolatier : reprise par le plan 14. */
export const CHOCOLATIER = { x: 376, y: 252, l: 228, h: 68, r: 10 };
const bez = (a: number, b: number, c: number, d: number, t: number) =>
  (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;

export const P13Commande: React.FC<PropsPlan> = ({ image, duree, suivant }) => {
  // Le téléphone se pose et devient le panier.
  const n = ressort(image, 0, 14);
  const b = mixBoite(TELEPHONE, { x: 36, y: 92, l: 214, h: 232, r: 10 }, n);
  const sortie = part(image, duree, duree + 12);
  const doigt = glisse(image, APPUI - 16, APPUI - 3);
  const parti = glisse(image, APPUI + 6, APPUI + 18);
  const appui = pulse(image, APPUI - 3, 10);
  const secousse = pulse(image, APPUI + 2, 8);

  return (
    <AbsoluteFill>
      <Calque x={-sortie * 280} zoom={1 + secousse * 0.025} origine={[143, 208]}>
        <Dessin>
          <Carte b={b} fond={interpolateColors(n, [0, 0.7], [C.texte, C.carte])} ombre />
          <g opacity={lineaire(image, 9, 15)}>
            <Texte x={54} y={122} t={17} g={POLICE.titre}>{T.panier}</Texte>
          </g>
          {PRODUITS.map((p, i) => {
            const a = ressort(image, 13 + i * 4, 12);
            return a <= 0 ? null : (
              <g key={p.nom} opacity={Math.min(1, a * 1.5)} transform={`translate(${(1 - a) * -20} 0)`}>
                <Texte x={54} y={p.y} t={15}>{p.nom}</Texte>
                <Texte x={232} y={p.y} t={15} g={600} a="end">{p.q}</Texte>
              </g>
            );
          })}
          <g transform={`translate(143 285) scale(${ressort(image, 30, 12) * (1 - appui * 0.05)})`}>
            <rect x={-89} y={-21} width={178} height={42} rx={9} fill={appui > 0.3 ? C.vertFin : C.vert} />
            <Texte x={0} y={5} t={15} g={600} c="#fff" a="middle">{T.bouton} {euros(CALCULS.commande.total)}</Texte>
          </g>
        </Dessin>
      </Calque>
      <Dessin>
        {FOURNISSEURS.map((f, i) => (
          <Trait key={f.nom} d={`M250 208C310 208 320 ${f.y + 34} 372 ${f.y + 34}`} c={C.vert} e={3} trace={glisse(image, DEPART[i], DEPART[i] + VOL)} o={1 - lineaire(image, duree, duree + 5)} />
        ))}
        {FOURNISSEURS.map((f, i) => (
          <Trait key={f.nom} d={`M363 ${f.y + 28}l9 6-9 6`} c={C.vert} e={3} o={lineaire(image, DEPART[i] + VOL - 3, DEPART[i] + VOL) * (1 - lineaire(image, duree, duree + 5))} />
        ))}
      </Dessin>
      {FOURNISSEURS.map((f, i) => {
        if (i === 2 && image >= duree && suivant === "equipe") return null;
        const a = ressort(image, 20 + i * 5);
        const recu = DEPART[i] + VOL;
        const r = lineaire(image, recu, recu + 7);
        const vert = i === 2 ? r : 0;
        return a <= 0 ? null : (
          <Calque key={f.nom} x={(1 - a) * 260 + sortie * 280} zoom={1 + pulse(image, recu, 10) * 0.05} origine={[490, f.y + 34]}>
            <Dessin>
              <Carte b={{ x: 376, y: f.y, l: 228, h: 68, r: 10 }} ombre fond={interpolateColors(vert, [0, 1], [C.carte, C.vertClair])} bord={interpolateColors(vert, [0, 1], [C.bordure, C.vertBordure])} />
              <Texte x={392} y={mix(f.y + 40, f.y + 28, glisse(image, recu - 2, recu + 5))} t={16} g={POLICE.titre}>{f.nom}</Texte>
              <g opacity={r}>
                <Texte x={392} y={f.y + 50} t={14} c={C.texteSecondaire}>{f.detail}</Texte>
                <Texte x={590} y={f.y + 30} t={16} tab g={POLICE.titre} a="end">{euros(f.montant * glisse(image, recu, recu + 10))}</Texte>
                {i === 2 ? <Texte x={590} y={f.y + 50} t={14} g={600} c={C.vertTexte} a="end">{euros(DONNEES.chocolat.prixNegocie)}/kg</Texte> : null}
              </g>
            </Dessin>
          </Calque>
        );
      })}
      <Dessin>
        {PRODUITS.map((p) => {
          const debut = DEPART[p.vers] + p.retard;
          const t = glisse(image, debut, debut + VOL);
          if (image < debut || t >= 1) return null;
          const y1 = FOURNISSEURS[p.vers].y + 34;
          // La pastille sort de sa ligne, puis suit le chemin vers son fournisseur.
          const x = bez(100, 240, 320, 400, t), y = bez(p.y - 5, p.y - 5, y1, y1, t);
          const taille = mix(0.85, 1, Math.min(1, t * 5)) * mix(1, 0.8, t);
          const o = lineaire(t, 0, 0.06) * (1 - lineaire(t, 0.86, 0.97));
          return (
            <g key={p.nom} transform={`translate(${x} ${y}) scale(${taille})`} opacity={o}>
              <Carte b={{ x: -60, y: -15, l: 120, h: 30, r: 15 }} bord={C.vertBordure} ombre />
              <Texte x={0} y={5} t={14} g={600} a="middle">{p.nom}</Texte>
            </g>
          );
        })}
        <Doigt x={mix(260, 190, doigt) + parti * 60} y={mix(400, 292, doigt) + parti * 130} appui={appui} o={doigt > 0 && parti < 1 ? 1 : 0} />
      </Dessin>
      <Titre image={image} lignes={PLAN.titres} debuts={[9]} y={44} fin={duree - 2} />
    </AbsoluteFill>
  );
};
