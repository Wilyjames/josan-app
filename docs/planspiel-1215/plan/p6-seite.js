// ============================================================
//  Planspiel 1215 · V19 — LA PAGE (étape « dessin d'abord ») : la ville seule, ses signes, le mot sous le doigt, une fiche courte.
//  Les fiches complètes, les réglages et les histoires (p4, p5) se branchent après la validation du dessin.
// ============================================================
(async () => {
  const PL = window.PL, app = document.getElementById("app"), esc = (s) => PL.esc(s);
  app.innerHTML = `<div class="pl"><header class="pl-kopf"><div class="pl-marke"><i>Z</i></div><div class="pl-titel"><b>Der Zwilling als Stadt</b><span>Oben denkt der Zwilling · am Fluss arbeitet das Büro · auf der Insel macht der Mitarbeiter die Stunde · die Bahn ist der Weg der Stunde</span></div>
<div class="pl-werk"><button class="pl-wk rund" data-z="aus" aria-label="Kleiner">−</button><button class="pl-wk rund" data-z="ein" aria-label="Größer">+</button><button class="pl-wk breit" data-z="ganz">Ganze Stadt</button></div></header>
<main class="pl-buehne"><div class="pl-karte" id="pl-buehne"></div><details class="pl-zeichen"><summary>Zeichen</summary><ul></ul></details><div class="pl-tipp" hidden></div><section class="pl-info" hidden aria-live="polite"></section></main></div>`;
  try {
    await PL.start(); if (PL.motor && PL.motor.start) PL.motor.start();
    const K = PL.karte, buehne = app.querySelector(".pl-buehne"), tipp = app.querySelector(".pl-tipp"), info = app.querySelector(".pl-info"), zeichen = app.querySelector(".pl-zeichen");
    K.bauen(document.getElementById("pl-buehne"));
    if (PL.spiel && PL.spiel.dossiers) { try { K.zuege(PL.spiel.dossiers()); } catch (e) { console.error(e); } }
    zeichen.querySelector("ul").innerHTML = [
      ['<i class="z-licht"></i>', "<b>Goldenes Licht</b> · eine Stunde"], ['<i class="z-zug"></i>', "<b>Kleiner Zug</b> · ein Dossier: ein Ablauf unterwegs"], ['<i class="z-signal"></i>', "<b>Licht zum Turm</b> · ein Signal"],
      [`<i class="z-blitz">${K.bild("blitz", 18)}</i>`, "<b>Blauer Blitz</b> · eine Störung"], ['<i class="z-karte"></i>', "<b>Karte</b> · eine Entscheidung für ein Profil"], [`<i class="z-hand">${K.bild("hand", 15)}</i>`, "<b>Goldene Hand</b> · der Zwilling handelt selbst"],
      ['<i class="z-puls"></i>', "<b>Pulsierender Bahnhof</b> · hier hakt es"], ['<i class="z-bruecke"></i>', "<b>Brücke mit Schranke</b> · eine Bedingung: grün in Ordnung, gelb offen"],
      ['<i class="z-haus"></i>', "<b>Haus mit Licht</b> · ein Baustein oder eine Zeile der App"], ['<i class="z-geist"></i>', "<b>Gestricheltes Haus</b> · geplant, noch nicht gebaut"], ['<i class="z-grau"></i>', "<b>Graues Haus</b> · Lohn: bleibt außen"],
    ].map(([i, t]) => `<li>${i}<span>${t}</span></li>`).join("");
    app.querySelector(".pl-werk").addEventListener("click", (e) => { const b = e.target.closest("[data-z]"); if (!b) return; if (b.dataset.z === "ganz") K.ganz(); else K.zoom(b.dataset.z === "ein" ? 1.45 : 1 / 1.45); });
    // le mot sous le doigt
    K.an("ueber", (id, e, z) => { const name = id ? PL.name(id) : z ? K.hausName(z) : ""; if (!name || !e) { tipp.hidden = true; return; } const r = buehne.getBoundingClientRect(), wo = z && !id ? PL.name(z.ort) : "";
      tipp.innerHTML = `${esc(name)}${wo ? `<small>im Viertel ${esc(wo)}</small>` : ""}`; tipp.hidden = false; const x = Math.min(r.width - tipp.offsetWidth - 8, Math.max(8, e.clientX - r.left + 14)), y = Math.max(8, e.clientY - r.top - tipp.offsetHeight - 12); tipp.style.left = `${x / 16}rem`; tipp.style.top = `${y / 16}rem`; });
    // la fiche courte : ce que c'est, en une phrase, et combien de maisons vivent là
    const zeigeInfo = (id, z) => { const i = id ? PL.info(id) : null, zeile = z ? K.zeileVon(z) : null; if (!i && !zeile) { info.hidden = true; return; }
      const v = id && K.ORT[id] ? K.viertel(id) : null, name = i ? i.name : K.hausName(z), kurz = i ? i.kurz : `Zeile im Katalog · Viertel ${PL.name(z.ort)}`, satz = i ? i.satz : PL.klar(zeile.a || "");
      info.innerHTML = `<button class="zu" aria-label="Schließen">×</button><h2>${esc(name)}</h2>${kurz ? `<div class="kurz">${esc(kurz)}</div>` : ""}${satz ? `<p>${esc(satz)}</p>` : ""}<div class="zahl">${v && v.n ? `<span>${v.n} Häuser in diesem Viertel</span>` : ""}${z && id && !K.ORT[id] ? `<span>Viertel ${esc(PL.name(z.ort))}</span>` : ""}${i && i.programmiert === false ? "<span>geplant, noch nicht gebaut</span>" : ""}${i && i.lohn ? "<span>Lohn bleibt außen</span>" : ""}</div>`; info.hidden = false; };
    K.an("klick", (id) => { K.waehlen(id); zeigeInfo(id, K.haus(id)); if (K.ORT[id]) K.zeigen([id], { kMax: 1.15, nurWennNoetig: true }); });
    K.an("haus", (z) => { if (z.id) { K.waehlen(z.id); zeigeInfo(z.id, z); } else { K.waehlen(z.ort); zeigeInfo(null, z); } });
    K.an("leer", () => { K.waehlen(null); info.hidden = true; });
    info.addEventListener("click", (e) => { if (e.target.closest(".zu")) { K.waehlen(null); info.hidden = true; } });
    window.PL_BEREIT = true;
  } catch (e) { console.error(e); app.textContent = `Fehler: ${e.message}`; }
})();
