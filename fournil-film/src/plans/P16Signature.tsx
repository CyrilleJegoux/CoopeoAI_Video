import { AbsoluteFill, Img, staticFile } from "remotion";
import { COULEURS as C, ECLAIR, PLANS, POLICE, TEMPS } from "../config.ts";
import { Eclair } from "../composants/Eclair.tsx";
import { Dessin, type PropsPlan, Texte } from "../composants/Base.tsx";
import { glisse, mix, ressort } from "../mouvement.ts";

const PLAN = PLANS[15];
/** Dernière note : la bouchée, si la photo de l'éclair croqué est fournie. */
export const CROC = 6 * TEMPS;

export const P16Signature: React.FC<PropsPlan> = ({ image, photo, fichiers }) => {
  const vert = glisse(image, 0, 15);
  const n = glisse(image, 1, 19);
  const largeur = ECLAIR.autoriserAgrandissement ? ECLAIR.largeurPlan16 : Math.min(ECLAIR.largeurPlan16, photo.largeur);
  const depart = (196 * 3) / 1.022 / largeur;
  const [logo, marque, signature] = PLAN.titres;
  const croque = fichiers?.croque && image >= CROC ? fichiers.croque : undefined;
  const ligne = (debut: number) => { const a = ressort(image, debut, 14); return { a, dy: (1 - a) * 22, o: Math.min(1, a * 1.6) }; };
  const l = [ligne(13), ligne(18), ligne(2 * TEMPS), ligne(2 * TEMPS + 10)];

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: C.vertFin, clipPath: `ellipse(${vert * 1500}px ${vert * 1150}px at 960px 558px)` }} />
      <div style={{ position: "absolute", left: mix(960, 1165 + largeur / 2, n), top: mix(492, 788, n),
        transform: `translate(-50%, -50%) rotate(${mix(ECLAIR.angleRedresse, 0, n)}deg) scale(${mix(depart, 1, n)})` }}>
        <Eclair largeur={largeur} ratio={photo.hauteur / photo.largeur} ombre fichier={croque} />
      </div>
      {fichiers?.logo ? (
        <Img src={staticFile(fichiers.logo)} style={{ position: "absolute", left: 168, top: 240 + l[0].dy * 3, height: 180, opacity: l[0].o }} />
      ) : null}
      <Dessin>
        {fichiers?.logo ? null : <Texte x={56} y={136 + l[0].dy} t={62} g={POLICE.titre} c="#fff" o={l[0].o}>{logo}</Texte>}
        <Texte x={58} y={166 + l[1].dy} t={19} g={500} c={C.vertBordure} o={l[1].o}>{marque}</Texte>
        <Texte x={56} y={232 + l[2].dy} t={29} g={600} c="#fff" o={l[2].o}>{signature}</Texte>
        <Texte x={56} y={318 + l[3].dy} t={16} g={500} c={C.vertBordure} o={l[3].o}>{PLAN.textes.adresse}</Texte>
      </Dessin>
    </AbsoluteFill>
  );
};
