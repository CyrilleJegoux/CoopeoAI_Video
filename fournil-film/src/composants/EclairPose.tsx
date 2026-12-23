import { Eclair } from "./Eclair.tsx";
import { ECHELLE, type PropsPlan } from "./Base.tsx";

/** L'éclair redressé, centré sur (x, y), largeur visible l : en unités du croquis. */
export const EclairPose: React.FC<{ x: number; y: number; l: number; photo: PropsPlan["photo"] }> = ({ x, y, l, photo }) => {
  const largeur = Math.min((l * ECHELLE) / 1.022, photo.largeur);
  return (
    <div style={{ position: "absolute", left: x * ECHELLE, top: y * ECHELLE, transform: "translate(-50%, -50%)" }}>
      <Eclair largeur={largeur} ratio={photo.hauteur / photo.largeur} redresse />
    </div>
  );
};
