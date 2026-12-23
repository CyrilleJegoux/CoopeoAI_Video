// Compare les chiffres affichés aux valeurs du brief et contrôle les durées.
import { CALCULS, DONNEES, MESURE, PLANS, calendrier, euros, pourcent, nombre } from "../src/config.ts";

const net = (s: string) => s.replace(/\u00A0/g, " ");
const attendu: [string, string, string][] = [
  ["Total facture", euros(CALCULS.totalFacture), "253,00 €"],
  ["Coût de l'éclair", euros(CALCULS.coutApres), "0,93 €"],
  ["Marge avant", pourcent(CALCULS.margeAvant), "75 %"],
  ["Marge après", pourcent(CALCULS.margeApres), "71 %"],
  ["Marge à 3,40 €", pourcent(CALCULS.margeSimulee, 1), "72,7 %"],
  ["Pâte", nombre(CALCULS.productionKg.pate, 1), "4,8"],
  ["Crème", nombre(CALCULS.productionKg.creme, 1), "9,6"],
  ["Glaçage", nombre(CALCULS.productionKg.glacage, 1), "3,0"],
  ["Fournée ven. + sam.", nombre(CALCULS.fourneeVendrediSamedi), "260"],
  ["Gain par mois", euros(CALCULS.gainMois, 0), "400 €"],
  ["Marge boutique avant", pourcent(CALCULS.margeBoutiqueAvant, 1), "70,0 %"],
  ["Marge boutique après", pourcent(CALCULS.margeBoutiqueApres, 1), "70,2 %"],
  ["Écart beurre", euros(CALCULS.ecartBeurre.euros), "91,20 €"],
  ["Stock total", euros(CALCULS.stockTotal, 0), "4 860 €"],
  ["Stock beurre", euros(CALCULS.stockBeurre), "106,40 €"],
  ["Laiterie", euros(CALCULS.commande.laiterie), "97,00 €"],
  ["Moulin", euros(CALCULS.commande.moulin), "92,00 €"],
  ["Chocolatier", euros(CALCULS.commande.chocolatier), "82,50 €"],
  ["Total commande", euros(CALCULS.commande.total), "271,50 €"],
  ["Prix chocolat facture", euros(DONNEES.facture[4].prix), euros(DONNEES.chocolat.nouveauPrix)],
];
let erreurs = 0;
const controle = (nom: string, obtenu: string, voulu: string) => {
  const ok = net(obtenu) === net(voulu);
  if (!ok) erreurs++;
  console.log(`${ok ? "OK    " : "ÉCART "} ${nom} : ${net(obtenu)}${ok ? "" : ` (brief : ${net(voulu)})`}`);
};
attendu.forEach((a) => controle(...a));

const tous = PLANS.map((p) => ({ ...p, actif: true }));
const fin = (c: ReturnType<typeof calendrier>) => c.reduce((s, p) => s + p.duree, 0);
controle("Durée, tous plans actifs", String(fin(calendrier(tous))), "2700");
const sansUn = tous.map((p, i) => ({ ...p, actif: i !== 3 }));
controle("Durée sans le plan 4", String(fin(calendrier(sansUn))), String(2700 - PLANS[3].mesures * MESURE));
if (erreurs) {
  console.log(`\n${erreurs} écart(s) avec le brief.`);
  process.exit(1);
}
