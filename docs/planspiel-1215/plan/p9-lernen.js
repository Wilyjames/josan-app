// ============================================================
//  Planspiel · KONZEPT P3 (clé planspiel:konzept_lernen_1221) — concept V2 ch. 15 (apprentissage, Josan-Assistent) dans la ville.
//  Ordre du Chef : le Planspiel est LA fenêtre de tout le concept ; on doit pouvoir le FAIRE. Les données : PL_APP.lernen
//  (accesseur non énumérable, host/lernen1221.js, lecteur pur lesen/lernen1221.js) ; les portes : les lieux EXISTANTS
//  « Gedächtnis » et « Stimme » (PL_SEITE.innen) — on y relit, on y pose la question, rien n'est écrit d'ici.
//   · fiche d'une gare gN : « Warum? » (date, périmètre, source, calcul, données manquantes, action) et les semaines ALIGNÉES ;
//   · fiche d'une Baustelle : « Warum? » sur chaque Einsatzzusage qui n'est pas « bereit », et les leçons de ses conditions ;
//   · « Überblick » : les six niveaux de preuve, les leçons (15.2), les suggestions à réexaminer, les trois intentions.
//  Tout va en bas de la fiche. Clé AUS : PL_APP n'a pas de champ « lernen » → chaque enveloppe rend la fonction d'hier.
// ============================================================
(() => {
  const PL = window.PL;
  if (!PL || !PL.app) return;
  const esc = PL.esc;
  const da = () => { const a = window.PL_APP; return !!a && typeof a === "object" && "lernen" in a; };
  const M = () => { if (!da()) return undefined; let v = null; try { v = window.PL_APP.lernen; } catch (e) { v = null; } return v && typeof v === "object" ? v : null; };
  const NG = "nicht gelesen";
  const dl = (z) => `<dl class="pl-dl">${z.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>`;
  const knopf = (ort, haupt, unter) => `<button type="button" class="pl-z pl-bau-z" data-pl-lern-ort="${esc(ort)}"><span class="pl-bau-n"><b>${esc(haupt)}</b>${unter ? `<small>${esc(unter)}</small>` : ""}</span></button>`;
  const ORTE = { gedaechtnis: "org.gedaechtnis", assistent: "org.stimme" };
  const knoepfe = () => `<div class="pl-liste">${knopf(ORTE.gedaechtnis, "Gedächtnis öffnen", "Bilanz des Abends, Beweisstufen, Lektionen")}${knopf(ORTE.assistent, "Josan-Assistent fragen", "Frage, Übung oder Anwendung: dieselben Rechte wie in der App")}</div>`;

  function stil() {
    const w = window.PL_WURZEL; if (!w || !w.querySelector || w.querySelector("style[data-pl-lern]")) return;
    const s = document.createElement("style"); s.setAttribute("data-pl-lern", "1");
    s.textContent = ".pl-lern details{margin:.25rem 0 .5rem}.pl-lern summary{cursor:pointer;font-weight:700;min-height:2.75rem;display:flex;align-items:center}"
      + ".pl-lern-liste{list-style:none;margin:0;padding:0 0 0 .75rem;border-left:1px solid var(--linie)}.pl-lern-liste li{padding:.25rem 0}.pl-lern-liste small{display:block;color:var(--tx-muted)}";
    w.appendChild(s);
  }

  function antwort(a) {
    if (!a) return `<p class="pl-satz">Antwort: ${NG}.</p>`;
    return `<p class="pl-satz"><b>${esc(a.frage)}</b></p><ul class="pl-lern-liste">${a.saetze.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`
      + dl([["Stand", a.datum], ["Umfang", a.umfang], ["Quelle", a.quelle], ["Rechnung", a.rechnung], ["Es fehlt", a.fehlend.join(" · ")], ["Nächster Schritt", a.aktion ? a.aktion.wort : "keiner"]])
      + (a.aktion ? knopf(a.aktion.ort, a.aktion.wort, a.aktion.ort === ORTE.assistent ? "Die Frage geht an den Josan-Assistent der App" : "Der Ort „Gedächtnis“ der Stadt") : "");
  }
  function wochenListe(g) {
    if (!g || !g.wochen.length) return `<p class="pl-satz">Verlauf: ${NG}.</p>`;
    return `<ul class="pl-lern-liste">${g.wochen.map((w) => `<li>${esc(`Woche ab ${w.datum}: ${g.name} ${w.wertText}${g.paarName ? ` · ${g.paarName} ${w.vorherText}` : ""}`)}</li>`).join("")}</ul>`
      + `<p class="pl-hinweis">„—“ heißt: nicht gemessen. Ein gemessenes 0 bleibt 0. Nur Wochen, die beide Reihen haben, bilden ein Paar.</p>`;
  }
  function gliedBlock(m, n) {
    if (!m) return `<div class="pl-echt pl-lern"><h4 class="pl-h4">Lernen · Warum?</h4><p class="pl-satz">${NG}.</p></div>`;
    const g = m.glieder ? m.glieder[n] : null, z = g && g.zusammenhang;
    return `<div class="pl-echt pl-lern"><h4 class="pl-h4">Warum? · Josan-Assistent</h4>${antwort(m.bahnhof ? m.bahnhof[n] : null)}`
      + (g ? `<h4 class="pl-h4">Gedächtnis · ausgerichtete Wochen</h4>${wochenListe(g)}<p class="pl-satz">${esc(z ? z.text : NG)}</p>`
        + `${z && z.ausgeschlossen && z.ausgeschlossen.length ? `<p class="pl-hinweis">${esc(`Ausgeschlossen: ${z.ausgeschlossen.join(" · ")}`)}</p>` : ""}`
        + `${g.zuPruefen.length ? `<ul class="pl-lern-liste">${g.zuPruefen.map((p) => `<li>${esc(p.text)}</li>`).join("")}</ul>` : ""}` : "")
      + `<p class="pl-hinweis">${esc(m.historie.satz)} Ein Zusammenhang ist kein Beleg für eine Wirkung.</p></div>`;
  }
  function lektion(l) {
    return `<details><summary><span class="pl-bau-n"><b>${esc(l.frage)}</b><small>${esc(`${l.art} · ${l.faelle} Fälle · ${l.auswertbar} auswertbar`)}</small></span></summary>`
      + dl([["Frage", l.frage], ["Art des Vorfalls", l.art], ["Vergleichbar", l.bedingungen], ["Handlung", l.handlung], ["Ausgeschlossen", l.ausgeschlossen], ["Auswertbare Fälle", String(l.auswertbar)],
        ["Nicht abgeschlossen", `${l.nichtAbgeschlossen} (zählen nicht als Erfolg)`], ["Ungünstige Ergebnisse", String(l.unguenstig)], ["Beobachtete Wirkung", l.wirkung], ["Streuung", l.streuung], ["Überprüfung", l.revision], ["Fachlich zuständig", l.wer]])
      + `<p class="pl-hinweis">${esc(l.regel)}</p></details>`;
  }
  function bauBlock(m, name) {
    if (!m) return `<div class="pl-echt pl-lern"><h4 class="pl-h4">Warum? · Josan-Assistent</h4><p class="pl-satz">${NG}.</p></div>`;
    if (m.einsatzzusagen === "aus") return `<div class="pl-echt pl-lern"><h4 class="pl-h4">Warum? · Josan-Assistent</h4><p class="pl-satz">Die Einsatzzusagen sind ausgeschaltet (planspiel:konzept_engagement_1221).</p></div>`;
    const A = window.PL_APP; let E = null; try { E = A && A.engagement; } catch (e) { E = null; }
    const L = (E && E.engagements ? E.engagements : []).filter((e) => e.baustelle === name && e.team && e.team.art !== "bereit");
    const knoten = new Set(L.flatMap((e) => (e.warum || []).filter((k) => k.zustand === "offen").map((k) => k.knoten)));
    const lek = (m.lektionen || []).filter((l) => knoten.has(l.knoten));
    return `<div class="pl-echt pl-lern"><h4 class="pl-h4">Warum? · Josan-Assistent · ${L.length}</h4>`
      + (L.length ? L.map((e) => `<details><summary><span class="pl-bau-n"><b>${esc(`${e.datum} · ${e.plage}`)}</b><small>${esc(e.team.wort)}</small></span></summary>${antwort(m.einsatz[e.id])}</details>`).join("") : `<p class="pl-satz">Jede Einsatzzusage dieser Baustelle ist bereit.</p>`)
      + (lek.length ? `<h4 class="pl-h4">Lektionen</h4>${lek.map(lektion).join("")}` : "") + `</div>`;
  }
  function ueberblickBlock(m) {
    if (!m) return `<div class="pl-echt pl-lern"><h4 class="pl-h4">Lernen und Gedächtnis</h4><p class="pl-satz">${NG}.</p></div>`;
    const B = m.beweis || { stufen: [] }, P = Object.values(m.glieder || {}).flatMap((g) => g.zuPruefen || []);
    return `<div class="pl-echt pl-lern"><h4 class="pl-h4">Lernen und Gedächtnis</h4><p class="pl-satz">${esc(m.historie.satz)}</p>`
      + `<h4 class="pl-h4">Was Josan weiß: sechs Beweisstufen</h4><ol class="pl-lern-liste">${B.stufen.map((s) => `<li><b>${esc(s.wort)}</b><small>${esc(`${s.weiss} Formulierung: ${s.satz}`)}</small></li>`).join("")}</ol>`
      + `<p class="pl-hinweis">${esc(B.regel)}</p><p class="pl-hinweis">${esc(B.beispiel)}</p>`
      + `<h4 class="pl-h4">Lektionen · ${(m.lektionen || []).length}</h4>${(m.lektionen || []).length ? m.lektionen.map(lektion).join("") : `<p class="pl-satz">${m.einsatzzusagen === "aus" ? "Die Einsatzzusagen sind ausgeschaltet (planspiel:konzept_engagement_1221)." : "Keine offene Bedingung in dieser Woche."}</p>`}`
      + `<h4 class="pl-h4">Vorschläge neu prüfen · ${P.length}</h4>${P.length ? `<ul class="pl-lern-liste">${P.map((p) => `<li>${esc(p.text)}</li>`).join("")}</ul>` : `<p class="pl-satz">${m.historie.gelesen ? "Alte und ausgerichtete Methode widersprechen sich nirgends." : `Verlauf: ${NG}.`}</p>`}`
      + `<h4 class="pl-h4">Frage, Übung, Anwendung</h4>${dl((m.absichten || []).map((a) => [a.wort, a.satz]))}${knoepfe()}</div>`;
  }

  const blatt0 = PL.app.blatt;
  PL.app.blatt = (id, reiter) => {
    const b = blatt0(id, reiter); if (!da() || !b || typeof id !== "string" || (reiter && reiter !== "was")) return b;
    stil();
    if (/^g\d$/.test(id)) return { ...b, inhalt: `${b.inhalt || ""}${gliedBlock(M(), +id.slice(1))}`, keine: false };
    if (/^bau\./.test(id) && b.name) return { ...b, inhalt: `${b.inhalt || ""}${bauBlock(M(), b.name)}` };
    return b;
  };
  const frage0 = PL.app.frage;
  PL.app.frage = (f) => {
    const r = frage0(f); if (f !== "ueberblick" || !da() || !Array.isArray(r)) return r;
    stil();
    return [r[0], r[1], `${r[2] || ""}${ueberblickBlock(M())}`];
  };
  const wurzel = window.PL_WURZEL;
  if (wurzel && wurzel.addEventListener) wurzel.addEventListener("click", (e) => {
    if (!da()) return;
    const t = e.target && e.target.closest ? e.target.closest("[data-pl-lern-ort]") : null; if (!t) return;
    const ort = t.getAttribute("data-pl-lern-ort");
    const S = window.PL_SEITE; if ((ort !== ORTE.gedaechtnis && ort !== ORTE.assistent) || !S) return;
    if (!(S.innen && S.innen(ort)) && S.oeffne) S.oeffne(ort);   // l'intérieur du lieu ; s'il n'est pas ouvrable (moteur d'intérieur AUS) : la fiche du lieu
  });
})();
