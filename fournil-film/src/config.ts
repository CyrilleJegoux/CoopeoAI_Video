/**
 * LE SEUL FICHIER À MODIFIER pour changer un texte, un chiffre, une couleur ou une durée.
 *
 * 1. FORMAT      taille, cadence, tempo
 * 2. COULEURS    charte Fournil
 * 3. DONNEES     les chiffres de départ (prix, poids, ventes…)
 * 4. CALCULS     tout ce qui se déduit des chiffres : ne pas toucher
 * 5. ECLAIR      taille, ombre et reflet de la photo
 * 6. PLANS       textes, durées, « actif » et « bientot » de chaque plan
 *
 * Après une modification : `npm run verifier` contrôle les calculs.
 */

// ───────────────────────────── 1. FORMAT ─────────────────────────────

export const FORMAT = { largeur: 1920, hauteur: 1080, ips: 30, bpm: 120 } as const;

/** 1 temps = 15 images, 1 mesure = 4 temps = 60 images (2 s). */
export const TEMPS = (FORMAT.ips * 60) / FORMAT.bpm;
export const MESURE = TEMPS * 4;

// ───────────────────────────── 2. COULEURS ─────────────────────────────

export const COULEURS = {
  vert: "#1D9E75",
  vertClair: "#E1F5EE",
  vertBordure: "#9FE1CB",
  vertTexte: "#0E6B4D",
  vertFin: "#0F6F51",
  fond: "#F8FAF9",
  carte: "#FFFFFF",
  bordure: "#E4E8E6",
  texte: "#1F2925",
  texteSecondaire: "#66736D",
  /** Uniquement une hausse ou une marge à surveiller. */
  orange: "#E58A2B",
  orangeFond: "#FFF3E2",
  orangeTexte: "#8A4B08",
  /** Uniquement l'écart du plan 11. */
  rouge: "#D84A4A",
  rougeFond: "#FDECEC",
} as const;

export const POLICE = {
  famille: "Inter",
  fichier: "polices/inter.woff2",
  titre: 650,
  fort: 600,
  normal: 400,
  /** Aucun texte à lire en dessous de cette taille. */
  tailleMini: 36,
} as const;

// ───────────────────────────── 3. DONNÉES ─────────────────────────────

export const DONNEES = {
  facture: [
    { nom: "Farine T55", quantite: 25, unite: "kg", prix: 0.92 },
    { nom: "Beurre doux 82 %", quantite: 10, unite: "kg", prix: 7.6 },
    { nom: "Lait entier", quantite: 20, unite: "L", prix: 1.05 },
    { nom: "Œufs liquides", quantite: 10, unite: "kg", prix: 4.3 },
    { nom: "Chocolat noir 64 %", quantite: 5, unite: "kg", prix: 18 },
  ],
  chocolat: { ancienPrix: 14, nouveauPrix: 18, prixNegocie: 16.5 },
  eclair: {
    prixVente: 3.2,
    prixSimule: 3.4,
    coutAvant: 0.8,
    chocolatParPieceKg: 0.032,
    /** Grammes par pièce. */
    recette: { pate: 40, creme: 80, glacage: 25 },
  },
  jaunes: { avant: 160, apres: 140 },
  production: { avant: 10, apres: 120 },
  planning: {
    jours: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"],
    ventesPassees: [62, 58, 71, 66, 116, 138],
    aProduire: [65, 60, 75, 70, 120, 140],
  },
  simulation: { eclairsParMois: 2000, ventesBoutique: 60000, margeBoutique: 42000 },
  ecartBeurre: { achetesKg: 84, consommesKg: 72 },
  inventaire: {
    zones: [
      { nom: "Chambre froide", valeur: 1920 },
      { nom: "Réserve sèche", valeur: 1640 },
      { nom: "Labo", valeur: 820 },
      { nom: "Boutique", valeur: 480 },
    ],
    beurreKg: 14,
  },
  commande: { beurreKg: 10, laitL: 20, sacsFarine: 4, kgParSac: 25, chocolatKg: 5 },
} as const;

// ───────────────────────────── 4. CALCULS (automatiques) ─────────────────────────────

const [farine, beurre, lait] = DONNEES.facture;
const { eclair, chocolat, simulation: simu, commande: cmd } = DONNEES;
const coutApres =
  eclair.coutAvant + (chocolat.nouveauPrix - chocolat.ancienPrix) * eclair.chocolatParPieceKg;
const gainMois = (eclair.prixSimule - eclair.prixVente) * simu.eclairsParMois;
const laiterie = cmd.beurreKg * beurre.prix + cmd.laitL * lait.prix;
const moulin = cmd.sacsFarine * cmd.kgParSac * farine.prix;
const chocolatier = cmd.chocolatKg * chocolat.prixNegocie;
const kgBeurreEcart = DONNEES.ecartBeurre.achetesKg - DONNEES.ecartBeurre.consommesKg;

export const CALCULS = {
  totalFacture: DONNEES.facture.reduce((s, l) => s + l.quantite * l.prix, 0),
  coutApres,
  margeAvant: 1 - eclair.coutAvant / eclair.prixVente,
  margeApres: 1 - coutApres / eclair.prixVente,
  margeSimulee: 1 - coutApres / eclair.prixSimule,
  /** Kilos pour la quantité produite. */
  productionKg: {
    pate: (eclair.recette.pate * DONNEES.production.apres) / 1000,
    creme: (eclair.recette.creme * DONNEES.production.apres) / 1000,
    glacage: (eclair.recette.glacage * DONNEES.production.apres) / 1000,
  },
  fourneeVendrediSamedi: DONNEES.planning.aProduire[4] + DONNEES.planning.aProduire[5],
  gainMois,
  margeBoutiqueAvant: simu.margeBoutique / simu.ventesBoutique,
  margeBoutiqueApres: (simu.margeBoutique + gainMois) / (simu.ventesBoutique + gainMois),
  ecartBeurre: { kg: kgBeurreEcart, euros: kgBeurreEcart * beurre.prix },
  stockTotal: DONNEES.inventaire.zones.reduce((s, z) => s + z.valeur, 0),
  stockBeurre: DONNEES.inventaire.beurreKg * beurre.prix,
  commande: { laiterie, moulin, chocolatier, total: laiterie + moulin + chocolatier },
};

/** Écriture française : 1 234,50 (espaces insécables). */
export const nombre = (n: number, decimales = 0) => {
  const [entier, dec] = n.toFixed(decimales).split(".");
  const milliers = entier.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  return dec ? `${milliers},${dec}` : milliers;
};
export const euros = (n: number, decimales = 2) => `${nombre(n, decimales)}\u00A0€`;
export const pourcent = (n: number, decimales = 0) => `${nombre(n * 100, decimales)}\u00A0%`;

/** Logo officiel, version blanche. Facultatif : sinon le mot « Fournil » en Inter. */
export const LOGOS = ["logo-fournil.svg", "logo-fournil.png"] as const;

// ───────────────────────────── 5. L'ÉCLAIR ─────────────────────────────

export const ECLAIR = {
  fichier: "eclair-detoure.png",
  /** Zone du glaçage, calculée depuis la photo : `npm run masque` si la photo change. */
  masqueGlacage: "derives/eclair-masque-glacage.png",
  /** Même cadrage que la photo entière. Facultatif : sans lui, pas de bouchée au plan 16. */
  fichierCroque: "eclair-croque.png",
  /** Rotation qui remet la photo à l'horizontale, pour les interfaces. */
  angleRedresse: 20,
  /** Largeurs visées (px). Limitées à la taille réelle du fichier tant que ci-dessous = false. */
  largeurPlan1: 1330,
  largeurPlan16: 1010,
  autoriserAgrandissement: false,
  ombre: { x: 16, y: 24, flou: 24, opacite: 0.3 },
  reflet: { couleur: "#FFEFE0", opacite: 0.55, debut: 20, duree: 90 },
} as const;

/** Phrase dictée du plan 4 (en images) : à caler sur la voix quand elle sera enregistrée. */
export const DICTEE = { debut: 12, duree: 38 } as const;

/** Pistes audio. Les fichiers de `musique` sont essayés dans l'ordre ; le dernier est composé par `npm run son`. */
export const SONS = {
  musique: ["musique.mp3", "musique.wav", "derives/musique-provisoire.mp3"],
  bruitages: "derives/bruitages.mp3",
  /** Facultatif : la phrase dictée du plan 4. */
  voix: "voix-plan-04.mp3",
  volumes: { musique: 0.8, musiqueSousLaVoix: 0.28, bruitages: 0.8, voix: 1 },
} as const;

/** Images pendant lesquelles un plan finit de sortir sous le plan suivant. */
export const SORTIE = 20;

// ───────────────────────────── 6. PLANS ─────────────────────────────

export type Plan = {
  id: string;
  /** Durée en mesures de 2 secondes. */
  mesures: number;
  /** false : le plan disparaît et le film raccourcit. */
  actif: boolean;
  /** true : petite étiquette « Bientôt » sur le plan. */
  bientot: boolean;
  /** Titres, une ligne par entrée. */
  titres: readonly string[];
  textes?: Readonly<Record<string, string>>;
};

export const ETIQUETTE_BIENTOT = "Bientôt";

export const PLANS = [
  { id: "accroche", mesures: 2, actif: true, bientot: false,
    titres: [`Cet éclair se vend ${euros(eclair.prixVente)}.`, "Combien vous rapporte-t-il\u00A0?"] },
  { id: "facture", mesures: 3, actif: true, bientot: false,
    titres: ["Chaque facture, lue ligne à ligne."],
    textes: { entete: "Facture fournisseur" } },
  { id: "ingredients", mesures: 2, actif: true, bientot: false,
    titres: ["Les ingrédients arrivent tout seuls."],
    textes: { produit: "Éclair au chocolat", sousTitre: "Fiche technique", pate: "Pâte à choux",
      creme: "Crème pât. chocolat", glacage: "Glaçage chocolat", etiquette: "Importé des factures" } },
  { id: "dictee", mesures: 2, actif: true, bientot: false,
    titres: ["Ou dictez la recette."],
    textes: { phrase: `«\u00A0Ajoute ${eclair.recette.creme}\u00A0g de crème pâtissière chocolat\u00A0»`,
      ligne: "Crème pâtissière chocolat" } },
  { id: "preparation", mesures: 3, actif: true, bientot: false,
    titres: ["Une préparation change.", "Toutes les recettes suivent."],
    textes: { centre1: "Crème pâtissière", centre2: "chocolat", jaunes: "Jaunes", recette1: "Éclair",
      recette2: "Religieuse", recette3: "Mille-feuille", recette4: "Chou crème", etat: "Mise à jour" } },
  { id: "cout", mesures: 3, actif: true, bientot: false,
    titres: ["Le chocolat augmente.", "Le coût de revient le sait déjà."],
    textes: { cout: "Coût de revient", marge: "Marge brute", prix: "Prix de vente HT" } },
  { id: "production", mesures: 2, actif: true, bientot: false,
    titres: [`Il en faut ${DONNEES.production.apres}\u00A0? La fiche est prête.`],
    textes: { quantite: "Quantité à produire", auLieuDe: `au lieu de ${DONNEES.production.avant}`,
      fiche: "Fiche de production", pate: "Pâte à choux", creme: "Crème pâtissière choc.", glacage: "Glaçage chocolat" } },
  { id: "planning", mesures: 3, actif: true, bientot: false,
    titres: ["La semaine se prépare", "à partir de vos ventes passées."],
    textes: { fournee: `Pâte à choux : 1 fournée pour ${CALCULS.fourneeVendrediSamedi}`,
      passees: "Ventes passées", produire: "À produire" } },
  { id: "ventes", mesures: 3, actif: true, bientot: false,
    titres: ["Vos ventes disent quoi mettre en avant."],
    textes: { etoiles: "Étoiles", vaches: "Vaches à lait", enigmes: "Énigmes", poids: "Poids morts",
      axeX: "Popularité", axeY: "Marge", p1: "Tarte citron", p2: "Croissant", p3: "Sablé", p4: "Baguette", eclair: "Éclair" } },
  { id: "simulation", mesures: 3, actif: true, bientot: false,
    titres: [`Et si l’éclair passait à ${euros(eclair.prixSimule)}\u00A0?`],
    textes: { prix: "Prix de vente HT", impact: "Impact sur toute la boutique", parMois: "de marge par mois",
      boutique: "Marge boutique", eclair: "Marge éclair",
      note: `Pour ${nombre(simu.eclairsParMois)} éclairs par mois, à volume constant` } },
  { id: "ecarts", mesures: 4, actif: true, bientot: false,
    titres: ["Achats et ventes doivent avancer ensemble."],
    textes: { bien: "Tout va bien", ecart: "Écart à vérifier", achats: "Achats", ventes: "Selon les ventes",
      bilan: `Beurre : ${kgBeurreEcart}\u00A0kg d’écart, ${euros(CALCULS.ecartBeurre.euros)}`,
      piste1: "Vol\u00A0?", piste2: "Perte\u00A0?", piste3: "Fiche technique fausse\u00A0?" } },
  { id: "inventaire", mesures: 3, actif: true, bientot: false,
    titres: ["Comptez votre stock,", "zone par zone."],
    textes: { valeur: "Valeur du stock", note: "Calculée avec vos prix d’achat", ecran: "Inventaire", beurre: "Beurre doux" } },
  { id: "commande", mesures: 3, actif: true, bientot: false,
    titres: ["Un seul panier. Le bon fournisseur."],
    textes: { panier: "Mon panier", bouton: "Commander", laiterie: "Laiterie", moulin: "Moulin", chocolatier: "Chocolatier",
      detailLaiterie: "Beurre, lait", detailMoulin: `${cmd.sacsFarine} sacs de farine`,
      detailChocolatier: `${cmd.chocolatKg}\u00A0kg, prix négocié` } },
  { id: "equipe", mesures: 5, actif: true, bientot: false,
    titres: ["Toute l’équipe avance sur les mêmes infos."],
    textes: { prenom1: "Cathy", prenom2: "Nico",
      m1a: "Pourquoi on commande ce produit-là\u00A0?", m2a: "Parce que la qualité est meilleure.",
      m3a: "Attention, regarde la recette de l’éclair\u00A0:",
      m3b: `on a perdu ${Math.round((CALCULS.margeAvant - CALCULS.margeApres) * 100)} points de marge.`,
      m4a: "C’est bon, j’ai modifié. Il faudra goûter", m4b: "et valider la nouvelle recette.", jointe: "Éclair",
      etiquette: "Nouvelle recette à goûter" } },
  { id: "boucle", mesures: 2, actif: true, bientot: false,
    titres: ["Tout part de vos factures."],
    textes: { b1: "Achats", b2: "Recettes", b3: "Production", b4: "Planning", b5: "Ventes", b6: "Prix",
      b7: "Écarts", b8: "Inventaires", b9: "Commandes", b10: "Équipe" } },
  { id: "signature", mesures: 2, actif: true, bientot: false,
    titres: ["Fournil", "by Coopeo", "Vous créez. Il compte."],
    textes: { adresse: "coopeo.fr" } },
] as const satisfies readonly Plan[];

/** Plans actifs avec leur position (en images) : le film se raccourcit tout seul. */
export const calendrier = (plans: readonly Plan[] = PLANS) => {
  let debut = 0;
  return plans.filter((p) => p.actif).map((plan) => {
    const duree = plan.mesures * MESURE;
    const place = { plan, debut, duree };
    debut += duree;
    return place;
  });
};
export const DUREE_FILM = calendrier().reduce((s, p) => s + p.duree, 0);
