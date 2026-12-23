import { AbsoluteFill, Easing, interpolate } from "remotion";
import { ECLAIR, PLANS } from "../config.ts";
import { Eclair } from "../composants/Eclair.tsx";
import { type PropsPlan, Titre } from "../composants/Base.tsx";
import { glisse, lineaire, mix, part, ressort } from "../mouvement.ts";

/** Point du glaçage (px dans la photo de 944 px) vers lequel la caméra plonge. */
const CIBLE = { x: 510, y: 178 };

export const P01Accroche: React.FC<PropsPlan> = ({ image, duree, suivant, photo }) => {
  const visee = ECLAIR.largeurPlan1;
  const largeur = ECLAIR.autoriserAgrandissement ? visee : Math.min(visee, photo.largeur);
  const k = largeur / 944;
  const centre = { x: 1200, y: 660 };
  const a = ressort(image, 0, 24);
  const derive = lineaire(image, 0, duree);
  const reflet = interpolate(image, [ECLAIR.reflet.debut, ECLAIR.reflet.debut + ECLAIR.reflet.duree], [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });

  const plonge = suivant === "facture";
  const p = part(image, duree - 4, duree + 12);
  const zoom = plonge ? Math.exp(p * Math.log(20)) : 1;
  // La cible glisse vers le centre de l'écran pendant que l'on s'approche.
  const c = { x: centre.x + (CIBLE.x - 472) * k, y: centre.y + (CIBLE.y - 258.5) * k };
  const v = glisse(image, duree - 4, duree + 9);
  const dx = plonge ? mix(c.x, 960, v) - c.x : -part(image, duree, duree + 14) * 2200;
  const dy = plonge ? mix(c.y, 540, v) - c.y : 0;

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${c.x}px ${c.y}px`, transform: `translate(${dx}px, ${dy}px) scale(${zoom})` }}>
        <div style={{ position: "absolute", left: centre.x, top: centre.y,
          transform: `translate(-50%, -50%) translateX(${(1 - a) * 1500}px) rotate(${(1 - a) * 7}deg) scale(${0.965 + derive * 0.035})` }}>
          <Eclair largeur={largeur} ratio={photo.hauteur / photo.largeur} ombre reflet={reflet} />
        </div>
      </div>
      <Titre image={image} lignes={PLANS[0].titres} debuts={[8, 58]} y={44} fin={duree + 6} />
    </AbsoluteFill>
  );
};
