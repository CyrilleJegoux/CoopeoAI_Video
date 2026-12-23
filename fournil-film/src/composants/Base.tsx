import type { CSSProperties, ReactNode } from "react";
import { COULEURS, ETIQUETTE_BIENTOT, POLICE } from "../config.ts";
import { type Boite, part, ressort } from "../mouvement.ts";

/** Les plans sont dessinés dans le repère des croquis : 640 × 360, agrandi 3 fois. */
export const ECHELLE = 3;

export type PropsPlan = {
  /** Image locale du plan. Dépasse `duree` pendant la sortie. */
  image: number;
  duree: number;
  suivant?: string;
  photo: { largeur: number; hauteur: number };
  /** Fichiers facultatifs présents dans assets/. */
  fichiers?: { logo?: string; croque?: string; musique?: string; voix?: string };
};

type PropsCalque = { x?: number; y?: number; zoom?: number; angle?: number; opacite?: number; origine?: [number, number]; children: ReactNode };
/** Groupe déplaçable (dessins + photo), en unités du croquis. */
export const Calque: React.FC<PropsCalque> = ({ x = 0, y = 0, zoom = 1, angle = 0, opacite = 1, origine = [320, 180], children }) =>
  opacite <= 0 ? null : (
    <div style={{
      position: "absolute", inset: 0, opacity: opacite,
      transformOrigin: `${origine[0] * ECHELLE}px ${origine[1] * ECHELLE}px`,
      transform: `translate(${x * ECHELLE}px, ${y * ECHELLE}px) rotate(${angle}deg) scale(${zoom})`,
    }}>{children}</div>
  );

export const Dessin: React.FC<{ children: ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 640 360" width={1920} height={1080} fontFamily={POLICE.famille}
    style={{ position: "absolute", inset: 0, overflow: "visible"}}>
    {children}
  </svg>
);

type PropsTexte = { x: number; y: number; t: number; g?: number; c?: string; a?: "start" | "middle" | "end"; o?: number; tab?: boolean; style?: CSSProperties; children: ReactNode };
/** t = taille, g = graisse, c = couleur, a = alignement, o = opacité, tab = chiffres à largeur fixe (compteurs). */
export const Texte: React.FC<PropsTexte> = ({ x, y, t, g = POLICE.normal, c = COULEURS.texte, a = "start", o = 1, tab, style, children }) => (
  <text x={x} y={y} fontSize={t} fill={c} textAnchor={a} opacity={o} style={{ fontWeight: g, fontVariantNumeric: tab ? "tabular-nums" : undefined, ...style }}>{children}</text>
);

export const Trait: React.FC<{ d: string; c: string; e: number; tirets?: string; o?: number; trace?: number }> = ({ d, c, e, tirets, o = 1, trace }) =>
  trace !== undefined && trace <= 0 ? null : (
    <path d={d} fill="none" stroke={c} strokeWidth={e} strokeLinecap="round" strokeLinejoin="round" opacity={o}
      pathLength={trace === undefined ? undefined : 1}
      strokeDasharray={trace === undefined ? tirets : `${Math.min(1, trace)} 2`} />
  );

export const Carte: React.FC<{ b: Boite; fond?: string; bord?: string; ombre?: boolean; o?: number }> = ({ b, fond = COULEURS.carte, bord = COULEURS.bordure, ombre, o = 1 }) => (
  <rect x={b.x} y={b.y} width={b.l} height={b.h} rx={Math.min(b.r, b.h / 2, b.l / 2)} fill={fond} stroke={bord} opacity={o}
    style={ombre ? { filter: "drop-shadow(0 2px 5px rgba(31,41,37,.09))" } : undefined} />
);

export const Coche: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={9} fill={COULEURS.vert} />
      <Trait d="M-4 0l3 3 5-6" c="#fff" e={2} />
    </g>
  );

type PropsTitre = { image: number; lignes: readonly string[]; debuts: readonly number[]; y: number; fin: number; t?: number };
/** Titres : chaque ligne monte derrière son cache, puis reste parfaitement immobile. */
export const Titre: React.FC<PropsTitre> = ({ image, lignes, debuts, y, fin, t = 27 }) => (
  <Dessin>
    {lignes.map((l, i) => {
      const base = y + i * 33;
      const arrivee = ressort(image, debuts[i], 12);
      const depart = part(image, fin, fin + 8);
      const id = `cache-${y}-${debuts[i]}-${i}`;
      if (image < debuts[i] || depart >= 1) return null;
      return (
        <g key={l}>
          <clipPath id={id}><rect x={0} y={base - 26} width={640} height={35} /></clipPath>
          <g clipPath={`url(#${id})`}>
            <Texte x={36} y={base + (1 - arrivee) * 36 - depart * 36} t={t} g={POLICE.titre}>{l}</Texte>
          </g>
        </g>
      );
    })}
  </Dessin>
);

/** Doigt qui touche l'écran, pointe en (x, y). `appui` : 0 → 1 → 0. */
export const Doigt: React.FC<{ x: number; y: number; appui?: number; o?: number }> = ({ x, y, appui = 0, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {appui > 0 ? <circle cx={x} cy={y} r={8 + appui * 12} fill={COULEURS.texte} opacity={0.14 * appui} /> : null}
      <g transform={`translate(${x} ${y}) rotate(-14) scale(${1.05 - appui * 0.13}) translate(0 2)`} style={{ filter: "drop-shadow(0 2px 3px rgba(31,41,37,.25))" }}>
        <path d="M-4.5 3a4.5 4.5 0 019 0v13l9 2.2a7 7 0 015.3 7.6l-1.3 9a7 7 0 01-7 6h-9a8 8 0 01-6-2.8l-10.5-12.5a3.7 3.7 0 015.3-5.1l5.2 4.4z"
          fill="#fff" stroke={COULEURS.texte} strokeWidth={2} strokeLinejoin="round" />
      </g>
    </g>
  );

/** Petite flèche « avant → après ». */
export const Fleche: React.FC<{ x: number; y: number; c?: string; o?: number }> = ({ x, y, c = COULEURS.texte, o }) => (
  <Trait d={`M${x} ${y}h15m-6-5l6 5-6 5`} c={c} e={2} o={o} />
);

export const Bientot: React.FC = () => (
  <Dessin>
    <rect x={36} y={336} width={60} height={19} rx={9.5} fill={COULEURS.vert} />
    <Texte x={66} y={349.9} t={12.5} g={POLICE.fort} c="#fff" a="middle">{ETIQUETTE_BIENTOT}</Texte>
  </Dessin>
);
