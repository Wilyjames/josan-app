// ============================================================
//  Planspiel · KONZEPT-ENTSCHEIDUNG P1 (clé planspiel:konzept_engagement_1221) — concept V2 ch. 1.1, 5 et 6 dans la ville.
//  Ordre du Chef (21.12.) : le Planspiel est LA fenêtre de tout le concept. Les données : PL_APP.engagement (accesseur non
//  énumérable posé par l'hôte, host/engagement1221.js, lecteur pur lesen/engagement1221.js).
//   · les 7 gares : MESURÉES dès qu'une donnée existe (Leitstand, ou les Schichten de la semaine) ; l'étiquette dit la nature
//     (gemessen · gezählt · noch nicht fällig · unbekannt) et l'échéance (« fällig ab », « überfällig ») ;
//   · la fiche d'une gare : « Wahrheit der Zahlen » — Zähler ÷ Nenner (le maillon d'avant), nature, échéance, qui est zuständig ;
//   · la fiche d'une Baustelle : ses Einsatzzusagen (Tag, Uhrzeit, Funktionen, das ganze Team zählt) et « Warum? » ;
//   · « Überblick » : les engagements de la semaine (bereit · wackelt · verhindert), les 7 maillons, la base mesurable (6.6) ;
//   · partout : le Arbeitsstand (Real · Probe auf Kopie · Entscheidung zum Umsetzen), Real en surbrillance.
//  Clé AUS : PL_APP n'a pas de champ « engagement » → chaque enveloppe rend la fonction d'hier, aucun style n'est posé.
// ============================================================
(() => {
  const PL = window.PL;
  if (!PL || !PL.app) return;
  const esc = PL.esc;
  const da = () => { const a = window.PL_APP; return !!a && typeof a === "object" && "engagement" in a; };
  // PLAN 1222 : un maillon lu mais sans aucune heure jugée n'est pas « gezählt » : ses heures attendent encore (clé AUS : la même lecture qu'hier)
  const nurErfasst = (e) => { const S = PL.appStunde ? PL.appStunde() : null; if (!S || !e || !Array.isArray(e.glieder)) return e; return { ...e, glieder: e.glieder.map((g) => { const h = (S.glieder[g.nr - 1] || {}).nichtErfasstStunden; return h > 0 ? { ...g, wert: null, zaehler: null, anteil: null, ueberfaellig: 0, art: "nichterfasst", farbe: "gelb", satz: `${g.name}: noch nicht erfasst · ${std(h)} warten.` } : g; }) }; };
  const E = () => { if (!da()) return undefined; let v = null; try { v = window.PL_APP.engagement; } catch (e) { v = null; } return v && typeof v === "object" ? nurErfasst(v) : null; };
  const NG = "nicht gelesen";
  const std = (x) => `${PL.zahl(x)} Std.`;
  const ART = { gemessen: "gemessen", gezaehlt: "aus den Schichten gezählt", wartet: "noch nicht fällig", unbekannt: "unbekannt", ohne: "ohne Gegenstand", nichterfasst: "noch nicht erfasst" };
  const leerWort = (g) => (g.art === "ohne" || g.art === "nichterfasst" ? ART[g.art] : "unbekannt");
  const FARBE = { gruen: "ok", gelb: "offen", rot: "rot", grau: "ruhig" };
  const FARBE_WORT = { gruen: "gehalten", gelb: "wartet", rot: "überfällig", grau: "zu prüfen" };
  const ZUSTAND = { "geprüft": ["ok", "✓"], offen: ["rot", "!"], unbekannt: ["ruhig", "?"] };
  const TEAM = { bereit: "ok", wackelt: "offen", verhindert: "rot" };
  const dl = (z) => `<dl class="pl-dl">${z.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>`;
  const marke = (art, zeichen, wort) => `<em class="pl-bau-st pl-eng-st ${esc(art)}"><i aria-hidden="true">${esc(zeichen)}</i>${esc(wort)}</em>`;

  // ---------- le style (posé seulement clé AN) ----------
  function stil() {
    const w = window.PL_WURZEL; if (!w || !w.querySelector || w.querySelector("style[data-pl-eng]")) return;
    const s = document.createElement("style"); s.setAttribute("data-pl-eng", "1");
    s.textContent = ".pl-eng-st.rot{background:var(--st-gefahr-fl);color:var(--st-gefahr)}"
      + ".pl-eng-stand{display:flex;flex-wrap:wrap;gap:.375rem;margin:.5rem 0}.pl-eng-stand span{padding:.1875rem .5rem;border:1px solid var(--linie);border-radius:999rem;font-size:.75rem;color:var(--tx-muted)}"
      + ".pl-eng-stand span.an{border-color:var(--akzent);color:var(--tinte);font-weight:700}"
      + ".pl-eng details{margin:.25rem 0 .5rem}.pl-eng summary{cursor:pointer;font-weight:700;min-height:2.75rem;display:flex;align-items:center}"
      + ".pl-eng-warum{list-style:none;margin:0;padding:0 0 0 .75rem;border-left:1px solid var(--linie)}.pl-eng-warum li{display:flex;gap:.5rem;align-items:flex-start;justify-content:space-between;padding:.25rem 0}"
      + ".pl-eng-warum small{display:block;color:var(--tx-muted)}";
    w.appendChild(s);
  }

  // ---------- les morceaux ----------
  function standLeiste(e) {
    const a = e && e.arbeitsstand; if (!a) return "";
    return `<div class="pl-eng-stand" role="group" aria-label="Arbeitsstand">${a.alle.map((x) => `<span class="${x.aktiv ? "an" : ""}"${x.aktiv ? ' aria-current="true"' : ""}>${esc(x.wort)}</span>`).join("")}</div><p class="pl-hinweis">${esc(a.satz)}</p>`;
  }
  function gliedZeile(g) {
    const wert = g.wert == null ? leerWort(g) : std(g.wert);
    return `<div class="pl-z"><span class="pl-bau-n"><b>${esc(`${g.nr} · ${g.name}`)}</b><small>${esc(g.satz)}</small></span>${marke(FARBE[g.farbe] || "ruhig", g.farbe === "rot" ? "!" : g.farbe === "gruen" ? "✓" : g.farbe === "gelb" ? "…" : "?", wert)}</div>`;
  }
  function gliedBlock(e, n) {
    if (!e) return `<div class="pl-echt pl-eng"><h4 class="pl-h4">Wahrheit der Zahlen</h4><p class="pl-satz">Wochenplan: ${NG}.</p></div>`;
    const g = (e.glieder || []).find((x) => x.nr === n); if (!g) return "";
    const z = [["Frage", g.frage], ["Wert", g.wert == null ? leerWort(g) : std(g.wert)],
      ["Zähler ÷ Nenner", g.wert != null && g.nenner != null && n > 1 ? `${std(g.zaehler)} ÷ ${std(g.nenner)}${g.anteil != null ? ` = ${PL.zahl(g.anteil)} %` : ""}` : n === 1 ? "Basis der Kette" : "unbekannt"],
      ["Art", ART[g.art] || g.art], ["Frist", g.ueberfaellig ? `${std(g.ueberfaellig)} überfällig` : g.frist ? `fällig ab ${g.frist}` : "keine offene Frist"],
      ["Farbe", FARBE_WORT[g.farbe] || g.farbe], ["Quelle", g.quelle || NG], ["Zuständig", g.wer]];
    // PLAN 1222 : l'état commun — jours comptés, Ziel en heures et son origine, temps mort ; clé AUS : rien de plus
    const S = PL.appStunde ? PL.appStunde() : null, x = S && S.glieder[n - 1];
    if (x) {
      const m = x.messung, t = x.totzeit, dauer = (h) => (h >= 48 ? `${PL.zahl(Math.round(h / 2.4) / 10)} Tage` : std(h));
      if (S.fenster.text) z.splice(2, 0, ["Gezählt", S.fenster.text]);
      z.push(["Ziel", x.nochNichtFaellig ? "noch nicht fällig" : m.soll != null ? `${std(m.soll)}${m.sollHerkunft ? ` · ${m.sollHerkunft.text}` : ""}` : x.sollWoche != null ? `${std(x.sollWoche)} für die ganze Woche · Aus dem Vertrag` : n === 1 ? "Anfang der Kette" : NG]);
      if (m.abstandStunden != null && !x.nochNichtFaellig) z.push(["Abstand", m.abstandStunden > 0 ? `${std(m.abstandStunden)} unter dem Ziel` : "im Ziel"]);
      if (n > 1) z.push(["Zeit bis zur Messung", t ? [t.text, t.medianStunden != null ? `im Mittel ${dauer(t.medianStunden)}` : "noch kein Fall gemessen", t.wartend ? `${t.wartend} ${t.wartend === 1 ? "wartet" : "warten"} noch${t.aeltesteStunden != null ? `, am längsten ${dauer(t.aeltesteStunden)}` : ""}` : ""].filter(Boolean).join(" · ") : x.totzeitFehlt || NG]);
    }
    return `<div class="pl-echt pl-eng"><h4 class="pl-h4">Wahrheit der Zahlen${e.kw ? ` · ${esc(e.kw)}` : ""}</h4>${dl(z)}<p class="pl-hinweis">${esc(g.satz)}</p>${standLeiste(e)}</div>`;
  }
  function warumListe(eng) {
    return `<ul class="pl-eng-warum">${eng.warum.map((k) => { const [art, z] = ZUSTAND[k.zustand] || ["ruhig", "?"]; return `<li><span><b>${esc(k.knoten)}</b><small>${esc(k.text)}${k.wer ? ` · zuständig: ${esc(k.wer)}` : ""}</small></span>${marke(art, z, k.zustand)}</li>`; }).join("")}</ul>`;
  }
  function engZeile(eng, mitBau) {
    const titel = `${mitBau ? `${eng.baustelle} · ` : ""}${eng.datum} · ${eng.plage}`;
    const funk = eng.posten.map((p) => `${p.funktion}${p.besetzt ? (p.bestaetigt ? " ✓" : " (nicht bestätigt)") : " (frei)"}`).join(", ");
    return `<details><summary><span class="pl-bau-n"><b>${esc(titel)}</b><small>${esc(eng.satz)}</small></span>${marke(TEAM[eng.team.art] || "ruhig", eng.team.zeichen, eng.team.wort)}</summary>`
      + `${dl([["Funktionen", funk], ["Stunden des Teams", std(eng.teamStd)], ["Bedroht", eng.bedrohtSatz]])}<h4 class="pl-h4">Warum?</h4>${warumListe(eng)}</details>`;
  }
  function bauBlock(e, name) {
    if (!e) return `<div class="pl-echt pl-eng"><h4 class="pl-h4">Einsatzzusagen</h4><p class="pl-satz">Wochenplan: ${NG}.</p></div>`;
    const L = (e.engagements || []).filter((x) => x.baustelle === name);
    return `<div class="pl-echt pl-eng"><h4 class="pl-h4">Einsatzzusagen${e.kw ? ` · ${esc(e.kw)}` : ""} · ${L.length}</h4>`
      + `<p class="pl-hinweis">Eine Einsatzzusage ist ein Dienst an einem Tag und zu einer Uhrzeit. Es zählt das ganze Team: fehlt eine Funktion, kann der Dienst nicht geleistet werden.</p>`
      + `${L.length ? L.map((x) => engZeile(x, false)).join("") : `<p class="pl-satz">In der Woche der Kette hat diese Baustelle keine Schicht.</p>`}${standLeiste(e)}</div>`;
  }
  function ueberblickBlock(e) {
    if (!e) return `<div class="pl-echt pl-eng"><h4 class="pl-h4">Einsatzzusagen und Kette</h4><p class="pl-satz">Wochenplan: ${NG}.</p></div>`;
    const z = e.zaehlung || {}, n = (e.engagements || []).length;
    const schwach = (e.engagements || []).filter((x) => x.team.art !== "bereit").slice(0, 12);
    return `<div class="pl-echt pl-eng"><h4 class="pl-h4">Einsatzzusagen${e.kw ? ` · ${esc(e.kw)}` : ""} · ${n}</h4>${standLeiste(e)}`
      + `<p class="pl-satz">${esc(`${z.bereit || 0} bereit · ${z.wackelt || 0} wackeln · ${z.verhindert || 0} verhindert. Es zählt das ganze Team, nie ein Anteil besetzter Plätze.`)}</p>`
      + `${schwach.length ? schwach.map((x) => engZeile(x, true)).join("") : ""}`
      + `<h4 class="pl-h4">Die 7 Bahnhöfe · Wahrheit der Zahlen</h4><div class="pl-liste">${(e.glieder || []).map(gliedZeile).join("")}</div>`
      + `${e.messbar ? `<p class="pl-hinweis">${esc(e.messbar.satz)}</p>` : ""}</div>`;
  }

  // ---------- les enveloppes (clé AUS : la fonction d'hier) ----------
  const kette0 = PL.appKette;
  if (kette0) PL.appKette = () => {
    const k = kette0(); const e = E(); if (!k || !e || (PL.planStadt && PL.planStadt())) return k;
    return { ...k, glieder: k.glieder.map((g) => {
      const m = (e.glieder || []).find((x) => x.nr === g.nr); if (!m || m.wert == null || g.gemessen) return g;
      const warte = m.farbe === "rot" ? m.ueberfaellig : m.farbe === "gelb" ? m.offen || 0.1 : 0;
      return { ...g, gemessen: true, ist: m.wert, verlust: warte > 0 ? warte : 0 };
    }) };
  };
  const chip0 = PL.app.chip;
  PL.app.chip = (id, o, I) => {
    chip0(id, o, I);
    const m = /^g(\d)$/.exec(id), e = E(); if (!m || !e || !I || !I.name) return;
    { const Q = PL.planStadt ? PL.planStadt() : null; if (Q && Q.chips[id]) return; }   // PLAN 1222 : l'étiquette vient de l'état commun (bild/stadt.js), une seule vérité
    const g = (e.glieder || []).find((x) => x.nr === +m[1]); if (!g) return;
    I.zeilen = [[g.wert == null ? leerWort(g) : `Ist ${std(g.wert)}`, ""], [ART[g.art] || g.art, ""],
      ...(g.ueberfaellig ? [[`${std(g.ueberfaellig)} überfällig`, ""]] : g.frist ? [[`fällig ab ${g.frist}`, ""]] : [])];
  };
  const blatt0 = PL.app.blatt;
  PL.app.blatt = (id, reiter) => {
    const b = blatt0(id, reiter); if (!da() || !b || typeof id !== "string" || (reiter && reiter !== "was")) return b;
    stil();
    const e = E();
    if (/^g\d$/.test(id)) return { ...b, inhalt: `${b.inhalt || ""}${gliedBlock(e, +id.slice(1))}`, keine: false };
    if (/^bau\./.test(id) && b.name) return { ...b, inhalt: `${b.inhalt || ""}${bauBlock(e, b.name)}` };
    return b;
  };
  const frage0 = PL.app.frage;
  PL.app.frage = (f) => {
    const r = frage0(f); if (f !== "ueberblick" || !da() || !Array.isArray(r)) return r;
    stil();
    return [r[0], r[1], `${r[2] || ""}${ueberblickBlock(E())}`];
  };
})();
