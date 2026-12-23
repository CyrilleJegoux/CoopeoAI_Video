import { Img, staticFile } from "remotion";
import { ECLAIR } from "../config.ts";

type Props = {
  /** Largeur de la photo à l'écran, en px. */
  largeur: number;
  /** Proportion hauteur / largeur du fichier. */
  ratio: number;
  /** Remise à l'horizontale, pour les interfaces. */
  redresse?: boolean;
  ombre?: boolean;
  /** Avancée du reflet, de 0 (pas encore entré) à 1 (sorti). */
  reflet?: number;
  fichier?: string;
};

/** Toujours la photo fournie, jamais redessinée. L'ombre et le reflet sont des calques. */
export const Eclair: React.FC<Props> = ({ largeur, ratio, redresse, ombre, reflet = 0, fichier = ECLAIR.fichier }) => {
  const hauteur = largeur * ratio;
  const { x, y, flou, opacite } = ECLAIR.ombre;
  const k = largeur / 944;
  const image = { position: "absolute", inset: 0, width: largeur, height: hauteur } as const;
  const masque = `url(${staticFile(ECLAIR.masqueGlacage)})`;

  return (
    <div
      style={{
        position: "relative",
        width: largeur,
        height: hauteur,
        isolation: "isolate",
        transform: redresse ? `rotate(${ECLAIR.angleRedresse}deg)` : undefined,
      }}
    >
      <Img
        src={staticFile(fichier)}
        style={{
          ...image,
          filter: ombre
            ? `drop-shadow(${x * k}px ${y * k}px ${flou * k}px rgba(20,28,24,${opacite}))`
            : undefined,
        }}
      />
      {reflet > 0 && reflet < 1 ? (
        <div
          style={{
            ...image,
            overflow: "hidden",
            mixBlendMode: "screen",
            maskImage: masque,
            maskSize: "100% 100%",
            WebkitMaskImage: masque,
            WebkitMaskSize: "100% 100%",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "-60%",
              height: "220%",
              width: "26%",
              left: `${-45 + reflet * 155}%`,
              opacity: ECLAIR.reflet.opacite,
              transform: "rotate(-20deg)",
              background: `linear-gradient(90deg, transparent, ${ECLAIR.reflet.couleur}55 30%, ${ECLAIR.reflet.couleur} 52%, ${ECLAIR.reflet.couleur}44 68%, transparent)`,
            }}
          />
        </div>
      ) : null}
    </div>
  );
};
