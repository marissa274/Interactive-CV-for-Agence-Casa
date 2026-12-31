# Intro CV Caza — kit d'intégration

**La nouvelle animation est déjà rendue dans media/caza-intro.mp4 (1920 × 1080, 30 i/s, 13,4 s, sans son).**
« ousk’eté? » sur vert foncé #0D1B1A, réécriture « chuis icitte ! » et saut du personnage, transition progressive vers le beige #F2E8D9 pendant la marche (4,8 à 6,95 s), puis porte animée et passage caméra à travers son ouverture. La dernière scène est beige clair #F8F0E4. Le fond du lecteur suit la couleur de la vidéo, y compris sur mobile. Aucun violet, dégradé spatial, ombre portée ni lueur.

Ne reconstruis pas les textes, la femme ni la porte en HTML, CSS ou SVG. Ce sont déjà les éléments de la vidéo, synchronisés image par image. Le composant Web autonome empêche le CSS du projet de les superposer.

## 1. Voir l'aperçu
Ouvre index.html. Si ton navigateur bloque les fichiers locaux, dans le terminal de ce dossier lance :
```bash
python3 -m http.server 8000
```
Puis ouvre http://localhost:8000.

## 2. Intégrer au projet existant (Vite/React/Vue/HTML)
Copie le dossier caza-intro dans public/caza-intro (ou le dossier statique équivalent). Il faut au minimum :
- caza-intro.js
- media/caza-intro.mp4
- media/poster-start.png
- media/poster-end.png

Dans index.html ou le document racine, ajoute une seule fois :
```html
<script src="/caza-intro/caza-intro.js" defer></script>
```
À la place de l'ancienne introduction, utilise :
```html
<caza-intro next="#portfolio" auto-next></caza-intro>
```
Remplace #portfolio par l'identifiant réel de la section suivante. Dans React (JSX), la balise s'intègre de la même façon. Dans Next.js, charge le script côté client via next/script, ou un script defer si compatible avec ton architecture. Le composant ne dépend ni de React ni de GSAP. Pour une animation dans un conteneur 16:9 au lieu d'un écran entier, ajoute l'attribut compact.

L'ancien composant d'introduction et sa timeline doivent être retirés du DOM ou désactivés. Ne laisse pas leur texte et leur personnage montés derrière/devant le nouveau composant.

## 3. Événements et accessibilité
L'animation démarre en lecture automatique muette lorsque le navigateur le permet. Les commandes permettent de mettre en pause, passer, revoir ou continuer. Le composant conserve toute l'image, sans recadrage, sur mobile. Si l'utilisateur préfère les mouvements réduits, il voit la dernière image directement.

Écoute facultative de la fin :
```js
document.querySelector('caza-intro').addEventListener('caza-intro:complete', (event) => {
  console.log(event.detail.reason); // ended, skipped, reduced-motion ou media-error
});
```
Le bouton de continuation fait défiler vers la section désignée par next. Avec l'attribut auto-next, la section suivante est affichée automatiquement après la traversée et le titre final. Retire auto-next si tu souhaites attendre le clic sur « Découvrir mon portfolio ». En mode mouvements réduits, le passage est manuel.

## 4. Source d'animation modifiable (optionnelle)
Le dossier source contient le générateur original, les poses, le cycle de saut et les illustrations générées. Ce code sert à rendre une nouvelle vidéo, pas à gérer la lecture de la page web. Ne le lance pas si tu souhaites seulement obtenir le résultat actuel.

Pour rendre à nouveau, installe Node.js, sharp via npm et FFmpeg. Une police Poppins Bold doit être installée sur le système, sinon la typographie risque d'être différente.
```bash
cd source
npm install
npm run render
ffmpeg -framerate 30 -i frames/f%04d.png -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart ../media/caza-intro.mp4
```
Le fichier MP4 fourni est le rendu exact existant ; un nouveau rendu dépend des polices et des versions des logiciels installés.

## Consigne pour Codex
Ne redessine rien. Ne crée pas de titres HTML qui doublonnent ceux de la vidéo. Ne remplace pas les illustrations. Installe le composant fourni et le média exact dans mon projet, remplace seulement l'ancienne section d'introduction, conserve tout le reste. Lance le projet, vérifie que la lecture démarre et que chaque scène est successivement visible, sur ordinateur et mobile. Vérifie que le fond passe du vert au beige sans rupture même sur les côtés et que la fin, Passer et Découvrir mon portfolio amènent à ma vraie section suivante. Montre les fichiers modifiés et les tests effectués.
