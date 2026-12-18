/*
  Gestes de la méthode Borel-Maisonny : un avatar dessiné (plan américain) par son.
  Les gestes suivent la fiche « Les gestes Borel-Maisonny » utilisée en CP (école publique), redits avec nos mots.
  Un geste = un SON, pas une lettre : dans « rose », le s se dit [z] → geste du z.

  Utilisation :
    Gestes.LISTE                → [{ id, son, graphies, dit, texte, mot }]
    Gestes.svg(id)              → le dessin (chaîne SVG)
    Gestes.carte(id, {petit})   → carte HTML : dessin + écriture du son
    Gestes.muet()               → carte « chut, on ne l'entend pas » (lettre muette)
*/
(function(){
  /* ---------- les gestes ----------
     mains : [{ f:forme, at:repère ou [x,y], r:rotation }]  (1re main = main droite du personnage, à gauche de l'image)
     mv : mouvement dessiné en orange (ouvre, zigzag, S, frotte, monte, souffle) */
  const G = [
    // voyelles
    { id:"a",  son:"a",  graphies:["a"],            dit:"a",  mot:"ami",    texte:"J'ouvre grand la main.", mains:[{ f:"ouverte", at:"devant" }] },
    { id:"i",  son:"i",  graphies:["i","y"],        dit:"i",  mot:"lit",    texte:"Je lève un doigt.", mains:[{ f:"index", at:"devant" }] },
    { id:"o",  son:"o",  graphies:["o","au","eau"], dit:"o",  mot:"moto",   texte:"Mes doigts font un rond.", mains:[{ f:"rond", at:"devant" }] },
    { id:"u",  son:"u",  graphies:["u"],            dit:"u",  mot:"lune",   texte:"Je lève deux doigts.", mains:[{ f:"deux", at:"devant" }] },
    { id:"é",  son:"é",  graphies:["é","er","ez"],  dit:"é",  mot:"télé",   texte:"Ma main penche en avant, comme l'accent de é.", mains:[{ f:"plate", at:"devant", r:35 }], mv:"avant" },
    { id:"è",  son:"è",  graphies:["è","ê","ai","ei","et"], dit:"è", mot:"père", texte:"Ma main penche en arrière, comme l'accent de è.", mains:[{ f:"plate", at:"devant", r:-35 }], mv:"arriere" },
    { id:"e",  son:"e",  graphies:["e"],            dit:"e",  mot:"petit",  texte:"Ma main fait un creux, comme pour boire de l'eau.", mains:[{ f:"creux", at:[106,170] }] },
    { id:"eu", son:"eu", graphies:["eu","œu"],      dit:"eu", mot:"feu",    texte:"Mon pouce passe entre mes doigts.", mains:[{ f:"pouce", at:"devant" }] },
    { id:"ou", son:"ou", graphies:["ou"],           dit:"ou", mot:"loup",   texte:"Je fais le rond du o et les deux doigts du u.", mains:[{ f:"rond", at:"devant" },{ f:"deux", at:"devantD" }] },
    { id:"on", son:"on", graphies:["on","om"],      dit:"on", mot:"ballon", texte:"Je pose le rond du o sur mon nez.", mains:[{ f:"rond", at:"nez" }] },
    { id:"an", son:"an", graphies:["an","en","am","em"], dit:"an", mot:"maman", texte:"Je pose la main du a sur mon nez.", mains:[{ f:"ouverte", at:"nez", r:-10 }] },
    { id:"in", son:"in", graphies:["in","im","ain","ein","un"], dit:"in", mot:"lapin", texte:"Je pose le doigt du i debout contre mon nez.", mains:[{ f:"index", at:"nezG", r:8 }] },
    { id:"oi", son:"oi", graphies:["oi"],           dit:"oi", mot:"roi",    texte:"Mes doigts se touchent, puis s'ouvrent.", mains:[{ f:"pince", at:"devant" }], mv:"ouvre" },
    // consonnes
    { id:"f",  son:"f",  graphies:["f","ph"],       dit:"feu", mot:"fée",  texte:"Je frotte fort mes mains.", mains:[{ f:"plate", at:[92,190], r:70 },{ f:"plate", at:[128,190], r:-70 }], mv:"frotte" },
    { id:"s",  son:"s",  graphies:["s","ss","c","ç"], dit:"seu", mot:"sac", texte:"Je dessine un S avec mon doigt.", mains:[{ f:"index", at:"devant" }], mv:"S" },
    { id:"ch", son:"ch", graphies:["ch"],           dit:"cheu", mot:"chat", texte:"Je tiens mes joues.", mains:[{ f:"ouverte", at:"joueG", r:-20 },{ f:"ouverte", at:"joueD", r:20 }] },
    { id:"v",  son:"v",  graphies:["v"],            dit:"veu", mot:"vélo", texte:"Mes deux mains font un V.", mains:[{ f:"plate", at:[98,196], r:-24 },{ f:"plate", at:[122,196], r:24 }] },
    { id:"z",  son:"z",  graphies:["z","s"],        dit:"zeu", mot:"zoo",  texte:"Mon doigt vole en zigzag, comme un moustique.", mains:[{ f:"index", at:"devant", r:-20 }], mv:"zigzag" },
    { id:"j",  son:"j",  graphies:["j","g"],        dit:"jeu", mot:"jupe", texte:"Je fais un petit point sur ma joue.", mains:[{ f:"index", at:"joueG", r:40 }], mv:"point" },
    { id:"l",  son:"l",  graphies:["l"],            dit:"leu", mot:"lune", texte:"Mon doigt est devant ma bouche, ma langue chante l.", mains:[{ f:"index", at:"bouche" }] },
    { id:"r",  son:"r",  graphies:["r"],            dit:"reu", mot:"rat",  texte:"Je montre ma gorge.", mains:[{ f:"index", at:"gorge", r:0 }] },
    { id:"m",  son:"m",  graphies:["m"],            dit:"meu", mot:"maman", texte:"Je pose trois doigts, puis je les lève.", mains:[{ f:"trois", at:"devantBas" }], mv:"monte" },
    { id:"n",  son:"n",  graphies:["n"],            dit:"neu", mot:"nid",  texte:"Je pose mon doigt couché sur mon nez.", mains:[{ f:"index", at:"nez", r:70 }] },
    { id:"p",  son:"p",  graphies:["p"],            dit:"peu",    mot:"papa", texte:"Je ferme le poing, puis j'ouvre la main.", mains:[{ f:"poing", at:"devant" }], mv:"ouvre" },
    { id:"t",  son:"t",  graphies:["t"],            dit:"teu",    mot:"tapis", texte:"Mon pouce et mon doigt se touchent, puis s'ouvrent.", mains:[{ f:"pince", at:"devant", r:-15 }], mv:"ouvre" },
    { id:"c",  son:"c",  graphies:["c","qu","k"],   dit:"keu",    mot:"coq",  texte:"Mon doigt montre le fond de ma bouche.", mains:[{ f:"index", at:"bouche", r:70 }] },
    { id:"b",  son:"b",  graphies:["b"],            dit:"beu",    mot:"bébé", texte:"Mon poing est sur mon ventre, puis je l'ouvre.", mains:[{ f:"poing", at:"ventre" }], mv:"ouvre" },
    { id:"d",  son:"d",  graphies:["d"],            dit:"deu",    mot:"dos",  texte:"Mon poing se ferme dans mon dos.", mains:[{ f:"poing", at:"dos" }] },
    { id:"g",  son:"g",  graphies:["g","gu"],       dit:"gueu",  mot:"gare", texte:"Je montre ma bouche, puis ma gorge.", mains:[{ f:"index", at:"menton", r:30 }], mv:"descend" }
  ];

  /* ---------- l'avatar ---------- */
  const P = {   // repères sur le dessin (viewBox 220 × 260)
    devant:[46,118], devantD:[174,118], devantBas:[60,200], nez:[110,102], nezG:[103,98], bouche:[110,114],
    joueG:[76,118], joueD:[144,118], gorge:[110,182], menton:[112,128], ventre:[110,212], dos:[176,200]
  };
  const PEAUX = ["#f6d3b3","#e8b48f","#c68863","#8d5a3b"];
  const CHEVEUX = ["#3b2a20","#7a4a24","#d9a441","#1f1f24","#a33b20"];
  const PULLS = ["#1c7ed6","#e8590c","#2b8a3e","#ae3ec9","#f59f00","#0c8599","#d6336c"];
  const FONDS = ["#e7f5ff","#fff4e6","#ebfbee","#f8f0fc","#fff9db","#e3fafc","#fff0f6"];
  
  function cheveux(style, c){
    switch(style){
      case 0: return '<path d="M70 92 Q70 50 110 50 Q150 50 150 92 Q140 66 110 64 Q80 66 70 92Z" fill="'+c+'"/>';   // court
      case 1: return '<path d="M68 96 Q64 48 110 48 Q156 48 152 96 L156 150 Q146 136 146 100 Q138 66 110 64 Q82 66 74 100 Q74 136 64 150Z" fill="'+c+'"/>';   // long
      case 2: return [[80,62],[96,52],[114,50],[130,54],[144,66],[72,80],[148,82]].map(([x,y]) => '<circle cx="'+x+'" cy="'+y+'" r="15" fill="'+c+'"/>').join("");   // bouclés
      case 3: return '<path d="M70 92 Q70 50 110 50 Q150 50 150 92 Q140 66 110 64 Q80 66 70 92Z" fill="'+c+'"/><circle cx="110" cy="42" r="15" fill="'+c+'"/>';   // chignon
      default: return '<path d="M70 92 Q70 50 110 50 Q150 50 150 92 Q140 66 110 64 Q80 66 70 92Z" fill="'+c+'"/><path d="M148 74 Q176 84 168 126 Q160 104 146 92Z" fill="'+c+'"/>';   // queue de cheval
    }
  }
  /* une main : paume en (0,0), doigts vers le haut, agrandie ×1.5 */
  function main(f, x, y, r, peau){
    const o = 'fill="'+peau+'" stroke="#00000040" stroke-width="1.2"';
    const doigt = (a, l, dx=0) => '<rect x="'+(dx-2.9)+'" y="'+(-6-l)+'" width="5.8" height="'+(l+6)+'" rx="2.9" transform="rotate('+a+')" '+o+'/>';
    const paume = '<rect x="-9" y="-8" width="18" height="18" rx="7" '+o+'/>';
    let d = "";
    switch(f){
      case "ouverte": d = doigt(-34,13)+doigt(-11,15)+doigt(11,15)+doigt(32,13)+doigt(-78,10)+paume; break;
      case "index":   d = doigt(0,17)+paume+'<path d="M-6 -3 h12 M-6 2 h12" stroke="#00000030" stroke-width="1.2"/>'; break;
      case "deux":    d = doigt(-11,16)+doigt(11,16)+paume; break;
      case "trois":   d = doigt(-15,14)+doigt(0,15)+doigt(15,14)+paume; break;
      case "rond":    d = '<circle cx="0" cy="-12" r="11" fill="none" stroke="'+peau+'" stroke-width="7"/><circle cx="0" cy="-12" r="11" fill="none" stroke="#00000030" stroke-width="1"/>'+paume; break;
      case "creux":   d = '<path d="M-17 -8 Q-17 12 0 12 Q17 12 17 -8 Q9 -2 0 -2 Q-9 -2 -17 -8Z" '+o+'/>'+   // main en coupe, paume vers le ciel
                          '<path d="M-17 -8 Q-9 -2 0 -2 Q9 -2 17 -8" fill="none" stroke="#00000055" stroke-width="1.4"/>'+
                          '<path d="M-9 1 Q-8 8 -4 10 M-2 1 Q-1 9 2 11 M6 0 Q7 7 9 9" fill="none" stroke="#00000030" stroke-width="1"/>'+
                          '<rect x="-21" y="-16" width="6" height="14" rx="3" transform="rotate(-20 -18 -8)" '+o+'/>'; break;
      case "pouce":   d = paume+'<circle cx="0" cy="-10" r="4" '+o+'/><path d="M-6 -3 h12 M-6 2 h12" stroke="#00000030" stroke-width="1.2"/>'; break;
      case "pince":   d = doigt(14,15)+doigt(-30,11)+paume+'<circle cx="-2" cy="-20" r="2.5" fill="#e8590c"/>'; break;
      case "plate":   d = '<rect x="-7" y="-20" width="14" height="32" rx="6" '+o+'/>'; break;
      case "poing":   d = paume+'<path d="M-6 -4 h12 M-6 0 h12 M-6 4 h12" stroke="#00000035" stroke-width="1.2"/>'; break;
    }
    return '<g transform="translate('+x+' '+y+') rotate('+(r||0)+') scale(1.8)">'+d+'</g>';
  }
  function bras(sx, sy, x, y, cote, pull){
    const cx = (sx+x)/2 + cote*28, cy = Math.max(sy, y) + 26;
    return '<path d="M'+sx+' '+sy+' Q'+cx+' '+cy+' '+x+' '+(y+8)+'" fill="none" stroke="'+pull+'" stroke-width="19" stroke-linecap="round"/>';
  }
  const ORANGE = 'stroke="#e8590c" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  function fleche(d){ return '<path d="'+d+'" '+ORANGE+' marker-end="url(#gf)"/>' }
  function mouvement(mv, at){
    const [x,y] = at;
    switch(mv){
      case "ouvre":   return [[-26,-26],[0,-34],[26,-26]].map(([dx,dy]) => '<path d="M'+(x+dx*.55)+' '+(y+dy*.55)+' L'+(x+dx)+' '+(y+dy)+'" '+ORANGE+'/>').join("");
      case "zigzag":  return fleche("M"+(x-20)+" "+(y-42)+" l10 -10 l10 10 l10 -10 l10 10");
      case "S":       return fleche("M"+(x+16)+" "+(y-56)+" C"+(x-14)+" "+(y-66)+" "+(x-18)+" "+(y-40)+" "+x+" "+(y-38)+" S"+(x+16)+" "+(y-14)+" "+(x-14)+" "+(y-14));
      case "frotte":  return fleche("M88 158 h44")+fleche("M132 166 h-44");
      case "monte":   return fleche("M"+(x+30)+" "+(y+4)+" v-34");
      case "avant":   return fleche("M"+(x-6)+" "+(y-40)+" l14 -10");
      case "arriere": return fleche("M"+(x+6)+" "+(y-40)+" l-14 -10");
      case "point":   return '<circle cx="'+(x+8)+'" cy="'+(y+2)+'" r="4" fill="#e8590c"/>';
      case "descend": return fleche("M"+(x+22)+" "+(y-14)+" v26");
    }
    return "";
  }
  const pos = a => Array.isArray(a) ? a : P[a];

  function svg(id){
    const g = G.find(x => x.id === id); if (!g) return "";
    const i = G.indexOf(g);   // un personnage différent pour chaque son
    const peau = PEAUX[(i*3) % 4], chev = CHEVEUX[(i*2) % 5], pull = PULLS[i % 7], fond = FONDS[(i*3+2) % 7], style = (i*3) % 5;
    const mains = g.mains.map(m => ({ ...m, p: pos(m.at) }));
    const droite = mains[0], gauche = mains[1];
    const dansLeDos = droite.at === "dos";
    let s = '<svg viewBox="0 0 220 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Geste du son '+g.son+'">' +
      '<defs><marker id="gf" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#e8590c"/></marker></defs>' +
      '<rect width="220" height="260" rx="26" fill="'+fond+'"/>';
    if (style === 1) s += cheveux(1, chev);                                   // cheveux longs : derrière la tête
    if (dansLeDos) s += main("poing", droite.p[0], droite.p[1], 0, peau) + mouvement("ouvre", droite.p) ; // la main derrière, qui dépasse
    s += '<path d="M54 262 Q50 176 70 160 Q90 150 110 150 Q130 150 150 160 Q170 176 166 262Z" fill="'+pull+'"/>' +   // buste (plan américain)
      '<rect x="99" y="124" width="22" height="30" rx="8" fill="'+peau+'"/>' +
      '<circle cx="110" cy="94" r="38" fill="'+peau+'"/>' +
      '<circle cx="71" cy="98" r="7" fill="'+peau+'"/><circle cx="149" cy="98" r="7" fill="'+peau+'"/>' +
      (style === 1 ? '<path d="M70 92 Q70 50 110 50 Q150 50 150 92 Q140 66 110 64 Q80 66 70 92Z" fill="'+chev+'"/>' : cheveux(style, chev)) +
      '<ellipse cx="97" cy="94" rx="4.5" ry="5.5" fill="#26292e"/><ellipse cx="123" cy="94" rx="4.5" ry="5.5" fill="#26292e"/>' +
      '<circle cx="98.5" cy="92" r="1.5" fill="#fff"/><circle cx="124.5" cy="92" r="1.5" fill="#fff"/>' +
      '<circle cx="88" cy="108" r="5" fill="#ff8fa3" opacity=".45"/><circle cx="132" cy="108" r="5" fill="#ff8fa3" opacity=".45"/>' +
      '<path d="M107 100 Q110 104 113 100" fill="none" stroke="#00000040" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M100 112 Q110 121 120 112" fill="#c92a2a" stroke="#8a1c1c" stroke-width="1.5"/>';
    // bras gauche du personnage (à droite de l'image) : au repos ou en geste
    s += gauche ? bras(152, 166, gauche.p[0], gauche.p[1], 1, pull) : '<path d="M152 166 Q172 200 166 258" fill="none" stroke="'+pull+'" stroke-width="19" stroke-linecap="round"/>';
    // bras droit (à gauche de l'image)
    s += dansLeDos ? '<path d="M68 166 Q60 200 70 230 Q100 246 150 226" fill="none" stroke="'+pull+'" stroke-width="19" stroke-linecap="round" opacity=".35"/>'
                   : bras(68, 166, droite.p[0], droite.p[1], -1, pull);
    mains.forEach(m => { if (!(dansLeDos && m === droite)) s += main(m.f, m.p[0], m.p[1], m.r, peau) });
    if (g.mv && !dansLeDos) s += mouvement(g.mv, droite.p);
    return s + '</svg>';
  }

  const CSS = `.gs-carte{display:flex;flex-direction:column;align-items:center;gap:4px;background:var(--panel,#fff);border-radius:20px;box-shadow:var(--shadow,0 2px 10px rgba(0,0,0,.08));padding:8px 8px 10px}
  .gs-carte svg{width:100%;height:auto;display:block;border-radius:16px}
  .gs-son{font-size:clamp(26px,4vh,40px);font-weight:700;line-height:1}
  .gs-graph{font-size:15px;color:var(--muted,#6b6f76)}
  .gs-muet{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:var(--panel,#fff);border-radius:20px;padding:14px;box-shadow:var(--shadow,0 2px 10px rgba(0,0,0,.08));font-weight:700}
  .gs-muet b{font-size:56px;line-height:1}`;
  function css(){ if (!document.getElementById("gs-css")) { const s = document.createElement("style"); s.id = "gs-css"; s.textContent = CSS; document.head.appendChild(s) } }
  function carte(id, o = {}){
    css(); const g = G.find(x => x.id === id); if (!g) return "";
    return '<div class="gs-carte" data-geste="'+id+'">'+svg(id)+'<div class="gs-son">'+g.son+'</div>'+(o.petit ? '' : '<div class="gs-graph">'+g.graphies.join(" · ")+'</div>')+'</div>';
  }
  function muet(lettre){ css(); return '<div class="gs-muet"><b>🤫</b>'+(lettre ? '« '+lettre+' »' : '')+'<span>on ne l\'entend pas</span></div>' }

  window.Gestes = { LISTE: G, svg, carte, muet, trouver: id => G.find(x => x.id === id) };
})();
