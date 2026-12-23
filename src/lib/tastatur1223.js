// ============================================================
//  Z0-SOCLE · 23.12.2026 — CLAVIER ET LECTEUR D'ÉCRAN AU BUREAU, UNE SEULE PIÈCE POUR TOUTES LES FENÊTRES.
//
//  L'app a environ 90 fenêtres `.modal-bg` et 140 champs posés À CÔTÉ de leur étiquette. `dialogA11y` et `bezug`
//  (ui:barrierefrei) n'en couvrent qu'une partie, écran par écran. Ici, sans toucher un seul écran :
//   ① une fenêtre qui s'ouvre prend le focus, Tab y tourne ; à la fermeture, le focus revient au bouton d'origine ;
//   ② Échap = le bouton « Schließen » / « × » / « Abbrechen » de la fenêtre DU DESSUS — son propre geste, donc avec
//      sa question « nicht gespeichert » s'il en a une. Jamais depuis un champ (Échap y rend la saisie), jamais
//      pendant une signature, jamais si un autre a déjà pris la touche ou fermé la fenêtre ;
//   ④ (plus bas) un bouton réduit à un signe reçoit sa bulle, ou « Entfernen » et sa ligne ;
//   ③ un champ sans nom reçoit celui que l'œil lit : colonne et ligne du tableau, ou l'étiquette juste avant.
//
//  Clé `ui:tastatur_1223`, AUS par défaut : AUS, aucun attribut posé, aucune touche prise.
//  Fiche : docs/schalter/ui-tastatur-1223.md · Banc : src/lib/__tests__/tastatur-1223.test.js (vrai Chromium)
// ============================================================
export const TASTATUR_1223 = "ui:tastatur_1223";

const FENSTER = '.modal-bg,[aria-modal="true"]';
const TABBAR = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
const FELD = 'input:not([type="hidden"]):not([type="button"]):not([type="submit"]),textarea,[role="combobox"]';
const ETIKETT = 'label,.lbl,.tb-feld-label,.lnp-label,.dka-e-label,.jf-l,.psa-fn,.hint,b,span,h4,dt';
const ZU_WORTE = ["×", "✕", "✖", "Schließen", "Abbrechen"];

const sicht = (e) => !!e && e.isConnected && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
const wort = (s) => String(s || "").replace(/\s+/g, " ").trim();
const sagtEtwas = (s) => /\p{L}{2}/u.test(s);

/** Le cadre d'une fenêtre : la boîte dans le voile, ou l'élément lui-même. */
const rahmen = (f) => (f.classList.contains("modal-bg") && f.querySelector(".modal,[role='dialog']")) || f;

/** La fenêtre du dessus : la question de la maison (frage-bg) d'abord, sinon la plus haute, sinon la dernière. */
export function obersteFenster(doc) {
  const alle = [...doc.querySelectorAll(FENSTER)].filter((f) => f.getAttribute("aria-hidden") !== "true" && sicht(rahmen(f)));
  const z = (f) => { let n = 0; for (let e = f; e && e.nodeType === 1; e = e.parentElement) { const v = parseInt(getComputedStyle(e).zIndex, 10); if (v > n) n = v; } return n; };
  let best = null, wert = null;
  for (const f of alle) { const w = [/(^|\s)frage-bg(\s|$)/.test(f.className) ? 1 : 0, z(f)]; if (!best || w[0] > wert[0] || (w[0] === wert[0] && w[1] >= wert[1])) { best = f; wert = w; } }
  return best && rahmen(best);
}

/** Le bouton qui ferme cette fenêtre ; null si elle n'en montre pas (alors Échap ne fait rien). */
export function schliessKnopf(box, tt = (x) => x) {
  const worte = new Set(ZU_WORTE.flatMap((w) => [w, wort(tt(w))]));
  const da = [...box.querySelectorAll("button,[role='button']")].filter((b) => !b.disabled && b.getAttribute("aria-disabled") !== "true" && sicht(b));
  return da.find((b) => b.classList.contains("m-x")) || da.find((b) => worte.has(wort(b.textContent)) || worte.has(wort(b.getAttribute("aria-label")))) || null;
}

const editierbar = (e) => !!e && (/^(TEXTAREA|SELECT)$/.test(e.tagName) || e.isContentEditable
  || (e.tagName === "INPUT" && !/^(button|submit|reset|checkbox|radio|range|color|file|image)$/.test(e.type)));

const eigenText = (e) => { const k = e.cloneNode(true); k.querySelectorAll("input,textarea,button,select,svg").forEach((x) => x.remove()); return wort(k.textContent); };

/** Le nom qu'un œil donne au champ : tableau (colonne · ligne), sinon l'étiquette juste avant. "" si rien n'est sûr. */
export function namenFuer(feld) {
  const td = feld.closest("td");
  if (td) {
    const tab = td.closest("table"), kopf = tab && tab.tHead && tab.tHead.rows[tab.tHead.rows.length - 1];
    const sp = wort(td.dataset.lbl || td.dataset.l || td.dataset.label || (kopf && td.colSpan === 1 && kopf.cells[td.cellIndex] && eigenText(kopf.cells[td.cellIndex])));
    if (sagtEtwas(sp)) {
      const erst = [...td.parentElement.cells].find((c) => c !== td && (sagtEtwas(eigenText(c)) || [...c.querySelectorAll("input:not([type='checkbox'])")].some((i) => sagtEtwas(i.value))));
      const zeile = erst && erst.cellIndex < td.cellIndex ? (eigenText(erst) || wort([...erst.querySelectorAll("input")].map((i) => i.value).find(sagtEtwas))) : "";
      return zeile && zeile.length <= 60 ? `${sp}: ${zeile}` : sp;
    }
  }
  for (let e = feld, tiefe = 0; e && tiefe < 4 && e.tagName !== "TD" && !e.matches(".modal,main,body,form"); e = e.parentElement, tiefe++) {
    if (e !== feld && [...e.querySelectorAll(FELD)].some((x) => x !== feld && !feld.contains(x))) break;   // un autre champ : l'étiquette au-dessus n'est plus la sienne
    for (let v = e.previousElementSibling, n = 0; v && n < 2; v = v.previousElementSibling, n++) {
      if (v.matches(FELD) || v.querySelector(FELD)) break;   // l'étiquette avant un autre champ est à l'autre champ
      const t = v.matches(ETIKETT) ? eigenText(v) : "";
      if (sagtEtwas(t) && t.length <= 80) return t;
    }
  }
  return "";
}

const hatNamen = (f) => (f.labels && [...f.labels].some((l) => sagtEtwas(eigenText(l)))) || (f.hasAttribute("aria-label") && !f.hasAttribute("data-name-1223")) || f.hasAttribute("aria-labelledby") || !!f.title;

/** ③ Un tour : les champs sans nom en reçoivent un ; ceux que nous avons nommés sont relus (une ligne peut changer). */
export function felderBenennen(wurzel, tt = (x) => x) {
  let n = 0;
  for (const f of wurzel.querySelectorAll(FELD)) {
    if (hatNamen(f)) continue;
    const name = namenFuer(f) || (f.type === "date" ? tt("Datum") : "");
    if (name) { if (f.getAttribute("aria-label") !== name) { f.setAttribute("aria-label", name); f.setAttribute("data-name-1223", ""); n++; } }
    else if (f.hasAttribute("data-name-1223")) { f.removeAttribute("aria-label"); f.removeAttribute("data-name-1223"); }
  }
  return n;
}

// ④ un bouton qui n'est qu'un signe (× 🗑 ＋ 🔗) : le lecteur d'écran lit le signe et tait la bulle (title). On lui rend ses mots.
const SIGN = { "×": "Entfernen", "✕": "Entfernen", "✖": "Entfernen", "🗑": "Entfernen", "🗑️": "Entfernen", "🔍": "Suchen", "✎": "Bearbeiten", "✏️": "Bearbeiten" };
export function knopfName(b, tt = (x) => x) {
  const zeile = b.closest("tr"), z = zeile && [...zeile.cells].find((c) => !c.contains(b) && (sagtEtwas(eigenText(c)) || [...c.querySelectorAll("input")].some((i) => sagtEtwas(i.value))));
  const wer = z ? eigenText(z) || wort([...z.querySelectorAll("input")].map((i) => i.value).find(sagtEtwas)) : "";
  let t = wort(b.title);
  if (!sagtEtwas(t)) { const s = SIGN[wort(b.textContent)]; if (!s) return ""; if (s === "Entfernen" && !zeile) { if (!b.classList.contains("m-x")) return ""; t = tt("Schließen"); } else t = tt(s); }
  return wer && wer.length <= 60 && !t.includes(wer) ? `${t}: ${wer}` : t;
}
export function knoepfeBenennen(wurzel, tt) {
  let n = 0;
  for (const b of wurzel.querySelectorAll('button,a[href],[role="button"],[role="tab"]')) {
    if (b.hasAttribute("data-name-1223") ? false : b.hasAttribute("aria-label") || b.hasAttribute("aria-labelledby")) continue;
    if (/[\p{L}\p{N}]/u.test(b.textContent) || b.querySelector("img[alt]:not([alt='']),svg title")) { if (b.hasAttribute("data-name-1223")) { b.removeAttribute("aria-label"); b.removeAttribute("data-name-1223"); } continue; }
    const name = knopfName(b, tt); if (name && b.getAttribute("aria-label") !== name) { b.setAttribute("aria-label", name); b.setAttribute("data-name-1223", ""); n++; }
  }
  return n;
}

/** Pose la pièce. `an()` est relu à chaque geste : la clé peut arriver après le démarrage. Rend de quoi l'ôter. */
export function tastatur1223Installieren({ an, tt = (x) => x, doc = typeof document === "undefined" ? null : document } = {}) {
  if (!doc || typeof an !== "function" || typeof MutationObserver === "undefined") return () => {};
  const win = doc.defaultView; let offen = [], geplant = 0, zuletzt = null;   // offen : [{ box, von }], la dernière est dessus

  const runde = () => {
    geplant = 0; if (!an()) { offen = []; return; }
    // fermées : le focus revient au bouton d'origine, seulement s'il s'est perdu (sur body)
    const weg = offen.filter((o) => !sicht(o.box)); offen = offen.filter((o) => sicht(o.box));
    const box = obersteFenster(doc);
    if (weg.length && (!doc.activeElement || doc.activeElement === doc.body)) { const v = weg[0].von; if (sicht(v) && (!box || box.contains(v))) v.focus({ preventScroll: true }); }
    if (box && !offen.some((o) => o.box === box)) {
      const innen = box.contains(doc.activeElement); offen.push({ box, von: innen ? zuletzt : doc.activeElement === doc.body ? zuletzt : doc.activeElement });
      if (!box.closest('[role="dialog"],[role="alertdialog"]') && !box.hasAttribute("role")) { box.setAttribute("role", "dialog"); const t = box.querySelector(".modal-h b,h1,h2,h3,b"); if (!box.hasAttribute("aria-label") && !box.hasAttribute("aria-labelledby") && t && wort(t.textContent)) box.setAttribute("aria-label", wort(t.textContent)); }
      if (!innen) { if (!box.hasAttribute("tabindex")) { box.setAttribute("tabindex", "-1"); box.style.outline = "none"; } box.focus({ preventScroll: true }); }
    }
    felderBenennen(box || doc.querySelector("main") || doc.body, tt); knoepfeBenennen(doc.body, tt);
  };
  const planen = () => { if (!geplant) geplant = win.setTimeout(runde, 120); };
  const beobachter = new MutationObserver(planen);
  beobachter.observe(doc.documentElement, { childList: true, subtree: true });

  const fokus = (e) => { if (e.target && e.target !== doc.body && !e.target.closest(FENSTER)) zuletzt = e.target; };
  const druck = (e) => { const b = e.target && e.target.closest && e.target.closest('button,a[href],[role="button"],[tabindex]'); if (b && !b.closest(FENSTER)) zuletzt = b; };   // Safari ne met pas le focus au clic
  const taste = (e) => {
    if ((e.key !== "Tab" && e.key !== "Escape") || e.defaultPrevented || e.isComposing || !an()) return;
    const box = obersteFenster(doc); if (!box) return;
    if (e.key === "Tab") {
      const l = [...box.querySelectorAll(TABBAR)].filter(sicht), a = doc.activeElement; if (!l.length) { e.preventDefault(); return; }
      const drin = box.contains(a);
      if (e.shiftKey ? (!drin || a === l[0] || a === box) : (!drin || a === l[l.length - 1])) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); }
      return;
    }
    if (editierbar(e.target) || box.querySelector("canvas.signatur-pad")) return;
    // les autres écoutes d'Échap passent d'abord : si la fenêtre a bougé ou si la touche est prise, rien à faire
    win.setTimeout(() => { if (e.defaultPrevented || !sicht(box) || obersteFenster(doc) !== box) return; const b = schliessKnopf(box, tt); if (b) b.click(); }, 60);
  };
  doc.addEventListener("focusin", fokus, true); doc.addEventListener("pointerdown", druck, true); win.addEventListener("keydown", taste);
  planen();
  return () => { beobachter.disconnect(); win.clearTimeout(geplant); doc.removeEventListener("focusin", fokus, true); doc.removeEventListener("pointerdown", druck, true); win.removeEventListener("keydown", taste); };
}
