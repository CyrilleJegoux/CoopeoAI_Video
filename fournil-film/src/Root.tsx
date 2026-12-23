import { getImageDimensions } from "@remotion/media-utils";
import { loadFont } from "@remotion/fonts";
import { Composition, Still, getStaticFiles, staticFile } from "remotion";
import { DUREE_FILM, ECLAIR, FORMAT, LOGOS, MESURE, SONS, PLANS, POLICE } from "./config.ts";
import { Film } from "./Film.tsx";
import { EclairSeul, PlancheEclair, type PropsEclair } from "./compositions/EclairSeul.tsx";

loadFont({ family: POLICE.famille, url: staticFile(POLICE.fichier), weight: "100 900" });

const mesurerPhoto = async ({ props }: { props: PropsEclair }) => {
  const { width, height } = await getImageDimensions(staticFile(ECLAIR.fichier));
  const presents = getStaticFiles().map((f) => f.name);
  const fichiers = {
    logo: LOGOS.find((l) => presents.includes(l)),
    musique: SONS.musique.find((m) => presents.includes(m)),
    voix: presents.includes(SONS.voix) ? SONS.voix : undefined,
    croque: presents.includes(ECLAIR.fichierCroque) ? ECLAIR.fichierCroque : undefined,
  };
  return { props: { ...props, fichiers, photo: { largeur: width, hauteur: height } } };
};
const propsDefaut: PropsEclair = { photo: { largeur: 944, hauteur: 517 } };
const cadre = { width: FORMAT.largeur, height: FORMAT.hauteur };

export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} {...cadre} fps={FORMAT.ips}
      durationInFrames={DUREE_FILM} defaultProps={propsDefaut} calculateMetadata={mesurerPhoto} />
    <Composition id="EclairSeul" component={EclairSeul} {...cadre} fps={FORMAT.ips}
      durationInFrames={PLANS[0].mesures * MESURE} defaultProps={propsDefaut} calculateMetadata={mesurerPhoto} />
    <Still id="PlancheEclair" component={PlancheEclair} {...cadre} defaultProps={propsDefaut} calculateMetadata={mesurerPhoto} />
  </>
);
