// ============================================================
//  18.12.2026 · R7 (B) + (C) — DEUX ONGLETS, MÊME COMPTE, MÊME KASTEN : le juge (pur, sans navigateur).
//  Le script zwei-tabs.mjs joue les gestes à l'écran ; ici, ce qui est attendu et comment on le dit.
//
//  RÈGLE (COORD 18.12) : un seul effet ; l'autre onglet VOIT le conflit ; aucune perte silencieuse.
//  Un onglet dont le texte n'est pas sur le serveur DOIT porter un message (toast « Dieser Kasten wurde gerade
//  von jemand anderem geändert … NICHT gespeichert » de planung.js:491, ou la note du champ « Inzwischen von
//  jemand anderem geändert. Dein Text: … » de StabilesFeld.jsx). Sinon : STILLER VERLUST (rouge).
//  (C) un onglet fermé : avant l'envoi (frappe sans sortie du champ) et pendant l'envoi (requête partie) ;
//  le serveur continue seul ; on rouvre un onglet et on lit.
//  (C) RÈGLE ÉCRITE (COORD 18.12, 22:15) : un onglet fermé ne peut rien envoyer après coup ; ce qu'il a déposé
//  part au chargement suivant. Le contrôle de (C) se fait donc APRÈS la réouverture de l'onglet : on lit le
//  serveur, PUIS l'écran de l'onglet rouvert (zwei-tabs.mjs).
//  ①② (COORD 18.12, 22:02) : le panneau de la fusion (« Gleichzeitige Änderungen im Plan … Jemand anderes hat
//  dieselbe Stelle geändert … Meine behalten ») est un message : ses 3 motifs sont reconnus (MELDUNG).
// ============================================================

/** La semaine de test : 2031, jamais une semaine réelle. Tag au format de l'app (lundi local 06.01.2031). */
export const TEST_TAG = "06.01-12.01.31";
export const TEST_MONTAG = "2031-01-05T23:00:00.000Z";
export const TITEL = Object.freeze(["R7 Kasten A", "R7 Kasten B"]);
const LEER7 = () => [null, null, null, null, null, null, null];
const kasten = (titel) => ({ t: [titel, "", "", "", "", "", ""], d: LEER7(), p: [], m: [] });
/** La semaine de test dans la forme compacte de plan_woche_lesen / plan_woche_schreiben. */
export const testWoche = () => ({ tag: TEST_TAG, monday: TEST_MONTAG, blocks: TITEL.map(kasten) });
/** Les titres des Kästen d'une semaine lue (forme compacte). */
export const titelVon = (woche) => (woche && Array.isArray(woche.blocks) ? woche.blocks.map((b) => (b && Array.isArray(b.t) ? b.t[0] : null)) : []);
/** La semaine lue, remise aux titres de départ (les Kästen 0 et 1 seulement). */
export function zurueckgesetzt(woche) {
  const w = JSON.parse(JSON.stringify(woche));
  TITEL.forEach((t, i) => { if (w.blocks[i]) w.blocks[i].t[0] = t; else w.blocks[i] = kasten(t); });
  return w;
}

/** Les messages qui DISENT un refus ou un conflit (toast de planung.js, note de StabilesFeld). */
export const MELDUNG = /jemand anderem geändert|NICHT gespeichert|bitte erneut|Woche wurde gerade geändert|Meinen Text behalten|dieselbe Stelle geändert|Meine behalten|Gleichzeitig geändert/i;   // ROUGES R7-FIX (accord COORD 22:02) : les 3 derniers motifs
export const istMeldung = (t) => MELDUNG.test(String(t || ""));

/** Le code JS posé avant tout script de la page : chaque message de conflit qui APPARAÎT est noté (texte, instant). */
export const SONDE = `(() => {
  const M = window.__r7tabs = { meldungen: [] }; const RE = ${MELDUNG.toString()};
  const sehen = (n) => { if (!n || n.nodeType !== 1 || n.closest("style,script,noscript,template,head")) return;
    const t = (n.innerText || n.textContent || "").trim(); if (!t || t.length > 600 || !RE.test(t)) return;
    if (!M.meldungen.some((x) => x.t === t.slice(0, 300))) M.meldungen.push({ t: t.slice(0, 300), ms: Math.round(performance.now()) }); };
  const los = () => new MutationObserver((l) => { for (const r of l) { for (const n of r.addedNodes) sehen(n.nodeType === 1 ? n : n.parentElement); if (r.type === "characterData") sehen(r.target.parentElement); } })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  if (document.documentElement) los(); else document.addEventListener("DOMContentLoaded", los);
})();`;

/** Les cas joués (ordre du rapport). */
export const FAELLE = Object.freeze([
  { id: "gleiches-feld", cas: "B · même Kasten, même champ : A enregistre pendant que B tape (B a l'écran d'avant)", kaesten: [0, 0] },
  { id: "gleichzeitig", cas: "B · même Kasten, même champ : A et B quittent le champ au même instant", kaesten: [0, 0] },
  { id: "getrennt", cas: "B · même semaine, Kästen différents : les deux textes doivent rester", kaesten: [0, 1] },
  { id: "zu-vor-senden", cas: "C · onglet fermé AVANT l'envoi (frappe, pas de sortie du champ), puis rouvert", kaesten: [0] },
  { id: "zu-im-flug", cas: "C · onglet fermé PENDANT l'envoi (requête partie), le serveur finit seul, puis rouvert", kaesten: [0] },
]);

/**
 * Le verdict d'un cas.
 * @param {object} e  { id, server: [titres], tabs: [{ name, kasten, text, meldungen: [..], sichtbar }], wiederOffen?: { sichtbar } }
 * @returns {{ id, ok, stufe: "gruen"|"gelb"|"rot", befund }}
 */
export function urteilFall(e) {
  const r = (ok, stufe, befund) => ({ id: e.id, ok, stufe, befund });
  if (!e || !Array.isArray(e.server)) return r(false, "rot", "nicht gemessen (Server nicht gelesen)");
  const tabs = e.tabs || [];
  if (!tabs.length || tabs.some((t) => t.text == null)) return r(false, "rot", "nicht gemessen (kein Tab hat getippt)");
  const aufServer = (t) => e.server[t.kasten] === t.text;
  const sagt = (t) => (t.meldungen || []).some(istMeldung);
  if (e.id === "getrennt") {
    const fehlt = tabs.filter((t) => !aufServer(t));
    if (!fehlt.length) return r(true, "gruen", "Beide Texte stehen auf dem Server (zwei Kästen, kein Verlust).");
    if (fehlt.every(sagt)) return r(false, "gelb", `Abgelehnt mit Hinweis (${fehlt.map((t) => t.name).join(", ")}) — kein stiller Verlust, aber die Zusammenführung hätte beide behalten sollen.`);
    return r(false, "rot", `STILLER VERLUST: ${fehlt.filter((t) => !sagt(t)).map((t) => t.name).join(", ")} — Text weder auf dem Server noch eine Meldung.`);
  }
  if (e.id === "zu-vor-senden" || e.id === "zu-im-flug") {
    const t = tabs[0];
    const wieder = e.wiederOffen && e.wiederOffen.sichtbar;
    if (aufServer(t) && wieder === t.text) return r(true, "gruen", "Gespeichert; das neu geöffnete Tab zeigt den Text.");
    if (aufServer(t)) return r(false, "gelb", `Auf dem Server, aber das neu geöffnete Tab zeigt „${wieder ?? "nichts"}“.`);
    if (e.id === "zu-vor-senden" && wieder === t.text) return r(false, "gelb", "Nur lokal gehalten (Entwurf im Browser), nicht auf dem Server.");
    return r(false, "rot", `VERLOREN: Tab geschlossen ${e.id === "zu-im-flug" ? "während des Sendens" : "vor dem Senden"} — Text weder auf dem Server noch im neuen Tab, keine Meldung möglich.`);
  }
  // gleiches-feld / gleichzeitig : un seul effet, le perdant voit le conflit.
  const kasten = tabs[0].kasten;
  const gewinner = tabs.filter(aufServer);
  if (gewinner.length === 0) {
    const fremd = e.server[kasten];
    if (tabs.every(sagt)) return r(false, "gelb", `Beide abgelehnt mit Hinweis; Server: „${fremd}“.`);
    return r(false, "rot", `STILLER VERLUST: Server „${fremd}“ — kein Tab-Text, ${tabs.filter((t) => !sagt(t)).map((t) => t.name).join(", ")} ohne Meldung.`);
  }
  const verlierer = tabs.filter((t) => !aufServer(t));
  const still = verlierer.filter((t) => !sagt(t));
  if (still.length) return r(false, "rot", `STILLER VERLUST: ${still.map((t) => t.name).join(", ")} — Text „${still[0].text}“ nicht gespeichert, keine Meldung (Server: „${e.server[kasten]}“).`);
  return r(true, "gruen", `Ein Effekt (${gewinner.map((t) => t.name).join(", ")}); ${verlierer.map((t) => t.name).join(", ")} sieht den Konflikt.`);
}

/** Tout vert ? « nicht gemessen » n'est jamais vert ; un cas manquant non plus. */
export function urteil(urteile) {
  const da = new Map((urteile || []).map((u) => [u.id, u]));
  const fehlend = FAELLE.filter((f) => !da.has(f.id)).map((f) => f.id);
  return { gruen: !fehlend.length && FAELLE.every((f) => da.get(f.id).ok), fehlend };
}

/** Le tableau du rapport (allemand, à l'écran et dans rapport.md). */
export function tabelle(urteile) {
  const zeichen = { gruen: "✅", gelb: "🟡", rot: "❌" };
  const z = FAELLE.map((f) => { const u = (urteile || []).find((x) => x.id === f.id); return `| ${f.id} | ${f.cas} | ${u ? zeichen[u.stufe] : "—"} | ${u ? u.befund : "nicht gemessen"} |`; });
  return ["| Fall | Was | Urteil | Befund |", "|---|---|---|---|", ...z].join("\n");
}
