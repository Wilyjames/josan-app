// ============================================================
//  PLANSPIEL · « IM TEAM ZEIGEN » (C2-KONZEPT-RECHTE, 22.12.2026, AU-8.9). Clé planspiel:team_ansicht_1222, chargé clé AN seulement.
//  Un bouton dans la barre de la ville. Pressé : plein écran, et chaque texte, bulle et étiquette de la page passe par le masque
//  (teamMaske1222.js) AVANT d'être peint — aussi ce qui s'ouvre après, dans un bâtiment, une réponse de Josan ou « Wenn? ».
//  La vue ne s'arrête que par « Beenden » : quitter le plein écran (Échap) ou recharger la page ne montre aucun nom.
//  Les noms viennent des Stammdaten et du Wochenplan que la ville a lus. Pas lus → la vue ne s'ouvre pas, et le dit.
//  Rien n'est écrit : ni dans les données, ni sur le serveur. À la fin, chaque texte redevient ce qu'il était.
// ============================================================
import { maskeBauen } from "./teamMaske1222.js";
import { innenBaustellen, innenStammdatenLesen } from "../../innen.js";

const MERK = "josan:v2:team-ansicht-1222", LABELS = ["aria-label", "title", "alt", "placeholder", "aria-description"], NIE = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA"]);
const L = "div.ta-leiste.ta-leiste.ta-leiste";
const CSS = `${L}{position:fixed;z-index:2147483000;right:4.75rem;bottom:.5rem;display:flex;align-items:center;gap:.5rem;max-width:calc(100vw - 5.25rem);box-sizing:border-box;padding:.25rem;border:1px solid #3A6280;border-radius:.75rem;background:#0E1C28;color:#E8F0F6;font-size:.875rem;line-height:1.4}
${L} button{min-height:2.75rem;min-width:2.75rem;margin:0;padding:0 .875rem;border:1px solid #3A6280;border-radius:.5rem;background:transparent;color:inherit;font-size:.875rem;font-weight:600;cursor:pointer}
${L} button[aria-pressed="true"]{background:#1F4A66}${L} button[aria-pressed="false"]{border-style:dashed}${L} button:focus-visible{outline:.125rem solid #7FD4FF;outline-offset:.125rem}
${L}[role="alert"]{border-color:#E0A33A}
${L}[role="alert"]{padding:.375rem .75rem}
${L} .ta-wahl{position:absolute;right:0;bottom:calc(100% + .375rem);display:grid;gap:.375rem;min-width:100%;box-sizing:border-box;padding:.75rem;border:1px solid #3A6280;border-radius:.75rem;background:#0E1C28}${L} .ta-wahl[hidden]{display:none}
html[data-team-ansicht] .ps1215 img,html[data-team-ansicht] .ps1215 video{filter:blur(1rem)}
.pl-werk button.ta-knopf{display:inline-flex;align-items:center;gap:.5rem}.pl-werk .ta-knopf span{display:none}@media (min-width:80rem){.pl-werk .ta-knopf span{display:inline}}`;

/** Le plan et le carnet déjà lus → les noms à masquer ; null = pas lus (la vue reste fermée). */
export async function namenLesen(app, { lesen = innenStammdatenLesen } = {}) {
  const st = await lesen().catch(() => null), l = (app && app._q && app._q.leitstand) || {}, weeks = Array.isArray(l.weeks) ? l.weeks : null;
  if (!st || !Array.isArray(st.mitarbeiter) || !Array.isArray(st.carnet)) return null;
  const personen = new Set(st.mitarbeiter.map((m) => m.name)), kunden = new Set();
  const lauf = (x, tief = 0) => { if (!x || typeof x !== "object" || tief > 8) return; if (Array.isArray(x)) { for (const y of x) lauf(y, tief + 1); return; } for (const [k, v] of Object.entries(x)) { if (typeof v === "string") { if (k === "name" || k === "fahrer" || k === "fahrerName") personen.add(v); else if (k === "kunde") kunden.add(v); } else lauf(v, tief + 1); } };
  for (const w of weeks || []) lauf(w && w.blocks);
  for (const p of Array.isArray(l.projekte) ? l.projekte : []) if (p && typeof p.kunde === "string") kunden.add(p.kunde);
  if (app && app.name) personen.add(app.name);
  const baustellen = (innenBaustellen({ carnet: st.carnet, weeks, projekte: Array.isArray(l.projekte) ? l.projekte : null }) || []).map((b) => b.name);
  return { personen: [...personen], baustellen, kunden: [...kunden] };
}

/** Le masque posé sur une page ; `beenden()` rend chaque texte. `wurzel` = body. */
export function maskeLegen(wurzel, maske, wahl) {
  const texte = new Map(), etiketten = new Map(), doc = wurzel.ownerDocument, W = doc.defaultView;
  const frei = (e) => !e || NIE.has(e.tagName) || (e.closest && e.closest("[data-ta-leiste]"));
  const knoten = (t) => { if (frei(t.parentElement)) return; const m = texte.get(t), roh = m && m.nach === t.nodeValue ? m.roh : t.nodeValue, nach = maske.text(roh, wahl()); if (nach !== roh || m) texte.set(t, { roh, nach }); if (t.nodeValue !== nach) t.nodeValue = nach; };
  const etikett = (e) => { if (frei(e)) return; for (const a of LABELS) { const v = e.getAttribute(a); if (v == null) continue; const E = etiketten.get(e) || {}, m = E[a], roh = m && m.nach === v ? m.roh : v, nach = maske.text(roh, wahl()); if (nach !== roh || m) { E[a] = { roh, nach }; etiketten.set(e, E); } if (v !== nach) e.setAttribute(a, nach); } };
  // un nom coupé sur deux lignes d'un dessin (tspan) : la première ligne porte le masque, les autres se taisent
  const zeilen = (e) => { const t = e.closest && e.closest("text"); if (!t) return; const k = [...t.querySelectorAll("tspan")].map((x) => x.firstChild).filter((x) => x && x.nodeType === 3); if (k.length < 2) return;
    const roh = k.map((x) => { const m = texte.get(x); return m && m.nach === x.nodeValue ? m.roh : x.nodeValue; }), einzeln = roh.map((r) => maske.text(r, wahl())).join(" ");
    for (const naht of [" ", ""]) { const ganz = roh.map((r) => r.trim()).join(naht).replace(naht ? /$^/ : /-(?=\p{Ll})/gu, ""), nach = maske.text(ganz, wahl()); if (nach !== ganz && einzeln === roh.join(" ")) { k.forEach((x, i) => { const n = i ? "" : nach; texte.set(x, { roh: roh[i], nach: n }); if (x.nodeValue !== n) x.nodeValue = n; }); return; } } };
  const alles = (n) => { if (n.nodeType === 3) { knoten(n); if (n.parentElement) zeilen(n.parentElement); return; } if (n.nodeType !== 1 || frei(n)) return; etikett(n);
    const l = doc.createTreeWalker(n, 5); let x; while ((x = l.nextNode())) { if (x.nodeType === 3) knoten(x); else etikett(x); }
    if (n.closest("text")) zeilen(n); for (const t of n.querySelectorAll("text")) zeilen(t); };
  const wache = new W.MutationObserver((M) => { for (const m of M) { if (m.type === "childList") m.addedNodes.forEach(alles); else if (m.type === "characterData") { const x = texte.get(m.target); if (!x || x.nach !== m.target.nodeValue) alles(m.target); } else etikett(m.target); } wache.takeRecords().forEach((m) => { if (m.type === "childList") m.addedNodes.forEach(alles); }); });
  alles(wurzel); const titel = doc.title; doc.title = maske.text(titel, wahl());
  wache.observe(wurzel, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: LABELS });
  return {
    neu: () => { for (const [t, m] of texte) if (t.nodeValue === m.nach) t.nodeValue = m.roh; texte.clear(); for (const [e, E] of etiketten) for (const [a, m] of Object.entries(E)) if (e.getAttribute(a) === m.nach) e.setAttribute(a, m.roh); etiketten.clear(); alles(wurzel); wache.takeRecords(); },
    beenden: () => { wache.disconnect(); for (const [t, m] of texte) if (t.nodeValue === m.nach) t.nodeValue = m.roh; for (const [e, E] of etiketten) for (const [a, m] of Object.entries(E)) if (e.getAttribute(a) === m.nach) e.setAttribute(a, m.roh); doc.title = titel; },
  };
}

let OFFEN = null;
const merken = (an) => { try { if (an) sessionStorage.setItem(MERK, "1"); else sessionStorage.removeItem(MERK); } catch { /* la vue marche sans */ } };
const gemerkt = () => { try { return sessionStorage.getItem(MERK) === "1"; } catch { return false; } };
export const teamOffen = () => !!OFFEN;

const leisteBauen = (doc) => { const l = doc.createElement("div"); l.className = "ta-leiste"; l.setAttribute("data-ta-leiste", ""); return l; };
/** Dans le plein écran, la barre doit être DANS l'élément montré. */
const ort = (doc) => doc.fullscreenElement || doc.body;

function melden(doc, text) { const l = leisteBauen(doc); l.setAttribute("role", "alert"); l.append(text); const b = doc.createElement("button"); b.type = "button"; b.textContent = "Schließen"; b.onclick = () => l.remove(); l.append(b); ort(doc).append(l); }

export async function teamStarten(app, { doc = document, lesen, voll = true } = {}) {
  if (OFFEN) return OFFEN;
  const N = await namenLesen(app, lesen ? { lesen } : {});
  if (!N) { merken(false); melden(doc, "Die Namen sind nicht gelesen. Ohne sie kann nichts verdeckt werden, die Team-Ansicht bleibt zu."); return null; }
  const w = { namen: true, orte: true }, maske = maskeBauen(N), lage = maskeLegen(doc.body, maske, () => w), leiste = leisteBauen(doc);
  leiste.setAttribute("role", "region"); leiste.setAttribute("aria-label", "Team-Ansicht");
  const knopfBauen = (text, wo = leiste) => { const b = doc.createElement("button"); b.type = "button"; b.textContent = text; wo.append(b); return b; };
  const wahl = doc.createElement("div"); wahl.className = "ta-wahl"; wahl.id = "ta-wahl"; wahl.hidden = true; leiste.append(wahl);
  for (const [k, wort] of [["orte", "Baustellen verdeckt"], ["namen", "Namen verdeckt"]]) { const b = knopfBauen(wort, wahl); b.setAttribute("aria-pressed", "true"); b.setAttribute("data-ta-wahl", k); b.onclick = () => { w[k] = !w[k]; b.setAttribute("aria-pressed", String(w[k])); b.textContent = w[k] ? wort : wort.replace("verdeckt", "sichtbar"); lage.neu(); }; }
  const g = doc.createElement("span"); g.textContent = "Gründe: immer verdeckt"; wahl.append(g);
  const auf = knopfBauen("Verdeckt"); auf.setAttribute("aria-expanded", "false"); auf.setAttribute("aria-controls", "ta-wahl"); auf.setAttribute("data-ta-auf", ""); auf.onclick = () => { wahl.hidden = !wahl.hidden; auf.setAttribute("aria-expanded", String(!wahl.hidden)); };
  const ende = knopfBauen("Beenden"); ende.setAttribute("data-ta-ende", "");
  const setzen = () => ort(doc).append(leiste); setzen(); doc.addEventListener("fullscreenchange", setzen); doc.documentElement.setAttribute("data-team-ansicht", ""); merken(true);
  const knopf = doc.querySelector("[data-ta-knopf]"); if (knopf) knopf.setAttribute("aria-pressed", "true");
  const vollKnopf = () => doc.querySelector(".ps1215 .pl-wk.voll"), istVoll = () => !!doc.querySelector(".ps1215 .pl-voll,.ps1215.pl-voll"), vorher = istVoll();
  OFFEN = { wahl: w, beenden() { doc.removeEventListener("fullscreenchange", setzen); leiste.remove(); lage.beenden(); doc.documentElement.removeAttribute("data-team-ansicht"); OFFEN = null; merken(false); const k = doc.querySelector("[data-ta-knopf]"); if (k) { k.setAttribute("aria-pressed", "false"); k.focus(); } if (voll && !vorher && istVoll() && vollKnopf()) vollKnopf().click(); } };
  ende.onclick = () => OFFEN && OFFEN.beenden();
  if (voll && !vorher && vollKnopf()) vollKnopf().click();
  return OFFEN;
}

/** Pose le bouton dans la barre de la ville ; idempotent (la ville relit ses données souvent). */
export function teamAnlegen(app, { doc = document } = {}) {
  if (!doc.getElementById("ta-css")) { const s = doc.createElement("style"); s.id = "ta-css"; s.textContent = CSS; doc.head.append(s); }
  const werk = doc.querySelector(".ps1215 .pl-werk"); if (!werk) return null;
  let b = werk.querySelector("[data-ta-knopf]");
  if (!b) {
    b = doc.createElement("button"); b.type = "button"; b.className = "pl-wk ta-knopf"; b.setAttribute("data-ta-knopf", ""); b.setAttribute("aria-label", "Im Team zeigen: Baustellen, Namen und Gründe verdeckt"); b.title = "Im Team zeigen: Baustellen, Namen und Gründe verdeckt";
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18v12H3zM8 20h8M12 16v4M8 10h8"/></svg><span>Im Team zeigen</span>';
    b.onclick = () => { if (OFFEN) OFFEN.beenden(); else teamStarten(b._app, { doc }); }; werk.append(b);
  }
  b._app = app; b.setAttribute("aria-pressed", String(!!OFFEN));
  if (gemerkt() && !OFFEN) teamStarten(app, { doc, voll: false });
  return b;
}
