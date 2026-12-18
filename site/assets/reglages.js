/*
  Réglages communs à tous les jeux : niveau, nombre de questions, chrono, lecture à voix haute.
  Utilisation dans un jeu :
    const R = Reglages.init({ key:"cp-mon-jeu-v1", niveaux:{ facile:"…", moyen:"…", difficile:"…" }, onChange: nouvellePartie });
    R().niveau     → "facile" | "moyen" | "difficile"
    R().questions  → 5 | 10 | 15 | 20
    R().son        → "erreur" | "toujours" | "jamais"  (voir Reglages.parler)
    Reglages.chrono(quandFini)  → lance le chrono de la question (rien si « Pas de chrono »)
    Reglages.stop()             → arrête le chrono (bonne réponse)
  Option champs:["niveau","son"] pour n'afficher que certains réglages.
  Les réglages sont gardés sur l'appareil, un jeu à la fois.
*/
(function(){
  const OPTIONS = {
    niveau:    { titre:"Niveau", choix:[["facile","🙂 Facile"],["moyen","😃 Moyen"],["difficile","🔥 Difficile"]] },
    questions: { titre:"Nombre de questions", choix:[[5,"5"],[10,"10"],[15,"15"],[20,"20"]] },
    chrono:    { titre:"Temps pour répondre", choix:[[0,"Pas de chrono"],[20,"20 s"],[10,"10 s"],[6,"6 s"]] },
    son:       { titre:"Voix de la tablette", choix:[["erreur","🔊 Seulement si erreur"],["toujours","🔊 Toujours"],["jamais","🔇 Jamais"]] },
    auto:      { titre:"Niveau qui monte tout seul", choix:[[1,"🚀 Oui (2 parties presque parfaites)"],[0,"Non"]] }
  };
  const DEFAUT = { niveau:"moyen", questions:10, chrono:0, son:"erreur", auto:1, reussites:0 };
  let key, etat, niveaux, onChange, champs = null, timer = null;

  const css = `
  .rg-btn{display:inline-flex;align-items:center;gap:6px;padding:10px 14px;border-radius:12px;background:var(--chip);font-weight:700;font-size:17px;border:0;cursor:pointer;color:inherit;font-family:inherit}
  .rg-badge{font-size:13px;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--panel)}
  .rg-ov{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:50;
    padding:max(16px,env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) max(16px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}
  .rg-ov[hidden]{display:none}
  .rg-box{background:var(--panel);color:var(--ink);border-radius:22px;padding:22px;width:min(560px,100%);max-height:100%;overflow:auto;display:flex;flex-direction:column;gap:16px;box-shadow:0 10px 40px rgba(0,0,0,.3);font-family:inherit}
  .rg-box h2{margin:0;font-size:26px}
  .rg-sec{display:flex;flex-direction:column;gap:8px}
  .rg-sec b{font-size:17px}
  .rg-row{display:flex;flex-wrap:wrap;gap:6px}
  .rg-row button{flex:1 1 auto;padding:12px 10px;border-radius:12px;border:2px solid var(--line);background:var(--bg);font:inherit;font-size:17px;font-weight:700;color:inherit;cursor:pointer}
  .rg-row button.on{background:var(--ink);color:var(--panel);border-color:var(--ink)}
  .rg-aide{color:var(--muted);font-size:15px;margin:0}
  .rg-ok{padding:16px;border-radius:14px;border:0;font:inherit;font-size:20px;font-weight:700;background:var(--ink);color:var(--panel);cursor:pointer}
  .rg-bar{position:fixed;left:0;right:0;top:0;height:calc(8px + env(safe-area-inset-top,0px));z-index:40;pointer-events:none}
  .rg-bar i{display:block;height:100%;width:100%;background:#2f9e44;transform-origin:left;transition:background .3s}
  .rg-bar i.warn{background:#f59f00}.rg-bar i.late{background:#e03131}
  .rg-voix{display:flex;flex-direction:column;gap:6px}
  .rg-voix button{text-align:left}
  .rg-essai{padding:12px;border-radius:12px;border:2px solid var(--line);background:var(--bg);font:inherit;font-size:17px;font-weight:700;color:inherit;cursor:pointer}
  /* Barre du haut adaptative (tablettes 8 et 11 pouces) : les activités tiennent sur une ligne qu'on fait glisser,
     pour laisser la hauteur à l'exercice (moins de réduction, texte plus grand). */
  header .seg{scrollbar-width:none;-webkit-overflow-scrolling:touch}
  header .home,.rg-btn{flex:0 0 auto;white-space:nowrap}
  header .seg::-webkit-scrollbar{display:none}
  @media (max-width:760px){
    header #modes.seg{flex:1 0 100%;flex-wrap:nowrap;overflow-x:auto}
    header .seg button{flex:0 0 auto;white-space:nowrap}
    header h1{font-size:19px}
  }
  @media (max-height:620px) and (min-width:761px){
    header{flex-wrap:nowrap}
    header h1{font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:0 1 auto}
    header .seg{flex:0 1 auto;min-width:0;flex-wrap:nowrap;overflow-x:auto}
    header .seg button{flex:0 0 auto;white-space:nowrap;padding:6px 10px}
  }`;

  function charger(){
    let e; try { e = Object.assign({}, DEFAUT, JSON.parse(localStorage.getItem(key)) || {}) } catch(x) { e = { ...DEFAUT } }
    if (e.son === true) e.son = "erreur"; if (e.son === false) e.son = "jamais";   // anciens réglages oui / non
    return e;
  }
  function sauver(){ try { localStorage.setItem(key, JSON.stringify(etat)) } catch(e) {} }
  const nomNiveau = () => OPTIONS.niveau.choix.find(c => c[0]===etat.niveau)[1];

  function bouton(){
    const b = document.createElement("button");
    b.className = "rg-btn"; b.id = "rgBtn"; b.type = "button";
    b.setAttribute("aria-label","Réglages du jeu");
    const home = document.querySelector("header .home");
    (home ? home.parentNode : document.body).insertBefore(b, home ? home.nextSibling : null);
    b.onclick = ouvrir; maj();
  }
  function maj(){ const b = document.getElementById("rgBtn"); if (b) b.innerHTML = '⚙️ <span class="rg-badge">'+nomNiveau()+'</span>' }

  function ouvrir(){
    stop();
    let brouillon = { ...etat };
    const ov = document.createElement("div"); ov.className = "rg-ov";
    const dessiner = () => {
      ov.innerHTML = '<div class="rg-box" role="dialog" aria-label="Réglages"><h2>⚙️ Réglages</h2>' +
        Object.entries(OPTIONS).filter(([k]) => !champs || champs.includes(k) || (k==="auto" && champs.includes("niveau"))).map(([k,o]) => '<div class="rg-sec"><b>'+o.titre+'</b><div class="rg-row">' +
          o.choix.map(([v,l]) => '<button type="button" data-k="'+k+'" data-v="'+v+'" class="'+(String(brouillon[k])===String(v)?"on":"")+'">'+l+'</button>').join("") +
          '</div>' + (k==="niveau" && niveaux ? '<p class="rg-aide">'+(niveaux[brouillon.niveau]||"")+'</p>' : '') + '</div>').join("") +
        sectionSon() +
        '<button type="button" class="rg-ok" id="rgOk">✓ Valider et rejouer</button></div>';
      ov.querySelectorAll(".rg-row button").forEach(b => b.onclick = () => {
        const o = OPTIONS[b.dataset.k].choix.find(c => String(c[0])===b.dataset.v);
        brouillon[b.dataset.k] = o[0]; dessiner();
      });
      brancherSon(ov, dessiner);
      ov.querySelector("#rgOk").onclick = () => { if (brouillon.niveau !== etat.niveau) brouillon.reussites = 0; etat = brouillon; sauver(); maj(); ov.remove(); onChange && onChange() };
    };
    ov.onclick = e => { if (e.target===ov) { ov.remove(); onChange && onChange() } };
    dessiner(); document.body.appendChild(ov);
  }

  function chrono(quandFini){
    stop();
    if (!etat.chrono) return;
    const total = etat.chrono*1000, debut = performance.now();
    const bar = document.createElement("div"); bar.className = "rg-bar"; bar.innerHTML = "<i></i>";
    document.body.appendChild(bar);
    const i = bar.firstChild;
    const pas = () => {
      const reste = 1 - (performance.now()-debut)/total;
      if (reste <= 0) { stop(); quandFini && quandFini(); return }
      i.style.transform = "scaleX("+reste+")";
      i.className = reste < .25 ? "late" : reste < .5 ? "warn" : "";
      timer = { raf: requestAnimationFrame(pas), bar };
    };
    timer = { raf: requestAnimationFrame(pas), bar };
  }
  function stop(){ if (timer) { cancelAnimationFrame(timer.raf); timer.bar.remove(); timer = null } }

  /* Un écran d'exercice doit tenir sur une vue de tablette, sans défiler :
     si le contenu dépasse, on le réduit (zoom) juste ce qu'il faut. Les pages-listes défilent normalement. */
  const LISTES = ".parents,.paroles,.books,.parcours,.galerie";
  let fitRaf = 0;
  function ajuster(){
    cancelAnimationFrame(fitRaf);
    fitRaf = requestAnimationFrame(() => {
      const main = document.querySelector("main"); if (!main) return;
      main.style.zoom = "";
      if (main.querySelector(LISTES)) return;
      const header = document.querySelector("header"), cs = getComputedStyle(document.body);
      const dispo = window.innerHeight - (header ? header.offsetHeight : 0) - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 4;
      const flex = main.style.flex; main.style.flex = "none";          // hauteur naturelle du contenu
      const besoin = main.scrollHeight, large = main.scrollWidth, dispoL = document.documentElement.clientWidth;
      main.style.flex = flex;
      const z = Math.min(1, dispo / besoin, dispoL / Math.max(large, 1));
      if (z < 1) main.style.zoom = Math.max(.5, z).toFixed(3);
    });
  }
  function surveiller(){
    const main = document.querySelector("main"); if (!main) return;
    new MutationObserver(() => { ajuster(); bilanAuto() }).observe(main, { childList:true, subtree:true, characterData:true });
    ecouterBruits(main);
    /* l'activité choisie reste visible dans la barre qu'on fait glisser */
    const voirMode = () => { const b = document.querySelector("header .seg button.on"); if (b) try { b.scrollIntoView({ block:"nearest", inline:"nearest" }) } catch(x) {} };
    document.querySelectorAll("header .seg").forEach(sg => sg.addEventListener("click", () => setTimeout(voirMode, 50)));
    setTimeout(voirMode, 300);
    window.addEventListener("resize", ajuster);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajuster);
    ajuster();
  }

  /* Niveau qui monte tout seul : à l'écran de fin (« 9 / 10 ⭐ »), une partie réussie à 90 % ou plus compte.
     Deux de suite au même niveau → niveau au-dessus pour la prochaine partie. Une partie ratée remet le compte à zéro. */
  const ORDRE = ["facile","moyen","difficile"];
  function bilanAuto(){
    const fin = document.querySelector("main .end"); if (!fin || fin.dataset.rgVu) return;
    fin.dataset.rgVu = "1";
    bruit("fin");
    const m = (fin.textContent || "").match(/(\d+)\s*\/\s*(\d+)\s*⭐/); if (!m) return;
    const n = +m[1], total = +m[2]; if (!total || (champs && !champs.includes("niveau"))) return;
    etat.reussites = n/total >= .9 ? (etat.reussites||0) + 1 : 0;
    const i = ORDRE.indexOf(etat.niveau);
    if (etat.auto && etat.reussites >= 2 && i >= 0 && i < 2) {
      etat.niveau = ORDRE[i+1]; etat.reussites = 0; maj();
      const p = document.createElement("p"); p.className = "rg-monte";
      p.textContent = "🚀 Bravo ! Tu passes au niveau " + nomNiveau() + " !";
      p.style.cssText = "font-size:clamp(20px,3vw,28px);font-weight:700;margin:0;color:var(--ok-ink,#2b8a3e)";
      fin.insertBefore(p, fin.children[1] || null);
      parler("Bravo ! Tu passes au niveau " + nomNiveau().replace(/^\S+\s/, "") + " !", "consigne");
    } else if (etat.auto && etat.reussites === 1 && i < 2) {
      const p = document.createElement("p"); p.className = "rg-aide";
      p.textContent = "Encore une partie comme ça et le niveau monte ! 🚀";
      fin.appendChild(p);
    }
    sauver();
  }

  function init(o){
    key = o.key + "-reglages"; niveaux = o.niveaux; onChange = o.onChange; champs = o.champs || null;
    etat = charger();
    try {
      if (/\/francais\//.test(location.pathname) && !localStorage.getItem(key+"-montee1")) {
        if (etat.niveau === "facile") { etat.niveau = "moyen"; sauver() }
        localStorage.setItem(key+"-montee1", "1");
      }
    } catch(x) {}
    if (!document.getElementById("rg-css")) { const s = document.createElement("style"); s.id = "rg-css"; s.textContent = css; document.head.appendChild(s) }
    bouton(); surveiller();
    return () => etat;
  }
  /* Prononciation : la voix lit « é » tout seul « e accent aigu ». On le remplace par « et » (même son [é]).
     Branché sur toute la page : vaut pour tous les jeux, quelle que soit la façon dont ils font parler la tablette. */
  const B = "(^|[\\s,.;:!?«»\"'’()\\-])", F = "(?=$|[\\s,.;:!?«»\"'’()\\-])";
  const prononcer = t => String(t)
    .replace(new RegExp(B+"[éÉ]"+F,"g"), "$1et")      // « é » seul → [é]
    .replace(new RegExp(B+"[èêÈÊ]"+F,"g"), "$1ai");    // « è » seul → [è], pas « e accent grave »
  try {
    const parlerOrig = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = u => { try { u.text = prononcer(u.text); const v = voixFr(); if (v) u.voice = v; u.lang = "fr-FR"; u.rate = son.vitesse; u.pitch = 1.05 } catch(x) {} parlerOrig(u) };
  } catch(x) {}
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop() });
  /* Voix : la consigne est toujours dite ; une bonne réponse seulement si « Toujours » ;
     une erreur sauf si « Jamais » (c'est là que la voix aide l'enfant seul). */
  function parler(texte, quand){
    const s = etat ? etat.son : "erreur";
    if (s === "jamais" && quand !== "consigne") return;
    if (quand === "succes" && s !== "toujours") return;
    try {
      const u = new SpeechSynthesisUtterance(texte);                  // voix, vitesse : réglées pour toute la page (plus bas)
      if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();   // couper seulement si ça parle déjà
      speechSynthesis.resume(); speechSynthesis.speak(u);
    } catch(x) {}
  }
  /* ----- Voix et sons : un seul réglage pour tous les jeux (gardé sur la tablette) ----- */
  const SON_KEY = "ecole-son-v1";
  let son = (() => { try { return Object.assign({ voix:"", vitesse:.85, bruits:1 }, JSON.parse(localStorage.getItem(SON_KEY)) || {}) } catch(x) { return { voix:"", vitesse:.85, bruits:1 } } })();
  const sauverSon = () => { try { localStorage.setItem(SON_KEY, JSON.stringify(son)) } catch(x) {} };
  const voixFrancaises = () => { try { return speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)) } catch(x) { return [] } };
  /* La plus naturelle d'abord : voix « réseau » ou « améliorées » (Google, Samsung, Apple…), puis voix de France, puis le reste. */
  const note = v => (/natural|neural|premium|enhanced|amélior|google|samsung|amelie|amélie|audrey|thomas|marie|denise|henri|vivienne/i.test(v.name) ? 4 : 0)
    + (/fr[-_]FR/i.test(v.lang) ? 2 : 0) + (/compact|eloquence|grandma|grandpa|rocko|shelley|jacques/i.test(v.name) ? -5 : 0);
  let _voix = null;
  function voixFr(){
    if (_voix) return _voix;
    const vs = voixFrancaises();
    _voix = vs.find(v => v.name === son.voix) || vs.slice().sort((a,b) => note(b) - note(a))[0] || null;
    return _voix;
  }
  try { speechSynthesis.onvoiceschanged = () => { _voix = null; voixFr() } } catch(x) {}
  const nomVoix = v => v.name.replace(/\s*\(.*\)\s*$/, "").trim() || v.name;
  /* voix proposées : celles de France d'abord (accent d'Adrien), une seule par nom, les 6 meilleures */
  function voixProposees(){
    const tout = voixFrancaises(), fr = tout.filter(v => /fr[-_]FR/i.test(v.lang)), base = fr.length ? fr : tout, vus = new Set();
    return base.sort((a,b) => note(b) - note(a)).filter(v => { const n = nomVoix(v); if (vus.has(n)) return false; vus.add(n); return true })
      .filter((v,i) => i === 0 || note(v) >= 0).slice(0, 6);                // pas les voix « pour rire » (Grandma, Rocko…)
  }
  function sectionSon(){
    const vs = voixProposees(), cur = voixFr();
    return '<div class="rg-sec"><b>🔊 Voix et sons (pour tous les jeux)</b>' +
      (vs.length > 1 ? '<div class="rg-row rg-voix">' + vs.map(v => '<button type="button" data-voix="'+v.name.replace(/"/g,"&quot;")+'" class="'+(cur && cur.name===v.name ? "on" : "")+'">🗣️ '+nomVoix(v)+'</button>').join("") + '</div>' : '') +
      '<div class="rg-row">' + [[.7,"🐢 Lente"],[.85,"🙂 Normale"],[1,"🐇 Rapide"]].map(([v,l]) => '<button type="button" data-vit="'+v+'" class="'+(son.vitesse===v?"on":"")+'">'+l+'</button>').join("") + '</div>' +
      '<div class="rg-row">' + [[1,"🔔 Petits sons : oui"],[0,"Petits sons : non"]].map(([v,l]) => '<button type="button" data-bru="'+v+'" class="'+(son.bruits===v?"on":"")+'">'+l+'</button>').join("") + '</div>' +
      '<button type="button" class="rg-essai" id="rgEssai">▶ Essayer la voix</button></div>';
  }
  function brancherSon(ov, redessiner){
    ov.querySelectorAll("[data-voix]").forEach(b => b.onclick = () => { son.voix = b.dataset.voix; _voix = null; sauverSon(); redessiner(); essai() });
    ov.querySelectorAll("[data-vit]").forEach(b => b.onclick = () => { son.vitesse = +b.dataset.vit; sauverSon(); redessiner(); essai() });
    ov.querySelectorAll("[data-bru]").forEach(b => b.onclick = () => { son.bruits = +b.dataset.bru; sauverSon(); redessiner(); bruit("ok") });
    const e = ov.querySelector("#rgEssai"); if (e) e.onclick = essai;
  }
  function essai(){ parler("Bonjour Adrien ! On lit ensemble : la plume, le chapeau.", "consigne") }

  /* Petits sons (sans fichier) : un « ding » doux pour une bonne réponse, un son grave pour une erreur, une petite fanfare à la fin. */
  let ac = null;
  function audio(){ try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume() } catch(x) { ac = null } return ac }
  document.addEventListener("pointerdown", audio, { once:true, capture:true });
  function note1(f, t0, dur, type, vol){
    const c = audio(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (type === "triangle") o.frequency.exponentialRampToValueAtTime(f*.8, t+dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t+.015); g.gain.exponentialRampToValueAtTime(.0001, t+dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t+dur+.02);
  }
  const dernier = {};
  function bruit(quoi){
    if (!son.bruits) return;
    const n = performance.now(); if (n - (dernier[quoi]||0) < 350) return; dernier[quoi] = n;
    if (quoi === "ok") { note1(880, 0, .16, "sine", .16); note1(1318.5, .09, .28, "sine", .14) }
    else if (quoi === "erreur") { note1(330, 0, .22, "triangle", .12) }
    else if (quoi === "fin") { [523.3, 659.3, 784, 1046.5].forEach((f,i) => note1(f, i*.11, .35, "sine", .13)) }
  }
  /* On écoute les classes que posent les jeux : .ok = trouvé, .bad = erreur. */
  function ecouterBruits(main){
    new MutationObserver(ms => ms.forEach(m => {
      const el = m.target, avant = " " + (m.oldValue || "") + " ";
      if (!el.classList || el.closest(".rg-ov")) return;
      if (el.classList.contains("ok") && !/ ok /.test(avant)) bruit("ok");
      else if (el.classList.contains("bad") && !/ bad /.test(avant)) bruit("erreur");
    })).observe(main, { attributes:true, attributeFilter:["class"], attributeOldValue:true, subtree:true });
  }
  /* Pas deux fois la même question dans une série : const neuf = Reglages.sansDoublon(); neuf(() => question(), q => q.cle) */
  function sansDoublon(){
    const vus = new Set();
    return (gen, cle = x => JSON.stringify(x)) => {
      let x, k, n = 0;
      do { x = gen(); k = cle(x); n++ } while (vus.has(k) && n < 400);
      vus.add(k); return x;
    };
  }
  window.Reglages = { init, chrono, stop, parler, sansDoublon };
})();
