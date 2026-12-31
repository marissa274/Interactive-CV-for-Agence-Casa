# CV interactif — bureau de Marissa / CAZA

## Démarrer
Ouvre index.html directement dans ton navigateur, ou ouvre ce dossier dans VS Code et utilise Live Server. Autre possibilité :
```bash
python3 -m http.server 8000
```
Puis visite http://localhost:8000.

## Ce qui est inclus
- L'introduction originale : « ousk’eté? », « chuis icitte ! », la marche, le passage du vert au beige, les coups à la porte et l'entrée dans le bureau. Le visuel final a été remplacé par le bureau validé.
- Les lettres CAZA en relief directement au mur, sans cadre. La femme n'a plus de bandana.
- Les feuilles, les pointes de cheveux, les vêtements et le dossier de la chaise bougent discrètement. Les yeux clignent. Aucun mouvement de l'ensemble de l'image.
- La tablette est un seul élément DOM : elle est placée sur la tablette de l'illustration, puis agrandie avec le même ratio physique, les mêmes bordures, les mêmes projets et la même interface. Le décor et les mains disparaissent pendant le zoom. La flèche retour fait le chemin inverse.
- Les trois projets et leurs vignettes sont des exemples provisoires. Les flèches permettent de les parcourir, un clic ouvre le lecteur du projet. Les fichiers vidéo ne sont pas fournis.

## Ajouter tes vidéos
Place tes MP4 dans le dossier videos/ et modifie le tableau PROJECTS au début de script.js :
```js
const PROJECTS = [
  { title: 'HomeMatch', src: 'videos/homematch.mp4' },
  { title: 'Girlender', src: 'videos/girlender.mp4' },
  { title: 'Agents Hub', src: 'videos/agents-hub.mp4' }
];
```
Tu peux tester un fichier immédiatement en ouvrant un projet et en cliquant sur « Ajouter ma vidéo ». Le choix du fichier est local et temporaire. Pour que le visiteur voie une vidéo publiée, indique son chemin dans PROJECTS.

## Intégration dans ton projet
Copie les fichiers dans ton projet (index.html, styles.css, script.js, office-motion.js, intro.js, assets/ et videos/). Si tu intègres ce code à un autre site, préserve l'ordre de chargement des scripts et les positions calibrées du décor (1672 × 941). Ne remplace pas la tablette par une deuxième interface plein écran. N'utilise pas l'ancienne vidéo d'introduction, car son dernier visuel montre le bureau précédent.

Le site est autonome, sans dépendance externe et sans envoi de fichiers à un serveur. Le mode de mouvement réduit est pris en charge.
