import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COULEURS, type PLANS, SORTIE, calendrier } from "./config.ts";
import { Bientot, type PropsPlan } from "./composants/Base.tsx";
import { P01Accroche } from "./plans/P01Accroche.tsx";
import { P02Facture } from "./plans/P02Facture.tsx";
import { P03Ingredients } from "./plans/P03Ingredients.tsx";
import { P04Dictee } from "./plans/P04Dictee.tsx";
import { P05Preparation } from "./plans/P05Preparation.tsx";
import { P06Cout } from "./plans/P06Cout.tsx";
import { P07Production } from "./plans/P07Production.tsx";
import { P08Planning } from "./plans/P08Planning.tsx";
import { P09Ventes } from "./plans/P09Ventes.tsx";
import { P10Simulation } from "./plans/P10Simulation.tsx";
import { P11Ecarts } from "./plans/P11Ecarts.tsx";
import { P12Inventaire } from "./plans/P12Inventaire.tsx";
import { P13Commande } from "./plans/P13Commande.tsx";
import { P14Equipe } from "./plans/P14Equipe.tsx";
import { P15Boucle } from "./plans/P15Boucle.tsx";
import { P16Signature } from "./plans/P16Signature.tsx";

const COMPOSANTS: Record<(typeof PLANS)[number]["id"], React.FC<PropsPlan>> = {
  accroche: P01Accroche,
  facture: P02Facture,
  ingredients: P03Ingredients,
  dictee: P04Dictee,
  preparation: P05Preparation,
  cout: P06Cout,
  production: P07Production,
  planning: P08Planning,
  ventes: P09Ventes,
  simulation: P10Simulation,
  ecarts: P11Ecarts,
  inventaire: P12Inventaire,
  commande: P13Commande,
  equipe: P14Equipe,
  boucle: P15Boucle,
  signature: P16Signature,
};

export const Film: React.FC<Pick<PropsPlan, "photo" | "fichiers">> = ({ photo, fichiers }) => {
  const image = useCurrentFrame();
  const plans = calendrier();
  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.fond }}>
      {plans.map(({ plan, debut, duree }, i) => {
        const locale = image - debut;
        const suivant = plans[i + 1]?.plan.id;
        // Le plan reste sous le suivant le temps de finir sa sortie.
        if (locale < 0 || locale >= duree + (suivant ? SORTIE : 0)) return null;
        const Composant = COMPOSANTS[plan.id as keyof typeof COMPOSANTS];
        return (
          <AbsoluteFill key={plan.id}>
            <Composant image={locale} duree={duree} suivant={suivant} photo={photo} fichiers={fichiers} />
            {plan.bientot && locale >= 8 && locale < duree ? <Bientot /> : null}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
