# Lancer le film Fournil dans Claude Code

## 1. Mettre le dossier sur GitHub
1. Dézippe `fournil-film-dossier-claude-code.zip` (clic droit, « Extraire tout »).
2. Sur github.com/new, crée un dépôt **privé** `fournil-film` et coche « Add a README ».
3. Dans le dépôt : **Add file**, puis **Upload files**. Fais glisser tout le **contenu** du dossier dézippé, puis **Commit changes**.

## 2. Lancer Claude Code
1. Va sur claude.ai/code et choisis le dépôt `fournil-film`. S'il n'apparaît pas, autorise l'application GitHub « Claude » sur ce dépôt.
2. Choisis le mode **Plan** : Claude te montre son plan avant de commencer.
3. Colle ce message :

```
Lis entièrement SCENARIO.md et assets/A-COMPLETER.md, puis regarde les 16 images
du dossier references/. Ta mission : produire le film Fournil de 1 min 30 avec Remotion.
Les images montrent la mise en page de chaque plan, pas le mouvement : je veux un vrai
film animé, pas un diaporama. Réutilise les tracés de sources-images/.
Suis la méthode de la section 8 : commence par l'éclair seul et attends ma validation,
puis avance par groupe de plans en me montrant des images fixes et un court extrait vidéo.
Je ne suis pas développeur : explique-moi les choix simplement.
Si le téléchargement du navigateur de Remotion est bloqué, utilise le Chromium déjà
installé dans l'environnement.
Pousse régulièrement ton travail sur la branche. Ne déclare pas le film terminé tant
que le MP4 (moins de 95 Mo) n'est pas rendu et vérifié.
```

## 3. Pendant le travail
- Compare chaque plan à son image dans `references/`.
- Tu peux ajouter les fichiers manquants (logo, musique…) plus tard, dans `assets/`, avec le nom exact indiqué dans `A-COMPLETER.md`. Dis-le ensuite à Claude Code.
- Pour changer un texte ou un prix : « modifie-le dans config.ts et vérifie les calculs liés ».
- Le MP4 final arrive dans le dépôt GitHub, sur la branche de travail.
