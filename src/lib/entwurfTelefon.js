// ============================================================
//  MA-TELEFON · 24.12.2026 (ma:entwurf_bleibt_1224, STANDARD AUS) — L'APP SE FERME AU MILIEU D'UNE SAISIE, LE BROUILLON REVIENT.
//  Le téléphone ferme une app en arrière-plan sans prévenir (appel, appareil photo, mémoire). Le texte commencé vivait dans l'écran : perdu.
//  Ici, sur l'écran du Mitarbeiter seulement, sans toucher un formulaire : chaque champ écrit se garde sur l'appareil, et revient quand la
//  MÊME feuille se rouvre avec un champ vide. Jamais par-dessus ce qui est déjà écrit.
//   · la feuille se ferme pendant que l'app vit (envoyée, ou abandonnée exprès) → son brouillon s'efface ; seul l'arrêt brusque le laisse ;
//   · un formulaire posé dans la page : effacé quand le champ se vide ou quand son écran reste et lui part ; gardé si l'on change d'écran ;
//   · un seul compte par appareil : un autre compte s'annonce → tout s'efface ; après trois jours aussi ; « Abmelden » : tout part, avec les
//     autres copies du compte (abmeldePutz.js). Une session qui tombe seule n'efface rien : la personne retrouve sa saisie ;
//   · une photo (entwurfFoto.js), un choix de liste (JosanWahl), un Ja / Nein reviennent aussi, l'un après l'autre, puis le texte ;
//   · jamais un mot de passe, une recherche, une photo qui partirait dès qu'on la choisit : rien ne s'envoie sans un doigt.
//  AUS : rien n'est écrit, rien n'est lu. Fiche : docs/schalter/ma-entwurf-bleibt-1224.md.
// ============================================================
import { kontoAktuell } from "./storage.js";
import { schalterAn } from "./schalterKarte.js";
import { offeneBlaetter, wahlKnopf } from "./zurueckTelefon.js";
import { fotoLager } from "./entwurfFoto.js";
import { beimAbmelden } from "./abmeldePutz.js";

export const ENTWURF_TELEFON_SCHALTER = "ma:entwurf_bleibt_1224";
export const ENTWURF_TELEFON_KEY = "v2:entwurf-telefon";
export const HALTBAR_MS = 3 * 86400000;
export function entwurfTelefonAn() { try { return schalterAn(ENTWURF_TELEFON_SCHALTER) === true; } catch { return false; } }

const FELD = 'textarea,input:not([type]),input[type="text"],input[type="number"],input[type="tel"],input[type="date"],input[type="time"]';
const LISTE = "button.jw-knopf", JA = "[data-ja],[data-nein],#wf-unfall";
/** Ces photos partent dès qu'on les choisit, ou vivent dans une discussion : jamais gardées, jamais rejouées. */
const FOTO = 'input[type="file"]', FOTO_NICHT = '#pfFoto,[data-anker="nachweis-datei-nachreichen"],.mx-comp input,.maapp nav input';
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
    /** Le ménage : un autre compte que celui d'ici → tout ; plus de trois jours → cette feuille. Personne de connecté : seul l'âge compte. */
    kehren: () => { try { const o = JSON.parse(sp.getItem(ENTWURF_TELEFON_KEY) || "null"); if (!o) return; const k = konto(), alt = Object.keys(o.e || {}), e = k && o.konto !== k ? {} : Object.fromEntries(Object.entries(o.e || {}).filter(([, v]) => v && jetzt() - v.t < HALTBAR_MS));
      if (!Object.keys(e).length) sp.removeItem(ENTWURF_TELEFON_KEY); else if (Object.keys(e).length < alt.length) sp.setItem(ENTWURF_TELEFON_KEY, JSON.stringify({ ...o, e })); } catch { /* bloqué */ } },
    /** Cette photo est-elle encore nommée par une feuille gardée ? */
    genannt: (f, feld) => { try { const o = JSON.parse(sp.getItem(ENTWURF_TELEFON_KEY) || "null"); return !!(o && o.e && o.e[f] && o.e[f].w && feld in o.e[f].w); } catch { return true; } },
    weg: (f) => { const e = lesen(); if (f in e) { delete e[f]; schreiben(e); } },
  };
}

/** Le nom d'une feuille : l'écran, son titre et ce qu'elle dit d'elle-même (la Schicht, la personne) — deux feuilles d'objets différents ne se mélangent pas. */
export function formName(box, ort) {
  if (box.querySelector(".kfs")) return `${ort} · Kraftstoff-Anfrage`;   // K7 24.12 : cinq étapes, une seule demande — nommée par son texte, « Abbrechen » à l'étape 2 laissait le brouillon de l'étape 1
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

const fotos = (box) => [...box.querySelectorAll(FOTO)].filter((f) => !f.disabled && !f.matches(FOTO_NICHT));
const listen = (box) => [...box.querySelectorAll(LISTE)];
const jaName = (k) => "K:" + (k.getAttribute("data-ja") || k.getAttribute("data-nein") || k.id);

export function entwurfTelefonInstallieren({ win = window, doc = document, an = entwurfTelefonAn, konto = kontoAktuell, melden = hinweis, lager } = {}) {
  let sp = null; try { sp = win.localStorage; } catch { /* stockage fermé */ }
  if (!sp) return null;
  const magasin = entwurfMagasin({ sp, konto }), formen = new Map();   // boîte → { name, ort, offen } ; le nom se fige à l'ouverture ; offen : ce qui doit encore revenir
  const fach = new WeakMap(); let bilder = lager;                      // un champ de photo garde son nom, même si son libellé change
  const foto = () => { if (bilder === undefined) bilder = fotoLager({ konto, haltbar: HALTBAR_MS }); return bilder; };
  let zuletzt;   // le compte du dernier ménage
  const kehren = () => { zuletzt = konto() || null; const hatte = sp.getItem(ENTWURF_TELEFON_KEY) !== null; magasin.kehren(); if ((hatte || an()) && foto()) foto().kehren(zuletzt, magasin.genannt); };
  const ort = () => win.location.pathname; let uhr = null;
  const boxen = () => { const b = offeneBlaetter(doc); return b.length ? b : [...doc.querySelectorAll(".maapp form,.maapp .mcard,.maapp .mx-card,.maapp section")].filter((e) => e.querySelector("textarea") && !e.querySelector("form,.mcard,.mx-card,section")); };
  const boxVon = (f) => { for (const b of formen.keys()) if (b.contains(f)) return b; return null; };
  const fotoName = (f, b) => { if (!fach.has(f)) fach.set(f, "F:" + feldName(f, fotos(b))); return fach.get(f); };
  const lauft = () => an() && !!doc.querySelector(".maapp") && !!konto();
  const weg = (name) => { const hat = Object.keys(magasin.form(name)).some((k) => k.startsWith("F:")); magasin.weg(name); if (hat && foto()) foto().weg(name); };
  /** Garder un choix : la boîte est connue, et ce que le doigt a touché n'a plus à revenir. */
  const halten = (el, schluessel, w) => { const b = boxVon(el); if (!b) return null; const e = formen.get(b), k = schluessel(b, e); delete e.offen[k]; magasin.setzen(e.name, k, w); return { b, e, k }; };

  /** Un pas : UN choix (l'écran se redessine avant le suivant), sinon tout le texte, sinon une photo. Rend vrai s'il reste un pas à faire tout de suite. */
  function zurueckgeben(b, e) {
    const o = e.offen; if (e.laedt) return false;
    for (const k of listen(b)) { const n = "W:" + feldName(k, listen(b)), g = k.josanWahl; if (!(n in o) || !g) continue; if (g.wert === o[n]) { delete o[n]; continue; } if (g.setzen(o[n])) { delete o[n]; e.n += 1; return true; } }
    for (const k of b.querySelectorAll(JA)) { const n = jaName(k); if (!(n in o) || k.disabled) continue; const kasten = k.type === "checkbox"; if (!kasten && !k.hasAttribute("data-" + o[n])) continue;
      delete o[n]; if (kasten ? k.checked : k.getAttribute("aria-pressed") === "true") continue; k.click(); e.n += 1; return true; }
    const alle = felder(b); for (const f of alle) { const n = feldName(f, alle); if (!(n in o)) continue; if (!wort(f.value)) { einsetzen(f, o[n]); e.n += 1; } delete o[n]; }
    for (const f of fotos(b)) {
      const n = fotoName(f, b); if (!(n in o)) continue; delete o[n]; const l = foto(); e.laedt = true;
      Promise.resolve(l ? l.holen(e.name, n) : null).then((d) => { e.laedt = false; if (!f.isConnected) return;
        if (!d || !d.length) { e.fehlt = true; magasin.setzen(e.name, n, ""); }
        else { const dt = new win.DataTransfer(); (f.multiple ? d : d.slice(0, 1)).forEach((x) => dt.items.add(x)); e.eigen = true; try { f.files = dt.files; f.dispatchEvent(new Event("change", { bubbles: true })); e.n += 1; } finally { e.eigen = false; } }
        planen(40); });
      return false;
    }
    if (e.n || e.fehlt) { melden(doc, !!e.fehlt); e.n = 0; e.fehlt = false; }
    return false;
  }
  function pruefen() {
    uhr = null; if ((konto() || null) !== zuletzt) { formen.clear(); kehren(); } if (!lauft()) { formen.clear(); return; }   /* l'app s'en va, session tombée : ses feuilles ne sont pas « fermées exprès » */ let mehr = false;
    for (const [b, e] of formen) if (!b.isConnected || !b.getClientRects().length) { formen.delete(b); if (e.blatt || e.ort === ort()) weg(e.name); }
    for (const b of boxen()) {
      if (!formen.has(b)) { if (!felder(b).length && !listen(b).length && !fotos(b).length) continue;
        const name = formName(b, ort()); formen.set(b, { name, ort: ort(), blatt: b.matches('.modal-bg,[aria-modal="true"],dialog'), offen: { ...magasin.form(name) }, n: 0 }); }
      if (zurueckgeben(b, formen.get(b))) mehr = true;
    }
    if (mehr) planen(30);
  }
  const planen = (ms) => { if (uhr === null) uhr = win.setTimeout(pruefen, ms); };
  const sofort = () => { if (uhr !== null) { win.clearTimeout(uhr); pruefen(); } };
  doc.addEventListener("input", (ev) => { const f = ev.target; if (!f || !f.matches || !f.matches(FELD) || !lauft()) return;
    if (!boxVon(f)) sofort(); const b = boxVon(f); if (!b) return; const alle = felder(b); if (alle.includes(f)) halten(f, () => feldName(f, alle), f.value); }, true);
  // avant l'écran : il vide le champ de photo aussitôt lu
  doc.addEventListener("change", (ev) => { const f = ev.target; if (!f || f.type !== "file" || !lauft()) return; if (!boxVon(f)) sofort(); const b = boxVon(f);
    if (!b || !fotos(b).includes(f) || formen.get(b).eigen) return; const d = [...(f.files || [])], h = halten(f, () => fotoName(f, b), d.length ? "1" : ""), l = h && foto(); if (!l) return;
    if (d.length) l.legen(h.e.name, h.k, d, f.multiple); else l.weg(h.e.name, h.k); }, true);
  doc.addEventListener("click", (ev) => { const z = ev.target; if (!z || !z.closest || !ev.isTrusted || !lauft()) return;
    const liste = wahlKnopf(doc, z); if (liste) { halten(liste, (b) => "W:" + feldName(liste, listen(b)), z.closest(".jw-zeile").getAttribute("data-wert")); return; }
    const ja = z.closest(JA); if (ja) { halten(ja, () => jaName(ja), ja.type === "checkbox" ? (ja.checked ? "ja" : "") : ja.hasAttribute("data-ja") ? "ja" : "nein"); return; }
    const k = z.closest("button"), b = k && boxVon(k); if (!b) return;
    const sagt = wort(k.getAttribute("aria-label")) || wort(k.textContent);
    if (/entfernen/i.test(sagt) || (sagt === "×" && !k.matches(".m-x,.mx-x"))) { const e = formen.get(b), gleich = [...b.querySelectorAll("button")].filter((x) => (wort(x.getAttribute("aria-label")) || wort(x.textContent)) === sagt), da = fotos(b).filter((f) => fotoName(f, b) in magasin.form(e.name)), l = da.length && foto();
      if (l) for (const f of da) { l.ohne(e.name, fotoName(f, b), gleich.indexOf(k), da.length === 1 ? gleich.length : -1); if (da.length > 1 || gleich.length < 2) magasin.setzen(e.name, fotoName(f, b), ""); } }
    else if (k.hasAttribute("aria-pressed")) win.setTimeout(() => { if (!b.isConnected || !formen.has(b)) return; const alle = felder(b); for (const f of alle) if (f.type === "text" && wort(f.value)) magasin.setzen(formen.get(b).name, feldName(f, alle), f.value); }, 60);   // « Heute: … » écrit la Baustelle dans son champ
  }, true);
  kehren();   // à l'ouverture, à chaque compte qui se connecte (pruefen), et quand l'app revient devant
  doc.addEventListener("visibilitychange", () => { if (doc.visibilityState === "visible") kehren(); });
  // « Abmelden » voulu : le texte et les photos quittent l'appareil ; clé éteinte aussi, s'il en reste
  const vergessen = () => { const hatte = sp.getItem(ENTWURF_TELEFON_KEY) !== null; formen.clear(); sp.removeItem(ENTWURF_TELEFON_KEY); return (hatte || an()) && foto() ? foto().alles() : Promise.resolve(); };
  new win.MutationObserver(() => planen(160)).observe(doc.body, { childList: true, subtree: true });
  beimAbmelden(vergessen);
  return { pruefen, magasin, vergessen };
}

/** Une ligne calme, au-dessus de la barre, qui part seule. */
function hinweis(doc, ohneFoto) {
  const z = doc.createElement("div"); z.setAttribute("role", "status"); z.setAttribute("data-anker", "ma.entwurf.wieder");
  z.textContent = "Deine angefangene Eingabe ist wieder da. Bitte kurz prüfen." + (ohneFoto ? " Das Foto bitte neu wählen." : "");
  z.style.cssText = "position:fixed;left:1rem;right:1rem;bottom:calc(env(safe-area-inset-bottom) + 1rem);z-index:9999;pointer-events:none;padding:.75rem 1rem;border-radius:.75rem;background:var(--flaeche-hoch);color:var(--tinte);border:1px solid var(--linie);font-size:var(--fs-md);line-height:1.4;box-shadow:var(--sh-2)";
  doc.body.appendChild(z); setTimeout(() => z.remove(), 6000);
}
