import { getImageDimensions } from "@remotion/media-utils";
import { loadFont } from "@remotion/fonts";
import { Composition, Still, staticFile } from "remotion";
import { ECLAIR, FORMAT, MESURE, PLANS, POLICE } from "./config.ts";
import { Film, dureeProgramme } from "./Film.tsx";
import { EclairSeul, PlancheEclair, type PropsEclair } from "./compositions/EclairSeul.tsx";

loadFont({ family: POLICE.famille, url: staticFile(POLICE.fichier), weight: "100 900" });

const mesurerPhoto = async ({ props }: { props: PropsEclair }) => {
  const { width, height } = await getImageDimensions(staticFile(ECLAIR.fichier));
  return { props: { ...props, photo: { largeur: width, hauteur: height } } };
};
const propsDefaut: PropsEclair = { photo: { largeur: 944, hauteur: 517 } };
const cadre = { width: FORMAT.largeur, height: FORMAT.hauteur };

export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} {...cadre} fps={FORMAT.ips}
      durationInFrames={dureeProgramme()} defaultProps={propsDefaut} calculateMetadata={mesurerPhoto} />
    <Composition id="EclairSeul" component={EclairSeul} {...cadre} fps={FORMAT.ips}
      durationInFrames={PLANS[0].mesures * MESURE} defaultProps={propsDefaut} calculateMetadata={mesurerPhoto} />
    <Still id="PlancheEclair" component={PlancheEclair} {...cadre} defaultProps={propsDefaut} calculateMetadata={mesurerPhoto} />
  </>
);
