// ============================================================
//  Planspiel · KONZEPT-ENTSCHEIDUNG P2 (clé planspiel:konzept_entscheidung_1221) — concept V2 ch. 14 dans la ville.
//  Ordre du Chef : depuis le Planspiel on DÉCIDE et on EXÉCUTE, par les gestes et écrans EXISTANTS. Les données :
//  PL_APP.entscheidung (accesseur non énumérable, host/entscheidung1221.js) ; les portes : PL_APP.entscheidungOeffnen(ansicht)
//  (l'écran existant de l'app) et le niveau « Dossier » existant (PL_SEITE.innen("konzept.entscheidung")).
//   · fiche d'une Baustelle et « Überblick » : sous les Einsatzzusagen qui ne sont pas « bereit », « Entscheiden und
//     ausführen » : chaque condition ouverte, son levier, l'écran de l'app qui le fait, ce que le geste a le droit de faire
//     maintenant (14.6) ; le cycle de vie du dossier (14.2–14.4), le niveau observé (14.5), Handlung ≠ Ergebnis (14.7).
//  Clé AUS : PL_APP n'a pas de champ « entscheidung » → chaque enveloppe rend la fonction d'hier.
// ============================================================
(() => {
  const PL = window.PL;
  if (!PL || !PL.app) return;
  const esc = PL.esc;
  const da = () => { const a = window.PL_APP; return !!a && typeof a === "object" && "entscheidung" in a; };
  const M = () => { if (!da()) return undefined; let v = null; try { v = window.PL_APP.entscheidung; } catch (e) { v = null; } return v && typeof v === "object" ? v : null; };
  const MODUS_ART = { allein: "ok", nach_ja: "offen", ankuendigen: "offen", warten_einspruch: "offen", vorschlag: "offen", mensch: "ruhig", netz: "ruhig", server: "ruhig", verboten: "rot", aus: "ruhig" };
  const marke = (art, wort) => `<em class="pl-bau-st pl-eng-st ${esc(art)}">${esc(wort)}</em>`;
  const knopf = (attr, wert, haupt, unter) => `<button type="button" class="pl-z pl-bau-z" ${attr}="${esc(wert)}"><span class="pl-bau-n"><b>${esc(haupt)}</b>${unter ? `<small>${esc(unter)}</small>` : ""}</span></button>`;

  function fallBlock(f) {
    const H = (f.hebel || []).map((h) => `<div class="pl-z"><span class="pl-bau-n"><b>${esc(h.was)}</b><small>${esc(`${h.bedingung}: ${h.text} · zuständig: ${h.wer} · ${h.grund}`)}</small></span>${marke(MODUS_ART[h.modus] || "ruhig", h.modusWort)}</div>`
      + knopf("data-pl-ent-ansicht", h.ansicht, `In der App ausführen: ${h.ansichtWort}`, "Dieselbe Ansicht, dieselben Rechte, derselbe Knopf wie sonst in der App")).join("");
    return `<details><summary><span class="pl-bau-n"><b>${esc(`${f.baustelle} · ${f.datum} · ${f.plage}`)}</b><small>${esc(f.satz)}</small></span>${marke(f.team.art === "verhindert" ? "rot" : "offen", f.team.wort)}</summary><div class="pl-liste">${H || `<p class="pl-hinweis">Keine offene Bedingung mit Hebel.</p>`}</div></details>`;
  }
  function block(m, faelle) {
    if (!m) return `<div class="pl-echt pl-eng"><h4 class="pl-h4">Entscheiden und ausführen</h4><p class="pl-satz">Einsatzzusagen: nicht gelesen.</p></div>`;
    if (m.einsatzzusagen === "aus") return `<div class="pl-echt pl-eng"><h4 class="pl-h4">Entscheiden und ausführen</h4><p class="pl-satz">Die Einsatzzusagen sind ausgeschaltet (planspiel:konzept_engagement_1221).</p></div>`;
    const S = m.stufen || {};
    return `<div class="pl-echt pl-eng"><h4 class="pl-h4">Entscheiden und ausführen · ${faelle.length}</h4>`
      + `<p class="pl-hinweis">Entschieden und ausgeführt wird mit den Knöpfen der App. Der Digitale Zwilling schreibt nichts selbst.</p>`
      + `${faelle.length ? faelle.map(fallBlock).join("") : `<p class="pl-satz">Keine Einsatzzusage wartet auf eine Entscheidung.</p>`}`
      + `<div class="pl-liste">${knopf("data-pl-ent-dossier", "1", "Dossier öffnen: entscheiden und ausführen", "Fall, Möglichkeiten, Vorprüfung, Entscheidung, Ausführung")}${knopf("data-pl-ent-ansicht", "entscheidungen", "In der App: Entscheidungen", "Die offenen Entscheidungen der App")}</div>`
      + `<h4 class="pl-h4">So läuft eine Entscheidung</h4><ol class="pl-eng-warum">${(m.lebenszyklus || []).map((x) => `<li><span><b>${esc(x.wort)}</b><small>${esc(x.satz)}</small></span></li>`).join("")}</ol>`
      + `<h4 class="pl-h4">Wie selbstständig Josan hier ist</h4><dl class="pl-dl">${["plan", "res", "ln"].map((d) => `<dt>${esc(d === "plan" ? "Planung" : d === "res" ? "Ressourcen" : "Leistungsnachweise")}</dt><dd>${esc(S[d] ? S[d].satz : "nicht gelesen")}</dd>`).join("")}</dl>`
      + `<p class="pl-hinweis">${esc(m.ergebnisSatz || "")}</p></div>`;
  }

  const blatt0 = PL.app.blatt;
  PL.app.blatt = (id, reiter) => {
    const b = blatt0(id, reiter); if (!da() || !b || typeof id !== "string" || (reiter && reiter !== "was") || !/^bau\./.test(id) || !b.name) return b;
    const m = M();
    return { ...b, inhalt: `${b.inhalt || ""}${block(m, m ? (m.faelle || []).filter((f) => f.baustelle === b.name) : [])}` };
  };
  const frage0 = PL.app.frage;
  PL.app.frage = (f) => {
    const r = frage0(f); if (f !== "ueberblick" || !da() || !Array.isArray(r)) return r;
    const m = M();
    return [r[0], r[1], `${r[2] || ""}${block(m, m ? (m.faelle || []).slice(0, 12) : [])}`];
  };
  const wurzel = window.PL_WURZEL;
  if (wurzel && wurzel.addEventListener) wurzel.addEventListener("click", (e) => {
    if (!da()) return;
    const t = e.target && e.target.closest ? e.target.closest("[data-pl-ent-ansicht],[data-pl-ent-dossier]") : null; if (!t) return;
    if (t.hasAttribute("data-pl-ent-dossier")) { if (window.PL_SEITE && window.PL_SEITE.innen) window.PL_SEITE.innen("konzept.entscheidung"); return; }
    const a = window.PL_APP; if (a && typeof a.entscheidungOeffnen === "function") a.entscheidungOeffnen(t.getAttribute("data-pl-ent-ansicht"));
  });
})();
