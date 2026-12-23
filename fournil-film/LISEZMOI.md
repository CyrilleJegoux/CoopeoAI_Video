# Film Fournil : « L'histoire d'un éclair »

Les vidéos sont dans `livrables/` : `film-fournil-avec-son.mp4` et `film-fournil-sans-son.mp4`.

## Modifier le film
- **Un texte, un prix, une couleur, une durée** : tout est dans `src/config.ts`. Lancer ensuite `npm run verifier` pour contrôler les calculs.
- **Retirer un plan** : `actif: false`. Le film raccourcit tout seul. Lancer ensuite `npm run son` pour recaler l'audio.
- **Marquer un plan « Bientôt »** : `bientot: true`.
- **Volumes** : `SONS.volumes` dans `src/config.ts`.

## Ajouter un fichier
Le déposer dans `assets/` avec le nom exact donné dans `assets/A-COMPLETER.md` (logo, éclair croqué, musique, voix). Il est utilisé au rendu suivant.
- Le film n'a pas de musique tant que `musique.mp3` est absent. Une fois ajoutée, il faut encore caler les changements de plan sur son tempo.
- Nouvelle photo d'éclair : lancer `npm run masque`. Photo croquée : lancer `npm run son` pour ajouter le croc.

## Commandes
- `npm install` : à faire une fois.
- `npm run studio` : voir le film et le modifier en direct.
- `npm run rendu` : fabriquer les deux vidéos.
- `npm run son` et `npm run masque` demandent Python : `pip install -r scripts/requirements.txt`.
