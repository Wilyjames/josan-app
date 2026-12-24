// ============================================================
//  MA-TELEFON · 24.12.2026 — « ZURÜCK » DU TÉLÉPHONE, UNE SEULE PIÈCE POUR TOUTES LES FEUILLES.
//  Avant (mesuré à 360) : une feuille ouverte, « Zurück » changeait la page derrière elle ou la quittait, la saisie était perdue.
//  Ici, sans toucher un écran, sur le téléphone seulement :
//   ① une feuille qui s'ouvre pose UNE entrée d'historique (zwillingNeu/kern/blattWeg.js) ; « Zurück » appuie sur SON bouton
//      « Schließen » ou « Abbrechen » ; la page reste. Une feuille qui pose déjà la sienne (Blatt, DokumentLeser …) la garde ;
//   ② une saisie commencée dans la feuille du dessus : « Zurück » demande d'abord, et rien n'est jeté sans un oui ;
//   ③ une feuille qui ne montre aucune sortie (un secret montré une seule fois) reste ouverte.
//  Le bureau ne change pas : souris ou large écran → rien n'est posé.
//  Banc : src/lib/__tests__/zurueck-telefon-1224.test.js
// ============================================================
import { blattAuf } from "../modules/zwillingNeu/kern/blattWeg.js";
import { obersteFenster, schliessKnopf } from "./tastatur1223.js";

const FENSTER = '.modal-bg,[aria-modal="true"],dialog[open]';
const FELD = 'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="search"]),textarea,select,[contenteditable="true"]';
/** Ces noms disent une recherche : la perdre n'est pas perdre une saisie. */
const SUCHE = /such|filter/i;

export const amTelefon = (win = window) => { try { return win.matchMedia("(max-width: 40rem), (pointer: coarse) and (max-width: 60rem)").matches; } catch { return false; } };
const sicht = (e) => e.isConnected && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
/** Les feuilles ouvertes, la plus ancienne d'abord ; une boîte dans son voile ne compte qu'une fois. */
export function offeneBlaetter(doc) {
  return [...doc.querySelectorAll(FENSTER)].filter((e) => !(e.parentElement && e.parentElement.closest(FENSTER)) && !e.classList.contains("frage-schild")
    && !e.closest('[aria-hidden="true"],[data-zurueck="ohne"]') && sicht(e.firstElementChild || e));
}
const wert = (f) => (f.type === "checkbox" || f.type === "radio" ? (f.checked ? "an" : "") : f.isContentEditable ? f.textContent : f.value) || "";
const nurSuche = (f) => SUCHE.test(`${f.getAttribute("placeholder") || ""} ${f.getAttribute("aria-label") || ""} ${f.getAttribute("role") === "searchbox" ? "such" : ""}`);

export function zurueckTelefonInstallieren({ win = window, doc = document, fragen = frageStellen } = {}) {
  const start = new WeakMap(), geaendert = new Set();   // champ → sa valeur avant ; les champs touchés
  const rahmen = new Map();                              // feuille → { ab } : l'entrée posée pour elle ; ab null : la feuille a la sienne
  let ruhe = { state: win.history.state, ort: win.location.href }, jetzt = ruhe, uhr = null, frage = null, frei = false;
  const stand = () => ({ state: win.history.state, ort: win.location.href });
  const merken = () => { jetzt = stand(); };

  const saisie = (blatt) => { for (const f of geaendert) { if (!f.isConnected) { geaendert.delete(f); continue; } if (blatt.contains(f) && wert(f) !== (start.get(f) ?? "")) return true; } return false; };

  function schliessen(blatt) {
    const e = rahmen.get(blatt); if (e) e.ab = undefined;   // l'entrée est consommée ; si la feuille reste, elle en reçoit une autre
    const innen = [...blatt.querySelectorAll(".modal-bg")].filter(sicht).pop() || blatt, k = schliessKnopf(innen);   // une feuille posée dans une feuille : celle du dessus
    if (k) k.click(); else { innen.click(); if (sicht(innen)) doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })); }
    planen(150);
  }
  function pruefen() {
    uhr = null; const offen = amTelefon(win) ? offeneBlaetter(doc) : [];
    for (const [b, e] of [...rahmen].reverse()) if (!offen.includes(b)) { rahmen.delete(b); if (e.ab) e.ab(); }
    for (const b of offen) {
      const e = rahmen.get(b); if (e && e.ab !== undefined) continue;
      const st = stand(), eigen = !e && st.ort === ruhe.ort && st.state !== ruhe.state;   // la feuille vient de poser sa propre entrée
      const neu = { ab: null }; rahmen.set(b, neu); if (!eigen) neu.ab = blattAuf(() => schliessen(b));
      ruhe = stand();
    }
    merken();
  }
  const planen = (ms = 120) => { if (uhr === null) uhr = win.setTimeout(pruefen, ms); };

  // EN CAPTURE, posée avant celles des feuilles et de l'app : une saisie commencée → l'entrée est remise, personne d'autre ne voit ce « Zurück »
  const zurueck = (ev) => {
    if (ev && ev.isTrusted === false) { ruhe = jetzt = stand(); return; }
    const oben = amTelefon(win) && !frei ? offeneBlaetter(doc).length > 0 && obersteFenster(doc) : null; frei = false;
    if (frage || (oben && saisie(oben))) {
      ev.stopImmediatePropagation(); try { win.history.pushState(jetzt.state, "", jetzt.ort); } catch { /* refusé : la feuille reste quand même */ }
      if (frage) { const f = frage; frage = null; f(); return; }
      frage = fragen({ verwerfen: () => { frage = null; geaendert.clear(); frei = true; win.history.back(); }, weiter: () => { frage = null; } });
      return;
    }
    ruhe = jetzt = stand(); planen();
  };
  win.addEventListener("popstate", zurueck, true);
  const vorTipp = () => { ruhe = jetzt = stand(); };
  doc.addEventListener("pointerdown", vorTipp, true); doc.addEventListener("keydown", vorTipp, true);
  doc.addEventListener("focusin", (e) => { const f = e.target; if (f && f.matches && f.matches(FELD) && !start.has(f)) start.set(f, wert(f)); }, true);
  const getippt = (e) => { const f = e.target; if (f && f.matches && f.matches(FELD) && !nurSuche(f)) geaendert.add(f); };
  doc.addEventListener("input", getippt, true); doc.addEventListener("change", getippt, true);
  const mo = new win.MutationObserver(() => planen()); mo.observe(doc.body, { childList: true, subtree: true });
  return { pruefen };
}

/** La question, au-dessus de tout, dans sa propre racine : la feuille dessous garde son état. Le morceau ne vient pas → la feuille reste, rien n'est perdu. */
function frageStellen({ verwerfen, weiter }) {
  const platz = document.createElement("div"); platz.setAttribute("data-zurueck", "ohne"); document.body.appendChild(platz);
  let wurzel = null, weg = false;
  const zu = (dann) => { if (weg) return; weg = true; if (wurzel) wurzel.unmount(); platz.remove(); if (dann) dann(); };
  Promise.all([import("react"), import("react-dom/client"), import("../components/Bestaetigen.jsx")]).then(([R, D, B]) => {
    if (weg) return; const h = R.createElement || R.default.createElement, C = D.createRoot || D.default.createRoot;
    wurzel = C(platz); wurzel.render(h(B.default, { titel: "Eingabe verwerfen?", text: "Du hast hier schon etwas eingetragen.", okLabel: "Verwerfen", abbrechenLabel: "Weiter ausfüllen",
      onOk: () => zu(verwerfen), onAbbrechen: () => zu(weiter) }));
  }).catch(() => zu(weiter));
  return () => zu();
}
