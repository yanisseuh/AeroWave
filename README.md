# AeroWave — Portfolio de Yanisse

Mon portfolio reprend les codes des bureaux des années 2000. J’aime le côté lumineux du Frutiger Aero, les fonds d’écran un peu irréels et les fenêtres en verre.

Je suis en formation de développeur web et web mobile à l’ADRAR, près de Toulouse. Dans **Mes projets**, je présente aussi [FrameLog](framelog/index.html), mon journal de benchmarks PC, et [Pellicule](https://pellicule-gamma.vercel.app/), ma bibliothèque de films et séries. La [version Docker avec comptes](https://github.com/yanisseuh/Pellicule-V1/tree/feature/comptes-et-bibliotheque) utilise PHP et MySQL.

## Lancer le projet

Ouvrir `index.html` dans un navigateur. Aucun serveur ni installation nécessaire.

## Fonctionnement

- Sur ordinateur, les fenêtres se déplacent par leur barre de titre. Sur mobile, elles restent centrées.
- La barre des tâches permet de passer d’une fenêtre à l’autre et de récupérer une fenêtre réduite.
- Le bloc-notes et le thème utilisent `localStorage`. Les données restent dans le navigateur.
- La feuille de style d’impression isole le CV pour l’export en PDF.

## Liens directs

Les adresses se terminant par `#cv`, `#projets`, `#framelog` ou `#pellicule` ouvrent directement la rubrique correspondante. Échap ferme la fenêtre active. Un double-clic sur la barre de titre recentre une fenêtre déplacée.

## Code

- `index.html` contient les rubriques du portfolio et mes coordonnées.
- `style.css` dessine les icônes et adapte le bureau aux petits écrans et à l’impression.
- `calculator.js` gère les opérations de la calculatrice.
- `script.js` gère les fenêtres, les raccourcis et les interactions.

Le dossier `framelog/` contient la démo autonome de FrameLog. Garde-le à côté du fichier `index.html` quand tu publies le portfolio. Les tests de chaque visiteur restent dans son navigateur. Les douze exemples sont fictifs.

Les [licences](framelog/assets/licenses/) des bibliothèques et polices de FrameLog sont incluses.

[Mon profil GitHub](https://github.com/yanisseuh)
