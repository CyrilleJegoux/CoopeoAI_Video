import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COULEURS, PLANS, type Plan, SORTIE, calendrier } from "./config.ts";
import { Bientot, type PropsPlan } from "./composants/Base.tsx";
import { P01Accroche } from "./plans/P01Accroche.tsx";
import { P02Facture } from "./plans/P02Facture.tsx";
import { P03Ingredients } from "./plans/P03Ingredients.tsx";
import { P04Dictee } from "./plans/P04Dictee.tsx";
import { P05Preparation } from "./plans/P05Preparation.tsx";
import { P06Cout } from "./plans/P06Cout.tsx";

const COMPOSANTS: Partial<Record<(typeof PLANS)[number]["id"], React.FC<PropsPlan>>> = {
  accroche: P01Accroche,
  facture: P02Facture,
  ingredients: P03Ingredients,
  dictee: P04Dictee,
  preparation: P05Preparation,
  cout: P06Cout,
};

/** Plans actifs déjà construits, avec leur position dans le film. */
export const programme = () => calendrier((PLANS as readonly Plan[]).filter((p) => p.id in COMPOSANTS));
export const dureeProgramme = () => programme().reduce((s, p) => s + p.duree, 0);

export const Film: React.FC<{ photo: PropsPlan["photo"] }> = ({ photo }) => {
  const image = useCurrentFrame();
  const plans = programme();
  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.fond }}>
      {plans.map(({ plan, debut, duree }, i) => {
        const locale = image - debut;
        const suivant = plans[i + 1]?.plan.id;
        // Le plan reste sous le suivant le temps de finir sa sortie.
        if (locale < 0 || locale >= duree + (suivant ? SORTIE : 0)) return null;
        const Composant = COMPOSANTS[plan.id as keyof typeof COMPOSANTS]!;
        return (
          <AbsoluteFill key={plan.id}>
            <Composant image={locale} duree={duree} suivant={suivant} photo={photo} />
            {plan.bientot && locale >= 8 && locale < duree ? <Bientot /> : null}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
