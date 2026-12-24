// ============================================================
//  MA-TELEFON · 24.12.2026 (ma:entwurf_bleibt_1224, STANDARD AUS) — L'APP SE FERME AU MILIEU D'UNE SAISIE, LE BROUILLON REVIENT.
//  Le téléphone ferme une app en arrière-plan sans prévenir (appel, appareil photo, mémoire). Le texte commencé vivait dans l'écran : perdu.
//  Ici, sur l'écran du Mitarbeiter seulement, sans toucher un formulaire : chaque champ écrit se garde sur l'appareil, et revient quand la
//  MÊME feuille se rouvre avec un champ vide. Jamais par-dessus ce qui est déjà écrit.
//   · la feuille se ferme pendant que l'app vit (envoyée, ou abandonnée exprès) → son brouillon s'efface ; seul l'arrêt brusque le laisse ;
//   · un formulaire posé dans la page : effacé quand le champ se vide ou quand son écran reste et lui part ; gardé si l'on change d'écran ;
//   · un seul compte par appareil : un autre compte s'annonce → tout s'efface ; après trois jours aussi ;
//   · jamais un mot de passe, une recherche, une photo (à choisir de nouveau : c'est dit).
//  AUS : rien n'est écrit, rien n'est lu. Fiche : docs/schalter/ma-entwurf-bleibt-1224.md.
// ============================================================
import { kontoAktuell } from "./storage.js";
import { schalterAn } from "./schalterKarte.js";
import { offeneBlaetter } from "./zurueckTelefon.js";

export const ENTWURF_TELEFON_SCHALTER = "ma:entwurf_bleibt_1224";
export const ENTWURF_TELEFON_KEY = "v2:entwurf-telefon";
export const HALTBAR_MS = 3 * 86400000;
export function entwurfTelefonAn() { try { return schalterAn(ENTWURF_TELEFON_SCHALTER) === true; } catch { return false; } }

const FELD = 'textarea,input:not([type]),input[type="text"],input[type="number"],input[type="tel"],input[type="date"],input[type="time"]';
const NICHT = /such|filter|passwort|iban|\bpin\b/i;
const wort = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Le magasin d'UN compte. `sp` : localStorage ; il manque ou jette → rien n'est gardé, l'app marche comme avant. */
export function entwurfMagasin({ sp, konto, jetzt = Date.now }) {
  const lesen = () => { try { const o = JSON.parse(sp.getItem(ENTWURF_TELEFON_KEY) || "null"); if (!o || o.konto !== konto() || !o.konto) return {};
    return Object.fromEntries(Object.entries(o.e || {}).filter(([, v]) => v && jetzt() - v.t < HALTBAR_MS)); } catch { return {}; } };
  const schreiben = (e) => { try { const k = konto(); if (!k) return; if (Object.keys(e).length) sp.setItem(ENTWURF_TELEFON_KEY, JSON.stringify({ konto: k, e })); else sp.removeItem(ENTWURF_TELEFON_KEY); } catch { /* plein ou bloqué */ } };
  return {
    form: (f) => (lesen()[f] || {}).w || {},
    setzen: (f, feld, w) => { const e = lesen(), v = { ...((e[f] || {}).w || {}) }; if (wort(w)) v[feld] = String(w); else delete v[feld]; if (Object.keys(v).length) e[f] = { t: jetzt(), w: v }; else delete e[f]; schreiben(e); },
    weg: (f) => { const e = lesen(); if (f in e) { delete e[f]; schreiben(e); } },
  };
}

/** Le nom d'une feuille : l'écran, son titre et ce qu'elle dit d'elle-même (la Schicht, la personne) — deux feuilles d'objets différents ne se mélangent pas. */
export function formName(box, ort) {
  const k = box.cloneNode(true); k.querySelectorAll("input,textarea,select,button,svg,small,option,[role='status'],[role='alert'],[role='listbox'],.datum-feld").forEach((x) => x.remove());
  return `${ort} · ${wort(box.getAttribute("aria-label"))} · ${wort(k.textContent).slice(0, 160)}`;
}
export function feldName(f, alle) {
  const n = f.id && !/^:|«|_r_|\d{6,}/.test(f.id) ? f.id : wort(f.getAttribute("data-anker") || f.getAttribute("data-a") || f.getAttribute("aria-label") || f.getAttribute("placeholder") || (f.labels && f.labels[0] && f.labels[0].firstChild && f.labels[0].firstChild.textContent));
  return `${n}#${alle.filter((x) => x.tagName === f.tagName && x.type === f.type).indexOf(f)}`;
}
const felder = (box) => [...box.querySelectorAll(FELD)].filter((f) => !f.disabled && !f.readOnly && !NICHT.test(`${f.id} ${f.name} ${f.placeholder} ${f.getAttribute("aria-label") || ""}`));
/** Écrire comme un doigt : React voit la valeur arriver par l'événement. */
export function einsetzen(f, w) {
  const C = f.tagName === "TEXTAREA" ? window.HTMLTextAreaElement : window.HTMLInputElement;
  Object.getOwnPropertyDescriptor(C.prototype, "value").set.call(f, w); f.dispatchEvent(new Event("input", { bubbles: true })); f.dispatchEvent(new Event("change", { bubbles: true }));
}

export function entwurfTelefonInstallieren({ win = window, doc = document, an = entwurfTelefonAn, konto = kontoAktuell, melden = hinweis } = {}) {
  let sp = null; try { sp = win.localStorage; } catch { /* stockage fermé */ }
  if (!sp) return null;
  const magasin = entwurfMagasin({ sp, konto }), formen = new Map();   // boîte → { name, ort } ; le nom se fige à l'ouverture
  const ort = () => win.location.pathname; let uhr = null;
  const boxen = () => { const b = offeneBlaetter(doc); return b.length ? b : [...doc.querySelectorAll(".maapp form,.maapp .mcard,.maapp .mx-card,.maapp section")].filter((e) => e.querySelector("textarea") && !e.querySelector("form,.mcard,.mx-card,section")); };
  const boxVon = (f) => { for (const b of formen.keys()) if (b.contains(f)) return b; return null; };
  function pruefen() {
    uhr = null; if (!an() || !doc.querySelector(".maapp") || !konto()) return;
    for (const [b, e] of formen) if (!b.isConnected || !b.getClientRects().length) { formen.delete(b); if (e.blatt || e.ort === ort()) magasin.weg(e.name); }
    for (const b of boxen()) {
      if (formen.has(b) || !felder(b).length) continue;
      const e = { name: formName(b, ort()), ort: ort(), blatt: b.matches('.modal-bg,[aria-modal="true"],dialog') }; formen.set(b, e);
      const alt = magasin.form(e.name), alle = felder(b); let n = 0;
      for (const f of alle) { const w = alt[feldName(f, alle)]; if (w && !wort(f.value)) { einsetzen(f, w); n += 1; } }
      if (n) melden(doc);
    }
  }
  const planen = (ms) => { if (uhr === null) uhr = win.setTimeout(pruefen, ms); };
  doc.addEventListener("input", (ev) => { const f = ev.target; if (!f || !f.matches || !f.matches(FELD) || !an() || !doc.querySelector(".maapp")) return;
    if (uhr !== null) { win.clearTimeout(uhr); pruefen(); }
    const b = boxVon(f); if (!b) return; const alle = felder(b); if (alle.includes(f)) magasin.setzen(formen.get(b).name, feldName(f, alle), f.value); }, true);
  new win.MutationObserver(() => planen(160)).observe(doc.body, { childList: true, subtree: true });
  return { pruefen, magasin };
}

/** Une ligne calme, au-dessus de la barre, qui part seule. */
function hinweis(doc) {
  const z = doc.createElement("div"); z.setAttribute("role", "status"); z.setAttribute("data-anker", "ma.entwurf.wieder");
  z.textContent = "Dein angefangener Text ist wieder da. Ein Foto bitte neu wählen.";
  z.style.cssText = "position:fixed;left:1rem;right:1rem;bottom:calc(env(safe-area-inset-bottom) + 1rem);z-index:9999;pointer-events:none;padding:.75rem 1rem;border-radius:.75rem;background:var(--flaeche-hoch);color:var(--tinte);border:1px solid var(--linie);font-size:var(--fs-md);line-height:1.4;box-shadow:var(--sh-2)";
  doc.body.appendChild(z); setTimeout(() => z.remove(), 6000);
}
