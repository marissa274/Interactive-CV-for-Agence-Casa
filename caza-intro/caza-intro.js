/* Caza Intro — self-contained player for the approved animation. */
(() => {
  if (customElements.get('caza-intro')) return;
  const base = new URL('.', document.currentScript?.src || location.href);
  class CazaIntro extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.completed = false;
      this.generation = 0;
      this.hasConnected = false;
    }

    connectedCallback() {
      if (this.hasConnected) return;
      this.hasConnected = true;
      const root = this.shadowRoot;
      root.innerHTML = `
        <style>
          :host { display:block; width:100%; color:#22201D; background:var(--scene-bg,#0D1B1A); isolation:isolate; }
          *, *::before, *::after { box-sizing:border-box; }
          .stage { position:relative; display:grid; place-items:center; width:100%; min-height:100vh; min-height:100svh; overflow:hidden; background:var(--scene-bg,#0D1B1A); }
          :host([compact]) .stage { min-height:0; aspect-ratio:16/9; }
          video, .end-poster { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; display:block; border:0; }
          .end-poster[hidden], button[hidden] { display:none !important; }
          .end-poster { background:#F8F0E4; }
          .actions { position:absolute; z-index:2; right:clamp(12px, 3vw, 36px); bottom:clamp(12px, 3vw, 36px); display:flex; flex-wrap:wrap; justify-content:flex-end; gap:8px; max-width:calc(100% - 24px); }
          button { cursor:pointer; border:1px solid #B7A78F; color:#22201D; background:#FBF7F0; border-radius:100px; padding:10px 15px; font:500 13px/1.2 system-ui,sans-serif; letter-spacing:.01em; min-height:42px; -webkit-tap-highlight-color:transparent; }
          button:hover { background:#E6D8C3; border-color:#D5C2A7; }
          button:focus-visible { outline:2px solid #D5C2A7; outline-offset:3px; }
          .primary { background:#D5C2A7; color:#22201D; border-color:#D5C2A7; }
          .primary:hover { background:#E7DBCB; color:#22201D; }
          :host([hide-controls]) .actions { display:none; }
          /* Keep the complete image visible on narrow screens; never crop the title. */
          @media (max-width:600px) { .stage { min-height:65vh; min-height:65svh; } :host([compact]) .stage { min-height:0; } .actions { right:12px; bottom:12px; } }
          .sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0; }
        </style>
        <section class="stage" aria-label="Présentation animée de la candidature">
          <video playsinline muted preload="auto" aria-label="Animation de présentation : Ousk’eté ? Chuis icitte ! Je frappe à la bonne Caza. Ma candidature est à votre porte."></video>
          <img class="end-poster" alt="Ma candidature est à votre porte." hidden>
          <p class="sr-only">Sur un fond vert, une femme illustrée saute de joie. En marchant vers la porte, le fond devient beige. La porte s’ouvre, la caméra la traverse et révèle sa candidature.</p>
          <div class="actions" aria-label="Commandes de l’introduction">
            <button type="button" class="toggle">Pause</button>
            <button type="button" class="primary skip">Passer</button>
            <button type="button" class="replay" hidden>Revoir</button>
            <button type="button" class="primary continue" hidden>Découvrir mon portfolio</button>
          </div>
        </section>`;
      this.video = root.querySelector('video');
      this.endPoster = root.querySelector('.end-poster');
      this.toggle = root.querySelector('.toggle');
      this.skip = root.querySelector('.skip');
      this.replay = root.querySelector('.replay');
      this.continueButton = root.querySelector('.continue');
      const asset = (attribute, fallback) => this.getAttribute(attribute) || new URL('media/' + fallback, base).href;
      this.video.src = asset('src', 'caza-intro.mp4');
      this.video.poster = asset('poster', 'poster-start.png');
      this.endPoster.src = asset('end-poster', 'poster-end.png');
      this.video.defaultMuted = true;
      this.video.muted = true;
      this.syncBackground = () => {
        const t = this.completed ? 13.4 : this.video.currentTime;
        const ease = (a,b) => { const q = Math.min(1,Math.max(0,(t-a)/(b-a))); return q*q*(3-2*q); };
        const interpolate = (a,b,q) => a.map((v,i) => Math.round(v+(b[i]-v)*q));
        const colors = interpolate(interpolate([13,27,26],[242,232,217],ease(4.8,6.95)),[248,240,228],ease(10.95,11.65));
        this.style.setProperty('--scene-bg', 'rgb(' + colors.join(',') + ')');
      };
      const tick = () => {
        this.syncBackground();
        if (!this.video.paused && !this.completed) this.colorFrame = requestAnimationFrame(tick);
      };
      this.video.addEventListener('playing', () => {
        this.toggle.textContent = 'Pause';
        cancelAnimationFrame(this.colorFrame);
        tick();
      });
      this.video.addEventListener('seeked', this.syncBackground);
      this.video.addEventListener('pause', () => { cancelAnimationFrame(this.colorFrame); this.syncBackground(); });
      this.video.addEventListener('pause', () => { if (!this.completed) this.toggle.textContent = 'Lire'; });
      this.video.addEventListener('ended', () => { this.finish('ended'); if (this.hasAttribute('auto-next')) this.goToNext(); });
      this.video.addEventListener('error', () => this.finish('media-error'));
      this.toggle.addEventListener('click', () => this.video.paused ? this.play() : this.video.pause());
      this.skip.addEventListener('click', () => { this.finish('skipped'); this.goToNext(); });
      this.replay.addEventListener('click', () => this.restart());
      this.continueButton.addEventListener('click', () => this.goToNext());
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.finish('reduced-motion');
      } else {
        this.play();
      }
    }
    async play() {
      if (!this.video || this.completed) return;
      try { await this.video.play(); }
      catch { if (!this.completed) this.toggle.textContent = 'Lire'; }
    }
    finish(reason) {
      if (this.completed) return;
      this.completed = true;
      this.video.pause();
      this.endPoster.hidden = false;
      this.syncBackground?.();
      this.toggle.hidden = true;
      this.skip.hidden = true;
      this.replay.hidden = false;
      this.continueButton.hidden = false;
      this.dispatchEvent(new CustomEvent('caza-intro:complete', { bubbles:true, composed:true, detail:{ reason } }));
    }
    restart() {
      this.completed = false;
      this.endPoster.hidden = true;
      this.style.setProperty('--scene-bg', '#0D1B1A');
      this.toggle.hidden = false;
      this.toggle.textContent = 'Lire';
      this.skip.hidden = false;
      this.replay.hidden = true;
      this.continueButton.hidden = true;
      try { this.video.currentTime = 0; } catch {}
      this.play();
    }
    goToNext() {
      // The host project chooses the destination; we don't alter its layout.
      const selector = this.getAttribute('next');
      if (selector) {
        try {
          const target = document.querySelector(selector);
          if (target) target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block:'start' });
        } catch {}
      }
      this.dispatchEvent(new CustomEvent('caza-intro:continue', { bubbles:true, composed:true }));
    }
  }
  customElements.define('caza-intro', CazaIntro);
})();
