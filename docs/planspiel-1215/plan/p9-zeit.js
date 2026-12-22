// ============================================================
//  Planspiel · KONZEPT P4 (clé planspiel:konzept_zeit_1221) — concept V2 ch. 13 (temps, prévision, qualité des données) dans la ville.
//  Ordre du Chef : le Planspiel est LA fenêtre de tout le concept ; on doit pouvoir le FAIRE. Les données : PL_APP.zeitKonzept
//  (accesseur non énumérable, host/zeitKonzept1221.js, lecteur pur lesen/zeit1221.js) ; les Einsatzzusagen (P1) suivent le
//  Zeitregler de la ville ; la porte : le lieu EXISTANT « Zeit » (PL_SEITE.innen("ort.zeit")). Rien n'est écrit d'ici.
//   · fiche d'une Baustelle : les quatre dates de chaque Einsatzzusage (13.2) ;
//   · fiche d'une gare gN : la date de référence de la vue et l'état de sa source (13.1, 13.3) ;
//   · « Überblick » : la date de référence, les six horizons, la fiabilité des sources, prévision contre Ist, la semaine suivante.
//  Tout va en bas de la fiche. Clé AUS : PL_APP n'a pas de champ « zeitKonzept » → chaque enveloppe rend la fonction d'hier.
// ============================================================
(() => {
  const PL = window.PL;
  if (!PL || !PL.app) return;
  const esc = PL.esc;
  const da = () => { const a = window.PL_APP; return !!a && typeof a === "object" && "zeitKonzept" in a; };
  const M = () => { if (!da()) return undefined; let v = null; try { v = window.PL_APP.zeitKonzept; } catch (e) { v = null; } return v && typeof v === "object" ? v : null; };
  const NG = "nicht gelesen";
  const dl = (z) => `<dl class="pl-dl">${z.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>`;
  const ZEICHEN = { gelesen: "✓", teilweise: "◐", "nicht gelesen": "○", veraltet: "◷", widerspruch: "⇄", "nicht erlaubt": "·" };
  const GLIED_QUELLE = { 1: "wochenplan", 2: "wochenplan", 3: "wochenplan", 4: "durchfuehrung", 5: "ln", 6: "freigabe", 7: "bilanz" };
  const std = (n) => (n == null ? "—" : `${PL.zahl(n)} Std.`);

  function stil() {
    const w = window.PL_WURZEL; if (!w || !w.querySelector || w.querySelector("style[data-pl-zk]")) return;
    const s = document.createElement("style"); s.setAttribute("data-pl-zk", "1");
    s.textContent = ".pl-zk details{margin:.25rem 0 .5rem}.pl-zk summary{cursor:pointer;font-weight:700;min-height:2.75rem;display:flex;align-items:center}"
      + ".pl-zk-liste{list-style:none;margin:0;padding:0 0 0 .75rem;border-left:1px solid var(--linie)}.pl-zk-liste li{padding:.25rem 0}.pl-zk-liste small{display:block;color:var(--tx-muted)}"
      + ".pl-zk-bezug{font-weight:700;padding:.25rem .5rem;border:1px solid var(--linie);border-radius:.375rem;display:inline-block;margin:.25rem 0}";
    w.appendChild(s);
  }
  const bezug = (m) => `<p class="pl-zk-bezug" role="status">${esc(`Bezug: ${m.bezug.text}`)}</p>${m.bezug.nurLesen ? `<p class="pl-hinweis">${esc(`Nur lesen. ${m.bezug.regel}`)}</p>` : ""}`;
  const knopf = () => `<div class="pl-liste"><button type="button" class="pl-z pl-bau-z" data-pl-zk-ort="ort.zeit"><span class="pl-bau-n"><b>Ort „Zeit“ öffnen</b><small>Zeitachse, Horizonte, Lesungen der App</small></span></button></div>`;
  function quelleZeile(e) {
    return `<li><b>${esc(`${ZEICHEN[e.zustand] || "?"} ${e.titel}: ${e.zustand}`)}</b><small>${esc(e.zustand === "nicht erlaubt" ? e.schluss : `${e.schluss} · ${e.verhalten}${e.stand ? ` · Stand ${e.stand}` : ""}${e.umfang ? ` · Umfang: ${e.umfang}` : ""}`)}</small></li>`;
  }
  function vier(d) {
    if (!d) return `<p class="pl-satz">${NG}.</p>`;
    return dl([["Wirkung (Dienst)", d.wirkung], ["Gemeldet", d.meldung], ["Bei Josan eingegangen", d.eingang], ["Zuletzt geprüft", d.pruefung]])
      + (d.nacht ? `<p class="pl-hinweis">${esc(d.nacht)}</p>` : "") + (d.umstellung ? `<p class="pl-hinweis">${esc(d.umstellung)}</p>` : "");
  }
  function bauBlock(m, name) {
    if (!m) return `<div class="pl-echt pl-zk"><h4 class="pl-h4">Vier Daten je Einsatzzusage</h4><p class="pl-satz">${NG}.</p></div>`;
    if (m.einsatzzusagen === "aus") return `<div class="pl-echt pl-zk"><h4 class="pl-h4">Vier Daten je Einsatzzusage</h4><p class="pl-satz">Die Einsatzzusagen sind ausgeschaltet (planspiel:konzept_engagement_1221).</p></div>`;
    const A = window.PL_APP; let E = null; try { E = A && A.engagement; } catch (e) { E = null; }
    const L = (E && E.engagements ? E.engagements : []).filter((e) => e.baustelle === name);
    return `<div class="pl-echt pl-zk"><h4 class="pl-h4">Vier Daten je Einsatzzusage · ${L.length}</h4>${bezug(m)}`
      + (L.length ? L.map((e) => `<details><summary><span class="pl-bau-n"><b>${esc(`${e.datum} · ${e.plage}`)}</b><small>${esc(e.team.wort)}</small></span></summary>${vier(m.daten[e.id])}</details>`).join("") : `<p class="pl-satz">In dieser Woche hat die Baustelle keine Schicht.</p>`)
      + `<p class="pl-hinweis">Eine späte Korrektur kann das Ergebnis eines Tages ändern, ohne zu ändern, was man an diesem Tag wusste.</p></div>`;
  }
  function gliedBlock(m, n) {
    if (!m) return `<div class="pl-echt pl-zk"><h4 class="pl-h4">Zeit und Quelle</h4><p class="pl-satz">${NG}.</p></div>`;
    const q = (m.quellen.eintraege || []).find((x) => x.name === GLIED_QUELLE[n]);
    return `<div class="pl-echt pl-zk"><h4 class="pl-h4">Zeit und Quelle</h4>${bezug(m)}${q ? `<ul class="pl-zk-liste">${quelleZeile(q)}</ul>` : `<p class="pl-satz">Quelle: ${NG}.</p>`}</div>`;
  }
  function ueberblickBlock(m) {
    if (!m) return `<div class="pl-echt pl-zk"><h4 class="pl-h4">Zeit und Qualität der Daten</h4><p class="pl-satz">${NG}.</p></div>`;
    const P = m.prognose, F = P.fehler;
    return `<div class="pl-echt pl-zk"><h4 class="pl-h4">Zeit und Qualität der Daten</h4>${bezug(m)}`
      + `<h4 class="pl-h4">Sechs Horizonte</h4><ul class="pl-zk-liste">${m.horizonte.map((h) => `<li><b>${esc(h.wort)}</b><small>${esc(h.was)}</small><small>${esc(`Gelesen: ${h.gelesen}`)}</small></li>`).join("")}</ul>`
      + `<h4 class="pl-h4">Wie verlässlich jede Quelle ist</h4><p class="pl-satz">${esc(m.quellen.gesamt.text)}</p><ul class="pl-zk-liste">${m.quellen.eintraege.map(quelleZeile).join("")}</ul>`
      + `<p class="pl-hinweis">Verschwindet etwas vom Bildschirm, ist es damit noch nicht gelöst.</p>`
      + `<h4 class="pl-h4">Vorhersage gegen Ist</h4><p class="pl-satz">${esc(P.ersterStart)}</p>`
      + `${P.wochen.length ? `<ul class="pl-zk-liste">${P.wochen.map((w) => `<li>${esc(`Woche ab ${w.datum}: Auftrag ${std(w.bezug)}`)}<small>${esc(`Plan ${std(w.plan)} · durchgeführt ${std(w.durch)} · nachgewiesen ${std(w.nachweis)} · ${w.stand}`)}</small>${w.luecke != null ? `<small>${esc(`${std(w.luecke)} durchgeführt, aber noch nicht nachgewiesen`)}</small>` : ""}</li>`).join("")}</ul>` : `<p class="pl-satz">Abgeschlossene Wochen: ${NG}.</p>`}`
      + `<p class="pl-hinweis">${esc(P.satz)}</p>${F ? `<p class="pl-satz">${esc(`Plan als Vorhersage der Durchführung: ${F.text}${F.referenzMae != null ? ` · Vorwoche als Referenz: mittlerer Fehler ${PL.zahl(F.referenzMae)} Std.` : ""}`)}</p>` : ""}<p class="pl-hinweis">${esc(P.referenz || "")}</p>`
      + `<h4 class="pl-h4">Die nächste Woche</h4><p class="pl-satz">${esc(m.naechste.text)}</p>${knopf()}</div>`;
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
    const t = e.target && e.target.closest ? e.target.closest("[data-pl-zk-ort]") : null; if (!t) return;
    const S = window.PL_SEITE; if (!S) return;
    if (!(S.innen && S.innen("ort.zeit")) && S.oeffne) S.oeffne("ort.zeit");   // l'intérieur du lieu ; s'il n'est pas ouvrable (moteur d'intérieur AUS) : la fiche du lieu
  });
})();
