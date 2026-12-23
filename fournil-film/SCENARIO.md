# Film Fournil « L'histoire d'un éclair » : brief pour Claude Code

> Ce document fait foi. `STORYBOARD.html` et `references/plan-01.jpg` à `plan-16.jpg` montrent la mise en page visée de chaque plan (image clé, en 1920 × 1080). `sources-images/` contient les mêmes plans en SVG : réutilise les tracés, positions et couleurs.

## 1. Mission
Produis un vrai film de motion design (pas un diaporama) de **1 min 30** qui présente Fournil by Coopeo, le logiciel de gestion des boulangers-pâtissiers. Un seul fil rouge : un éclair au chocolat, suivi de la facture fournisseur jusqu'à la marge de la boutique. Chaque fonctionnalité apparaît parce que l'histoire en a besoin.
Je ne suis pas développeur : avance seul, explique-moi simplement les choix à faire, et montre-moi des images fixes à chaque étape.

## 2. Technique
- Remotion (React + TypeScript), 1920 × 1080, 30 images/s, 90 s = 2 700 images.
- Grille de temps à 120 BPM (musique : voir section 9) : 1 temps = 15 images, 1 mesure = 2 s. Chaque changement de plan tombe sur une mesure.
- Tous les textes, chiffres, couleurs et durées dans un seul fichier `src/config.ts`.
- Dans `config.ts`, chaque plan a aussi `actif` (true/false) et `bientot` (true/false). `actif: false` retire le plan et raccourcit le film, `bientot: true` affiche une petite étiquette « Bientôt ».
- Livrables : MP4 H.264 avec son (moins de 95 Mo), MP4 sans son, projet source, `LISEZMOI.md` court.
- Le film doit se comprendre sans le son.

## 3. Identité visuelle (charte Fournil)
- Police : Inter. Titres 650, texte 400 à 600. Aucun texte à lire sous 36 px dans l'image finale.
- Vert de marque #1D9E75, vert clair #E1F5EE, bordure verte #9FE1CB, vert de fin #0F6F51.
- Fond #F8FAF9, cartes #FFFFFF, bordures #E4E8E6, texte #1F2925, texte secondaire #66736D.
- Orange #E58A2B (fond #FFF3E2) : uniquement une hausse ou une marge à surveiller. Rouge #D84A4A (fond #FDECEC) : uniquement l'écart du plan 11.
- Cartes arrondies à 12 px (à l'échelle de l'interface), ombres très légères, beaucoup d'espace vide.
- L'éclair est une photo réaliste, seul élément photographique du film : `assets/eclair-detoure.png` (fond transparent). Toujours cette image, jamais redessinée ni régénérée. En grand (plans 1 et 16), garder son angle naturel et ajouter une ombre douce en bas à droite. Dans les interfaces, la redresser à l'horizontale. Ne pas l'agrandir au-delà de sa taille réelle : demander une version plus grande si besoin.
- Plan 16 : la bouchée demande une seconde image, `assets/eclair-croque.png`. Si elle manque, garder l'éclair entier et supprimer le croc.
- Logo : utiliser le fichier fourni dans `assets/`. Ne jamais le redessiner. S'il manque, garder le mot « Fournil » en Inter comme texte provisoire et le signaler avant le rendu final.

## 4. Mouvement
- Une seule caméra qui voyage : chaque plan naît d'un élément du plan précédent (voir « Mouvement » de chaque plan).
- Arrivées en ressort (`spring`), 8 à 14 images. Laisser chaque texte au moins 2 s immobile et net.
- Chiffres qui roulent en `tabular-nums`.

## 5. Plan par plan
### Plan 1 · 0:00 à 0:04 · L’accroche (Accroche)
- Texte à l'écran : « Cet éclair se vend 3,20 €. » puis « Combien vous rapporte-t-il ? »
- On voit : Un éclair au chocolat en très gros plan sur fond clair, presque seul à l’écran.
- Mouvement : L’éclair arrive par la droite, un reflet de lumière balaie lentement le glaçage. La question tombe sur le 5e temps.
- Son : Presque rien : une note tenue, puis premier battement à 0:03.

### Plan 2 · 0:04 à 0:10 · La facture (Analyse des achats)
- Texte à l'écran : « Chaque facture, lue ligne à ligne. »
- On voit : Une facture de 5 lignes, total 253,00 € HT. Un trait vert la parcourt. Il s’arrête sur le chocolat noir : 14,00 € devenus 18,00 €/kg.
- Mouvement : La caméra plonge du glaçage de l’éclair vers la ligne « Chocolat ». Chaque ligne lue se soulève légèrement. La ligne chocolat passe en orange et sort sa carte de prix.
- Son : Un tic par ligne lue, un accent grave sur 18,00 €.

### Plan 3 · 0:10 à 0:14 · L’import des ingrédients (Fiches techniques)
- Texte à l'écran : « Les ingrédients arrivent tout seuls. »
- On voit : Les lignes de la facture deviennent des pastilles, qui alimentent la fiche technique de l’éclair : pâte à choux 40 g, crème 80 g, glaçage 25 g.
- Mouvement : Les pastilles se détachent de la facture et glissent en courbe vers la fiche. La fiche se déplie ligne par ligne.
- Son : Trois notes montantes, une par ligne.

### Plan 4 · 0:14 à 0:18 · La voix (Fiches techniques)
- Texte à l'écran : « Ou dictez la recette. »
- On voit : Un micro, une onde sonore, la phrase « Ajoute 80 g de crème pâtissière chocolat », puis la ligne remplie dans la fiche.
- Mouvement : L’onde réagit à la voix, la phrase s’écrit mot à mot, puis se comprime et devient la ligne de recette.
- Son : La phrase est vraiment prononcée, seule voix du film. La musique s’efface dessous.

### Plan 5 · 0:18 à 0:24 · La préparation partagée (Recettes et sous-recettes)
- Texte à l'écran : « Une préparation change. » puis « Toutes les recettes suivent. »
- On voit : Au centre, la crème pâtissière chocolat. Les jaunes passent de 160 g à 140 g. Autour, éclair, religieuse, mille-feuille et chou se mettent à jour.
- Mouvement : Le chiffre change au centre. Une onde verte part le long des 4 liens. Chaque recette pulse et reçoit sa coche, avec un léger décalage.
- Son : Une impulsion, puis 4 échos.

### Plan 6 · 0:24 à 0:30 · Le coût de revient (Coût automatique)
- Texte à l'écran : « Le chocolat augmente. » puis « Le coût de revient le sait déjà. »
- On voit : La hausse vue sur la facture arrive sur l’éclair : coût de 0,80 € à 0,93 €, marge brute de 75 % à 71 %.
- Mouvement : Une goutte orange venue de la facture tombe sur l’éclair. Les deux compteurs roulent en même temps. La carte marge vire à l’orange.
- Son : Compteur mécanique, la musique descend d’un ton.

### Plan 7 · 0:30 à 0:34 · La fiche de production (Production)
- Texte à l'écran : « Il en faut 120 ? La fiche est prête. »
- On voit : La quantité passe de 10 à 120. Tout se recalcule : 4,8 kg de pâte, 9,6 kg de crème, 3,0 kg de glaçage.
- Mouvement : Un doigt appuie sur « + », le compteur s’emballe, les éclairs se multiplient en rangées sur une plaque, les poids suivent.
- Son : Le beat repart, plus dense.

### Plan 8 · 0:34 à 0:40 · Le planning (Planning de production)
- Texte à l'écran : « La semaine se prépare » puis « à partir de vos ventes passées. »
- On voit : Six jours. Barres grises : ventes passées. Barres vertes : production proposée. Une étiquette regroupe la pâte à choux de vendredi et samedi : une fournée pour 260.
- Mouvement : Les plaques d’éclairs deviennent les barres du graphique. Les grises montent, les vertes se calent dessus. Vendredi et samedi se rejoignent.
- Son : Six coups réguliers, un par jour.

### Plan 9 · 0:40 à 0:46 · Les ventes (Analyse des ventes et menu engineering)
- Texte à l'écran : « Vos ventes disent quoi mettre en avant. »
- On voit : Une carte à 4 zones : étoiles, vaches à lait, énigmes, poids morts. L’éclair, très vendu mais moins rentable, glisse des étoiles vers les vaches à lait.
- Mouvement : Les barres se contractent en points qui se placent sur la carte. L’éclair glisse vers le bas, on le suit.
- Son : Placement des points en percussions, puis un glissando.

### Plan 10 · 0:46 à 0:52 · La simulation (Simulation de prix)
- Texte à l'écran : « Et si l’éclair passait à 3,40 € ? »
- On voit : Un curseur de prix. À droite, l’effet sur toute la boutique : +400 € de marge par mois, marge boutique de 70,0 % à 70,2 %.
- Mouvement : On tire le curseur de 3,20 à 3,40 €. Dézoom vers la boutique entière pendant que le montant monte.
- Son : Montée progressive, résolue sur +400 €.

### Plan 11 · 0:52 à 1:00 · Les deux courbes (Suivi des écarts de consommation)
- Texte à l'écran : « Achats et ventes doivent avancer ensemble. »
- On voit : D’abord deux courbes parallèles. Puis celle des achats décolle : 12 kg de beurre d’écart, soit 91,20 €. Trois pistes : vol, perte, fiche technique fausse.
- Mouvement : 4 s de calme, les courbes avancent côte à côte. À 0:56 elles s’écartent, l’espace entre elles se remplit de rouge. Les trois questions claquent l’une après l’autre.
- Son : Deux notes à l’unisson qui se désaccordent. Silence bref avant les trois questions.

### Plan 12 · 1:00 à 1:06 · L’inventaire (Inventaires)
- Texte à l'écran : « Comptez votre stock, » puis « zone par zone. »
- On voit : Un téléphone, 4 zones de stockage. On compte le beurre : 14 kg, 106,40 €. Le stock total s’affiche : 4 860 €.
- Mouvement : L’espace rouge se replie dans l’écran du téléphone. Le pouce valide les zones, chaque coche ajoute sa valeur au total.
- Son : Un clic net par zone, le beat revient.

### Plan 13 · 1:06 à 1:12 · La commande (Commandes multi-fournisseurs)
- Texte à l'écran : « Un seul panier. Le bon fournisseur. »
- On voit : Un panier de 271,50 € se divise en trois commandes : laiterie, moulin, chocolatier. Le chocolat part au prix négocié de 16,50 €/kg.
- Mouvement : Appui sur « Commander » : le panier s’ouvre et chaque produit file vers son fournisseur.
- Son : Trois départs, gauche, centre, droite.

### Plan 14 · 1:12 à 1:22 · L’équipe (Solution collaborative)
- Texte à l'écran : « Toute l’équipe avance sur les mêmes infos. »
- On voit : Deux échanges entre Cathy et Nico. Le premier sur un produit commandé, le second sur la recette de l’éclair, avec la recette attachée au message.
- Mouvement : Les messages arrivent au rythme d’une vraie conversation, 2 s chacun. Au dernier, l’étiquette « Nouvelle recette à goûter » se pose.
- Son : Musique allégée. Deux sons de message, un par personne.

### Plan 15 · 1:22 à 1:26 · La boucle (Vue d’ensemble)
- Texte à l'écran : « Tout part de vos factures. »
- On voit : Les 10 modules forment une boucle autour de l’éclair.
- Mouvement : Dézoom : chaque scène du film devient une pastille de la boucle, qui se met à tourner.
- Son : Tous les motifs du film se superposent.

### Plan 16 · 1:26 à 1:30 · La signature (Signature)
- Texte à l'écran : « Fournil by Coopeo » puis « Vous créez. Il compte. »
- On voit : Fond vert plein, logo, signature, adresse. L’éclair est là, une bouchée en moins.
- Mouvement : Le vert envahit l’écran depuis la boucle. Le logo se pose. Une bouchée disparaît de l’éclair sur la dernière note.
- Son : Accord final, puis un croc.

### Dialogues exacts du plan 14
1. Cathy : « Pourquoi on commande ce produit-là ? »
2. Nico : « Parce que la qualité est meilleure. »
3. Cathy : « Attention, regarde la recette de l'éclair : on a perdu 4 points de marge. »
4. Nico : « C'est bon, j'ai modifié. Il faudra goûter et valider la nouvelle recette. »

## 6. Données (cohérentes entre elles, ne pas modifier sans recalculer)
- Facture : farine 25 kg × 0,92 = 23,00 · beurre 10 kg × 7,60 = 76,00 · lait 20 L × 1,05 = 21,00 · œufs 10 kg × 4,30 = 43,00 · chocolat 5 kg × 18,00 = 90,00 · total 253,00 € HT.
- Éclair : prix de vente 3,20 € HT, 32 g de chocolat par pièce. Hausse de 4,00 €/kg × 0,032 kg = 0,128 €. Coût 0,80 → 0,928 € (affiché 0,93 €). Marge brute 75 % → 71 %.
- Production : 40 g de pâte, 80 g de crème, 25 g de glaçage par pièce, soit 4,8 / 9,6 / 3,0 kg pour 120.
- Planning, ventes passées : 62, 58, 71, 66, 116, 138. À produire : 65, 60, 75, 70, 120, 140. Vendredi + samedi = 260.
- Simulation : +0,20 € × 2 000 éclairs = +400 €/mois, à volume constant. Boutique à 60 000 € de ventes HT par mois : 42 000 / 60 000 = 70,0 % → 42 400 / 60 400 = 70,2 %. Éclair : 1 − 0,928 / 3,40 = 72,7 %.
- Écart beurre : 84 kg achetés − 72 kg consommés selon les ventes = 12 kg × 7,60 = 91,20 €.
- Inventaire : 1 920 + 1 640 + 820 + 480 = 4 860 €. Beurre 14 kg × 7,60 = 106,40 €.
- Commande : laiterie 76,00 + 21,00 = 97,00 · moulin 4 sacs × 23,00 = 92,00 · chocolatier 5 kg × 16,50 = 82,50 · total 271,50 €.

## 7. À ne pas faire
- Pas de robot, de cerveau, de puce ni d'imagerie « IA ».
- Pas de fondu enchaîné systématique, pas de flou sur un texte à lire.
- Pas de marque de fournisseur, de caisse ou de messagerie.
- Ne pas ajouter de fonctionnalité, de chiffre ou de promesse absents de ce brief.

## 8. Méthode
1. Crée le projet, les polices et `config.ts`, puis montre-moi l'éclair seul. J'attends de le valider avant la suite.
2. Construis les plans 1 à 6, rends une image fixe par plan, montre-les-moi.
3. Construis les plans 7 à 16, même vérification.
4. Ajoute la musique et les sons, puis rends le MP4.
5. Avant de dire que c'est fini : extrais une image toutes les 3 s, regarde-les toutes, vérifie la durée, la piste audio et la lisibilité.

## 9. Musique et sons
- Si `assets/musique.mp3` ou `assets/musique.wav` existe, l'utiliser. Mesurer son tempo et ses temps forts, puis couper le morceau et ajuster les changements de plan dessus, en gardant l'ordre des plans et une durée proche de 90 s.
- Sinon, composer par code une musique provisoire, facile à remplacer ensuite.
- Style : chaleureux et malicieux, artisan plutôt que techno. Contrebasse pincée, piano feutré, claquements de doigts, balais, percussions de cuisine (fouet, plaque, minuterie). Pas de voix, pas d'EDM, pas de bande-annonce épique.
- Déroulé : 0:00 à 0:04 une note tenue · 0:04 à 0:24 le rythme s'installe, en retrait à 0:14 pour la phrase dictée · 0:24 à 0:30 plus grave · 0:30 à 0:52 montée jusqu'aux +400 € · 0:52 à 1:00 deux notes se désaccordent, puis bref silence · 1:00 à 1:12 retour plein d'énergie · 1:12 à 1:22 allégé · 1:22 à 1:30 final, puis le croc.
- Bruitages toujours créés par code, sur une piste séparée : voir « Son » de chaque plan.
- Phrase dictée du plan 4 : utiliser `assets/voix-plan-04.mp3` si le fichier existe. Sinon, seulement l'onde animée et un bip discret, sans voix de synthèse.

## 10. À me demander avant le rendu final
1. Les fonctionnalités à retirer ou à marquer « Bientôt » (surtout : dictée, inventaire, commandes, simulation).
2. La signature : « Vous créez. Il compte. » par défaut. Autres pistes : « Le goût, c'est vous. Les comptes, c'est Fournil. » ou « Chaque gramme compte. »
3. Les fichiers encore absents de `assets/` : logo, éclair en plus grand, éclair croqué, musique, voix.
