# Film Fournil : « L'histoire d'un éclair »

- **Changer un texte, un prix, une couleur ou une durée** : tout est dans `src/config.ts`. Lancer ensuite `npm run verifier` pour contrôler les calculs.
- **Retirer un plan** : `actif: false` dans `src/config.ts`. Le film raccourcit tout seul.
- **Marquer un plan « Bientôt »** : `bientot: true`.
- **Ajouter un fichier** (logo, musique, voix…) : le déposer dans `assets/` avec le nom exact donné dans `assets/A-COMPLETER.md`.
- **Remplacer la photo de l'éclair** : même nom de fichier, puis `npm run masque` pour recalculer la zone du reflet.
- **Voir le film sur son ordinateur** : `npm install`, puis `npm run studio`.

Avancement : étape 3 (16 plans animés, film muet complet dans `apercus/`). Reste : musique, bruitages, rendu final.
