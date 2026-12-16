// ============================================================
//  HOTFIX 15.12 (propriétaire) — clé client `hotfix:rund_um_die_uhr_1215`. Fiche : docs/schalter/hotfix-rund-um-die-uhr-1215.md.
//  Capture du Wochenplan KW 51 : « le css est affreux même sur le desktop ». Une Baustelle « rund um die Uhr »
//  (MO–SO durchgehend) portait 19 étiquettes « ⚠ Mo Überlappung 07:00–18:00 … » dans son bandeau ; une Baustelle
//  avec des équipes parallèles en journée, la même liste.
//  LA RÈGLE (le hotfix 1121 le disait déjà : « deux équipes parallèles ne sont pas une Überlappung », mais il ne
//  l'appliquait qu'aux lignes SANS Nacht) : dans une ligne rund um die Uhr aussi, des équipes parallèles voulues
//  ne se chevauchent pas. Sont parallèles :
//    · deux Kästen de la MÊME Spur (F et F, T et T…) : la Spur est l'équipe de cette tranche, ses Kästen
//      sont ses équipes parallèles ; elle couvre l'union de leurs heures ;
//    · deux Kästen aux heures IDENTIQUES (même début, même fin), quelle que soit leur Spur.
//  Reste signalé : le chevauchement de deux tranches différentes (Früh qui déborde sur Spät, Nacht qui finit après
//  le début de la Früh du lendemain) et tout trou de couverture. Rien ne change pour une ligne sans Nacht (1121).
//  « On ne juge pas une couverture qu'on ne connaît pas » : comme avant, rien si moins de deux Kästen portent une heure.
//  AUS (absente, « aus », autre valeur, carte illisible) : `tagesDeckung` d'aujourd'hui, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { tagesDeckung as tagesDeckungHeute, intervall, hm } from "./schichtSpuren.js";
import { tagGeplant } from "./tagMarken.js";

export const HF_RUND_SCHALTER = "hotfix:rund_um_die_uhr_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function rundUmDieUhrAn() {
  try { return schalterAn(HF_RUND_SCHALTER) === true; } catch { return false; }
}

/** Les plages d'un jour, équipes parallèles fondues : une par Spur (union), puis les heures identiques une fois. */
export function tagesPlagen(week, kaesten, d) {
  const roh = (kaesten || []).map((k) => {
    const b = week && week.blocks && week.blocks[k.bi];
    const D = b && b.days && b.days[d];
    const iv = D && tagGeplant(D) ? intervall(D.uhrzeit) : null;
    return iv ? { a: iv[0], b: iv[1], spur: k.spur || "" } : null;
  }).filter(Boolean);
  const gruppen = new Map();
  for (const p of roh) {
    const key = p.spur ? `spur:${p.spur}` : `zeit:${p.a}-${p.b}`;
    if (!gruppen.has(key)) gruppen.set(key, []);
    gruppen.get(key).push([p.a, p.b]);
  }
  const plagen = [];
  for (const liste of gruppen.values()) {
    liste.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    let cur = null;
    for (const [a, b] of liste) {
      if (cur && a <= cur[1]) cur[1] = Math.max(cur[1], b);   // les équipes de la même Spur : l'union de leurs heures
      else { if (cur) plagen.push(cur); cur = [a, b]; }
    }
    if (cur) plagen.push(cur);
  }
  const eindeutig = [...new Map(plagen.map((p) => [`${p[0]}-${p[1]}`, p])).values()];   // heures identiques : une fois
  return { kaesten: roh.length, plagen: eindeutig.sort((x, y) => x[0] - y[0] || x[1] - y[1]) };
}

/** La couverture des 24 heures, équipes parallèles comprises (même contrat que `tagesDeckung`). */
export function tagesDeckungParallel(week, kaesten, d, { rund = (kaesten || []).some((k) => k.spur === "N") } = {}) {
  const { kaesten: n, plagen: iv } = tagesPlagen(week, kaesten, d);
  if (n < 2 || !iv.length) return [];
  const out = [];
  const start = iv[0][0];
  let ende = iv[0][1];
  for (let i = 1; i < iv.length; i++) {
    const [a, b] = iv[i];
    if (a > ende) out.push({ art: "luecke", von: hm(ende), bis: hm(a), minuten: a - ende });
    else if (a < ende) out.push({ art: "ueberlappung", von: hm(a), bis: hm(Math.min(ende, b)), minuten: Math.min(ende, b) - a });
    ende = Math.max(ende, b);
  }
  if (!rund) return out;
  const tagEnde = start + 1440;
  if (ende < tagEnde) out.push({ art: "luecke", von: hm(ende), bis: hm(tagEnde), minuten: tagEnde - ende });
  else if (ende > tagEnde) out.push({ art: "ueberlappung", von: hm(tagEnde), bis: hm(ende), minuten: ende - tagEnde });
  return out;
}

/** Ce qu'App.jsx appelle (même nom, même contrat) : AUS → la règle d'aujourd'hui ; AN → les équipes parallèles fondues. */
export function tagesDeckung(week, kaesten, d, opts) {
  return rundUmDieUhrAn() ? tagesDeckungParallel(week, kaesten, d, opts) : tagesDeckungHeute(week, kaesten, d, opts);
}

/** Le résumé : UN nombre, celui des Hinweise listés (chaque Lücke et chaque Überlappung d'un jour compte une fois). */
export function deckungZusammenfassung(deckung) {
  const tage = (deckung || []).filter((x) => x && Array.isArray(x.befund) && x.befund.length);
  let luecken = 0, ueberlappungen = 0;
  for (const x of tage) for (const f of x.befund) { if (f.art === "luecke") luecken++; else ueberlappungen++; }
  const n = luecken + ueberlappungen;
  return { n, luecken, ueberlappungen, tage: tage.length, text: n ? `${n} ${n === 1 ? "Hinweis" : "Hinweise"} zur 24-Std.-Abdeckung` : "" };
}

/**
 * Le saut vers une Baustelle (sommaire « Baustellen ▾ » du Wochenplan) : l'en-tête de la ligne s'arrête SOUS ce qui colle
 * en haut (barre des jours du téléphone, rangée des jours de la grille), jamais dessous. Sans DOM : rien.
 */
export function zuLinieFrei(el) {
  if (!el || typeof el.scrollIntoView !== "function") return;
  el.scrollIntoView({ block: "start", behavior: "instant" });
  try {
    const sichtbar = (e) => { const s = getComputedStyle(e); return s.display !== "none" && s.visibility !== "hidden" && s.position === "sticky"; };
    const plan = el.closest(".wm") || document;
    const hindernisse = [...plan.querySelectorAll(".wm-tage-leiste, .wm-kopfzeile")].filter(sichtbar);
    const kopf = el.getBoundingClientRect().top;
    const unten = hindernisse.reduce((m, e) => { const r = e.getBoundingClientRect(); return r.height > 0 ? Math.max(m, r.bottom) : m; }, -Infinity);
    if (!(unten > kopf)) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const delta = unten - kopf + 0.5 * rem;
    let sc = el.parentElement;
    while (sc && sc !== document.body) { const s = getComputedStyle(sc); if (/(auto|scroll)/.test(s.overflowY) && sc.scrollHeight > sc.clientHeight) break; sc = sc.parentElement; }
    if (sc && sc !== document.body) sc.scrollTop -= delta; else window.scrollBy(0, -delta);
  } catch { /* sans mise en page : le saut d'aujourd'hui suffit */ }
}
