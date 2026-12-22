// ============================================================
//  Planspiel · DIE KARTE ANTWORTET (clé planspiel:karte_fuenf_fragen_1222) — konzept §2, §3, §7.
//   · toucher un lieu ENTRE dans son bâtiment, comme avant ; sa fiche est à droite, dans le bâtiment (sans intérieur : sur la carte) ; en tête, les cinq
//     questions, puis Ursache · Zuständig · Frist · Stunden im Spiel ;
//   · le lieu, ses maillons, ses profils et ses conditions s'allument ensemble, les conditions une par une ;
//   · toucher une Schicht de la liste allume ses maillons, ses profils et ses conditions ; « Warum? » trace la chaîne des causes ;
//   · les 6 gestes : Zwilling · Wirkung · nach Stunden · Warum? · Und wenn? · Faden ; le geste ouvre le vrai écran réglé sur l'objet.
//  Le calcul est dans src/modules/planspiel1215/lesen/karteFragen1222.js (pur), la porte dans host/karteFragen1222.js.
//  Clé AUS : PL.fragen.an() rend false → chaque enveloppe rend la fonction d'hier, aucun style, aucun geste.
// ============================================================
(() => {
  const PL = window.PL, K = PL && PL.karte, esc = PL && PL.esc;
  if (!PL || !PL.app || !K) return;
  const T = () => window.PL_KARTE_FRAGEN || null;
  const an = () => { try { const t = T(); return !!(window.PL_APP && t && t.an()); } catch (e) { return false; } };
  const NG = "nicht gelesen";
  let OFFEN = null, SCHICHT = null, WARUM = false, FADEN = false, LAUF = 0, TIMER = null, INNEN = null, ZU = false;   // INNEN : la fiche posée dans le bâtiment ouvert { id, el }
  const drin = () => (INNEN && INNEN.el && INNEN.el.isConnected ? INNEN : (INNEN = null));

  // ---------- le lieu, dans les mots du lecteur ----------
  function ortVon(id) {
    const o = PL.ORT.get(id), i = PL.info(id); if (!i) return null;
    if (/^bau\./.test(id)) return { id, art: "baustelle", name: i.name };
    if (!o) return null;
    if (o.typ === "bahnhof") return { id, art: "bahnhof", nr: o.n, name: i.name, halter: PL.PROFILE.filter((p) => p !== "lohn" && PL.profil(p).bahnhoefe.includes(o.n)).map((p) => `prof.${p}`) };
    if (o.typ === "bedingung") { const b = PL.A.bedingungen().find((x) => x.key === o.key); return b ? { id, art: "bedingung", key: b.key, name: b.label, profil: b.profil, profilName: PL.pname(b.profil), offen: PL.bedOffen(b) } : null; }
    if (o.typ === "baustelle") return null;   // l'étiquette du quartier : la liste des Baustellen reste sa fiche
    const p = o.typ === "profil" ? PL.profil(o.p) : null;
    return { id, art: "gebaeude", name: i.name, lohn: !!i.lohn, bahnhoefe: p ? p.bahnhoefe : id === "zw.tuerme" ? [1, 2, 3, 4, 5, 7] : [], bedingungen: (p ? p.bedingungen : id === "bed.gleis" ? PL.A.bedingungen() : []).map((b) => ({ key: b.key, label: b.label, offen: PL.bedOffen(b) })) };
  }
  function quellen() {
    let e = null; try { e = T().engagement(window.PL_APP); } catch (er) { e = null; }
    const L = PL.appLeben ? PL.appLeben() : null;
    return { engagement: e, dossiers: L && L.gelesen ? L.zuege : null, autopilot: L ? L.autopilot : null };
  }
  const josanVon = (ort, r, e) => { try { const J = T().josan; return J && J.an() ? J.fragen(ort, r.schichten, e) : []; } catch (er) { return []; } };   // T9 (planspiel:karte_josan_frage_1222) ; AUS : rien
  function antwort(id) {
    const ort = ortVon(id); if (!ort) return null;
    const q = quellen(), P = PL.planStadt ? PL.planStadt() : null, f1222 = P && P.fiche && P.fiche[id]; if (f1222 && f1222.lage) q.lage = f1222.lage;   // PLAN 1222 : la gare répond avec l'état commun, comme son étiquette
    if (P && K.schild) q.schild = K.schild(id);
    const r = T().fragen(ort, q); if (!r) return null;
    const e = SCHICHT && q.engagement ? (q.engagement.engagements || []).find((x) => x.id === SCHICHT) : null;
    return { ort, q, r, s: e ? T().schicht(e) : null, engagement: q.engagement, josan: josanVon(ort, r, e) };
  }

  // ---------- la carte : tout s'allume ensemble, les conditions une par une ----------
  const zielOrt = (id) => (K.wo(id) ? id : /^bau\./.test(id) && K.wo("bs.B") ? "bs.B" : null);
  function beleuchten(id) {
    clearTimeout(TIMER); const lauf = (LAUF += 1), a = an() && id ? antwort(id) : null; if (!a) return;
    if (PL.spiel && PL.spiel.aktiv && PL.spiel.aktiv()) return;
    const x = a.s || a.r, Z = {}, licht = [...new Set([id, ...x.licht].map(zielOrt).filter(Boolean))], bed = x.bedingungen.filter((b) => zielOrt(b.ort));
    if (WARUM) { x.kette.forEach((k, n) => { if (zielOrt(k)) Z[k] = [n === 0 ? "hier beginnt es" : n === x.kette.length - 1 ? "hier wirkt es" : "gibt es weiter", n === 0 ? "gold" : "rot"]; }); }
    const nurKette = WARUM && x.kette.length ? [...new Set([zielOrt(id), ...x.kette.map(zielOrt)].filter(Boolean))] : null;
    K.waehlen(id); K.fokus(nurKette || licht);
    if (WARUM) K.bezuege(x.pfeile); else if (a.s || a.ort.art === "baustelle") K.bezuege(bed.filter((b) => b.ort !== "g4").map((b) => ({ von: b.ort, nach: "g4", art: b.zustand === "offen" ? "fehlt" : "liefert", text: b.name })));
    if (PL.ORT.has(id) || a.s || WARUM) K.zeigen(nurKette || licht, { nurWennNoetig: true, kMax: 1.15, rand: 120 });
    K.zustand(Z); if (WARUM) return;
    const eins = (n) => { if (lauf !== LAUF || n >= bed.length) return; const b = bed[n]; if (!Z[b.ort] || b.zustand === "offen") Z[b.ort] = [b.zustand, b.ton]; K.zustand(Z); if (PL.ruhig()) eins(n + 1); else TIMER = setTimeout(() => eins(n + 1), 420); };
    eins(0);
  }
  const spaeter = (id) => requestAnimationFrame(() => requestAnimationFrame(() => { if (PL.blatt.id() === id) beleuchten(id); }));   // après la carte de la fiche (p6-seite, elle-même remise d'une image)

  // ---------- la fiche ----------
  const dl = (z) => `<dl class="pl-dl">${z.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>`;
  const kn = (t, art, wert, gedrueckt) => `<button type="button" class="pl-kn klein" data-kf="${art}"${wert != null ? ` data-kf-w="${esc(wert)}"` : ""}${gedrueckt == null ? "" : ` aria-pressed="${gedrueckt}"`}>${esc(t)}</button>`;
  const ZEICHEN = { "geprüft": ["ok", "✓"], offen: ["rot", "!"], unbekannt: ["ruhig", "?"] };
  const innenDa = (id) => { try { const I = window.PL_APP.innen, w = I && I.was(id); return !!(w && w.art === "innen"); } catch (e) { return false; } };
  const name = (id) => { const i = PL.info(id); return i ? i.name : ""; };
  function block(id, innen) {
    const a = antwort(id); if (!a) return "";
    const { q, r, s } = a, x = s || r, A = T().ablaeufe(x.profile || [], q.dossiers), S = r.schichten.slice(0, 8), H = [];
    H.push(`<ol class="kf-fragen">${x.fragen.map((f) => `<li><b>${esc(f.frage)}</b><span>${esc(f.antwort)}</span></li>`).join("")}</ol>`);
    H.push(dl([["Ursache", x.ursache], ["Zuständig", x.zustaendig], ["Frist", x.frist], ["Stunden im Spiel", x.stunden]]));
    if (r.hinweis) H.push(`<p class="pl-hinweis">${esc(r.hinweis)}</p>`);
    H.push(`<div class="kf-gesten" role="group" aria-label="Gesten">${x.weg ? `<button type="button" class="pl-kn haupt" data-kf="weg">${esc(x.weg.text)}</button>` : ""}${innen ? kn("Auf der Karte zeigen", "karte") : innenDa(id) ? kn("Innen ansehen", "innen") : ""}${kn("Warum?", "warum", null, WARUM)}${kn("Und wenn?", "wenn")}${kn("Faden", "faden", null, FADEN)}</div>`);
    if (a.josan.length) H.push(`<h4 class="pl-h4">Frage an Josan</h4><div class="kf-gesten" role="group" aria-label="Frage an Josan">${a.josan.map((t) => kn(t, "josan", t)).join("")}</div><p class="pl-hinweis">Josan öffnet sich mit dieser Frage. Du kannst sie noch ändern, dann fragen.</p>`);
    if (WARUM) H.push(`<h4 class="pl-h4">Warum?</h4>${x.kette.length ? `<ol class="kf-kette">${x.kette.map((k, n) => `<li>${esc(name(k))}${n === 0 ? ` · ${esc(x.ursache)}` : ""}</li>`).join("")}</ol><p class="pl-hinweis">${innen ? "„Auf der Karte zeigen“ zeichnet die Kette in die Stadt." : "Die Kette ist auf der Karte gezeichnet."}</p>` : `<p class="pl-hinweis">${x.ursache === NG ? "Die Ursache ist nicht gelesen." : "Hier fehlt nichts: keine Ursache zu zeigen."}</p>`}`);
    H.push(`<h4 class="pl-h4">Wirkung</h4><p class="pl-satz klein">${esc(x.wirkung)}</p>`);
    if (x.bedingungen.length) H.push(`<h4 class="pl-h4">Bedingungen</h4><div class="pl-liste">${x.bedingungen.map((b) => { const [k, z] = ZEICHEN[b.zustand] || ["ruhig", "?"]; return `<div class="pl-z"><span class="pl-bau-n"><b>${esc(b.name)}</b><small>${esc(b.text)}${b.wer ? ` · zuständig: ${esc(b.wer)}` : ""}</small></span><em class="pl-bau-st kf-${k}"><i aria-hidden="true">${z}</i>${esc(b.zustand)}</em></div>`; }).join("")}</div>`);
    if (S.length) H.push(`<h4 class="pl-h4">Schichten nach Stunden im Spiel · ${r.schichten.length}</h4><div class="pl-liste">${S.map((e) => `<button type="button" class="pl-z" data-kf="schicht" data-kf-w="${esc(e.id)}" aria-pressed="${SCHICHT === e.id}"><span class="pl-bau-n"><b>${esc(e.baustelle)}</b><small>${esc(`${e.datum} · ${e.plage}`)}</small></span><em>${esc(e.spiel.direkt > 0 ? `${PL.zahl(e.spiel.direkt)} Std.` : e.team.wort)}</em></button>`).join("")}</div>${r.schichten.length > S.length ? `<p class="pl-hinweis">und ${r.schichten.length - S.length} weitere mit weniger Stunden.</p>` : ""}${s ? kn("Auswahl aufheben", "schicht", "") : ""}`);
    const lauf = A == null ? `<p class="pl-satz klein">Laufende Abläufe: ${NG}.</p>` : A.length ? `<div class="pl-liste">${A.slice(0, 8).map((d) => `<div class="pl-z"><span class="pl-bau-n"><b>${esc(d.name)}</b><small>${esc(`Schritt ${d.nr} · ${name(d.id)}`)}</small></span><em>${esc(d.text)}</em></div>`).join("")}</div>` : `<p class="pl-satz klein">Bei diesen Profilen läuft gerade kein Ablauf.</p>`;
    H.push(`<h4 class="pl-h4">Der Zwilling hier</h4><p class="pl-satz klein">Autopilot: ${q.autopilot == null ? NG : q.autopilot ? "an" : "aus"}</p>${lauf}`);
    if (FADEN) { const G = (a.engagement && a.engagement.glieder) || [], W = x.kette.length ? x.kette : x.licht;
      H.push(`<h4 class="pl-h4">Faden</h4>${G.length ? `<div class="pl-liste">${G.filter((g) => a.ort.art === "baustelle" || W.includes(`g${g.nr}`) || id === `g${g.nr}`).map((g) => `<div class="pl-z"><span>${esc(`${g.nr} · ${g.name}`)}</span><em>${esc(g.wert == null ? "unbekannt" : `${PL.zahl(g.wert)} Std.`)}</em></div>`).join("")}</div><p class="pl-hinweis">Die ganze Kette, wie der Leitstand sie misst${a.engagement.kettenKw ? ` (${esc(a.engagement.kettenKw)}, abgeschlossene Tage)` : ""}.</p>` : `<p class="pl-hinweis">Der Faden ist ${NG}.</p>`}${/^bau\./.test(id) ? `<button type="button" class="pl-kn klein" data-reiter="passiert">Frühere Wochen ansehen</button>` : ""}`); }
    return `<section class="pl-echt kf" data-kf-ort="${esc(id)}">${innen ? `<button type="button" class="pl-kn kf-klappe" data-kf="klappe" aria-expanded="${!ZU}">${esc(`${s ? s.titel : "Fünf Fragen"}${/\d/.test(x.stunden) ? ` · ${x.stunden} im Spiel` : ""}`)}</button>` : `<h4 class="pl-h4">${esc(s ? s.titel : "Fünf Fragen")}</h4>`}${innen && ZU ? "" : H.join("")}</section>`;
  }
  function stil() {
    const w = window.PL_WURZEL; if (!w || !w.querySelector || w.querySelector("style[data-pl-kf]")) return;
    const s = document.createElement("style"); s.setAttribute("data-pl-kf", "1");
    s.textContent = ".kf{margin-bottom:1rem}.kf-fragen,.kf-kette{margin:0 0 .75rem;padding:0;list-style:none;display:grid;gap:.5rem}.kf-fragen li{display:grid;gap:.125rem;padding-bottom:.5rem;border-bottom:1px solid var(--linie)}.kf-fragen b{font-size:.8125rem;color:var(--tx-muted);font-weight:600}.kf-fragen span{overflow-wrap:anywhere}"
      + ".kf-kette{counter-reset:kf}.kf-kette li{counter-increment:kf;overflow-wrap:anywhere}.kf-kette li::before{content:counter(kf) \" · \";color:var(--tx-muted)}"
      + ".kf-gesten{display:flex;flex-wrap:wrap;gap:.5rem;margin:.75rem 0}.kf-gesten .pl-kn{min-height:2.75rem}.kf-gesten .haupt{flex:1 1 100%}.kf [aria-pressed=\"true\"]{outline:1px solid var(--akzent)}"
      + ".kf-ok{color:var(--st-ok)}.kf-rot{color:var(--st-gefahr)}.kf-ruhig{color:var(--tx-muted)}.kf-klappe{width:100%;min-height:2.75rem;margin-bottom:.5rem;overflow-wrap:anywhere}.pli-seite .kf{margin:0}";
    w.appendChild(s);
  }

  // ---------- les branchements (clé AUS : la fonction d'hier) ----------
  const blatt0 = PL.app.blatt;
  PL.app.blatt = (id, reiter) => {
    const b = blatt0(id, reiter); if (!an() || !b || typeof id !== "string" || (reiter && reiter !== "was")) return b;
    if (OFFEN !== id) { OFFEN = id; SCHICHT = null; WARUM = false; FADEN = false; }
    let h = ""; try { h = block(id); } catch (e) { console.error(e); h = ""; } if (!h) return b;
    stil(); return { ...b, inhalt: `${h}${b.inhalt || ""}`, keine: false };
  };
  PL.auf("blatt", (id) => { clearTimeout(TIMER); LAUF += 1; if (!an()) return; if (!id && drin()) return; if (!id) { OFFEN = null; SCHICHT = null; WARUM = false; FADEN = false; return; } spaeter(id); });
  /** La fiche dans le bâtiment : même contenu, posée par l'hôte à droite (host/innenSchicht.jsx). Le focus reste sur le geste. */
  function innenMalen() {
    const I = drin(); if (!I) return; let h = ""; try { h = block(I.id, true); } catch (e) { console.error(e); h = ""; }
    const f = I.el.contains(document.activeElement) ? document.activeElement : null, k = f && f.getAttribute("data-kf"), kw = f && f.getAttribute("data-kf-w");
    stil(); I.el.innerHTML = h; if (PL.sauber) PL.sauber(I.el);
    if (k) { const z = [...I.el.querySelectorAll("[data-kf]")].find((n) => n.getAttribute("data-kf") === k && n.getAttribute("data-kf-w") === kw); if (z) z.focus({ preventScroll: true }); }
  }
  const innen = (el, id) => { if (!an() || !el) return; if (!INNEN || INNEN.el !== el) ZU = window.innerWidth <= 960; if (OFFEN !== id) { OFFEN = id; SCHICHT = null; WARUM = false; FADEN = false; } INNEN = { id, el }; innenMalen(); };
  const neu = () => { if (drin()) { innenMalen(); return; } const id = PL.blatt.id(); if (!id) return; PL.blatt.malen(); beleuchten(id); };
  const wurzel = window.PL_WURZEL;
  if (wurzel && wurzel.addEventListener) wurzel.addEventListener("click", (e) => {
    if (!an() || !e.target || !e.target.closest) return;
    const t = e.target.closest("[data-kf]"); if (!t) return; e.stopPropagation();
    const I = drin(), id = I ? I.id : PL.blatt.id(), art = t.getAttribute("data-kf"), w = t.getAttribute("data-kf-w"); if (!id) return;
    if (art === "warum") { WARUM = !WARUM; neu(); return; }
    if (art === "klappe") { ZU = !ZU; neu(); return; }
    if (art === "karte") { const m = [id, SCHICHT, WARUM, FADEN]; window.PL_SEITE.innenZu(); INNEN = null; [OFFEN, SCHICHT, WARUM, FADEN] = m; window.PL_SEITE.oeffne(id, "was"); return; }
    if (art === "faden") { FADEN = !FADEN; neu(); return; }
    if (art === "schicht") { SCHICHT = w && w !== SCHICHT ? w : null; neu(); const k = SCHICHT ? (I ? I.el : wurzel.querySelector(".pl-blatt-i")) : null; if (k) k.scrollTop = 0; return; }
    if (art === "innen") { if (window.PL_SEITE) window.PL_SEITE.innen(id); return; }
    if (art === "wenn") { if (I) window.PL_SEITE.innenZu(); else PL.blatt.schliessen(); PL.ruf("frage", "wenn"); return; }
    if (art === "weg" || art === "josan") { const a = antwort(id), x = a && (a.s || a.r), merk = { s: SCHICHT, w: WARUM, f: FADEN }; if (!x || (art === "weg" && !x.weg)) return;
      const geh = (o) => (art === "josan" ? T().josan.oeffnen(w, o) : T().weg(x.weg, o));
      geh({ danach: () => { if (I) { if (!drin() || drin().id !== id) window.PL_SEITE.innen(id); OFFEN = id; } else if (PL.blatt.id() !== id && window.PL_SEITE) window.PL_SEITE.oeffne(id, "was"); SCHICHT = merk.s; WARUM = merk.w; FADEN = merk.f; neu(); } }); }
  }, true);
  /** L'hôte (innenMotor.jsx) : `hat` = ce lieu a une fiche ici ; `innen` = la poser à droite, dans le bâtiment ouvert. */
  PL.fragen = { an, innen, hat: (id) => an() && !!ortVon(id), stand: () => ({ ort: OFFEN, schicht: SCHICHT, warum: WARUM, faden: FADEN }) };
})();
