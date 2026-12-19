// ============================================================
//  18.12.2026 · AUDIT-16 (G6 / « concurrence prouvée pour le Wochenplan seulement ») — DEUX ONGLETS SUR LES AUTRES
//  ÉCRANS QUI ÉCRIVENT (Fuhrpark, Material) : le juge, pur. Le script zwei-tabs-schirme.mjs joue les gestes.
//  VÉRITÉ = un onglet ouvert APRÈS les gestes (ce que verra le prochain utilisateur), quelle que soit la source
//  (app_state ou tables) : même jugement à sec et sur staging.
//  RÈGLE (même que R7 B) : un seul effet ; l'autre onglet VOIT le conflit ; aucune perte silencieuse.
//  Messages reconnus : ceux de la couche d'écriture (storage.js « Kollision … nichts wurde überschrieben »), du
//  Wochenplan (planung.js, PlanKonflikte « Gleichzeitige Änderungen … Meine behalten ») et des champs (StabilesFeld).
// ============================================================

export const MELDUNG = /Bett \S+ ×\d|jemand anderem geändert|NICHT gespeichert|nichts wurde überschrieben|Kollision|Gleichzeitige Änderungen|Meine behalten|Meinen Text behalten|bitte erneut|erneut eintragen|Woche wurde gerade geändert|inzwischen geändert|bitte neu öffnen|Kein freier Platz|Sitzt schon|auf einem anderen Gerät|nichts wurde geändert|bereits bearbeitet/i;
export const istMeldung = (t) => MELDUNG.test(String(t || ""));
/** L'avertissement du lit pris (logic.js bettKonfliktSatz « ⚠ Bett B1 ×2 · … », la puce « ⚠ 1 doppelt »). */
export const WARNUNG_BETT = /Bett \S+ ×\d|⚠ \d+ doppelt|Bett doppelt/;

/** La sonde (avant tout script) : chaque message de conflit qui APPARAÎT est noté. */
export const SONDE = `(() => {
  const M = window.__r7tabs = { meldungen: [] }; const RE = ${MELDUNG.toString()};
  const sehen = (n) => { if (!n || n.nodeType !== 1 || n.closest("style,script,noscript,template,head")) return;
    const t = (n.innerText || n.textContent || "").trim(); if (!t || t.length > 600 || !RE.test(t)) return;
    if (!M.meldungen.some((x) => x.t === t.slice(0, 300))) M.meldungen.push({ t: t.slice(0, 300), ms: Math.round(performance.now()) }); };
  const los = () => new MutationObserver((l) => { for (const r of l) { for (const n of r.addedNodes) sehen(n.nodeType === 1 ? n : n.parentElement); if (r.type === "characterData") sehen(r.target.parentElement); } })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  if (document.documentElement) los(); else document.addEventListener("DOMContentLoaded", los);
})();`;

/** Les cas (ordre du rapport). `art` : « gleich » = même champ d'un même objet ; « getrennt » = deux ajouts distincts. */
export const FAELLE = Object.freeze([
  { id: "fuhrpark-verbrauch", schirm: "Fuhrpark › Fahrzeugliste", art: "gleich", cas: "même réglage (Auto l/100 km) : A enregistre, puis B qui avait l'écran d'avant" },
  { id: "fuhrpark-zwei-fahrzeuge", schirm: "Fuhrpark › Fahrzeugliste", art: "getrennt", cas: "deux Fahrzeuge ajoutés, un par onglet, sur la même liste" },
  { id: "fuhrpark-gleiches-fahrzeug", schirm: "Fuhrpark › Fahrzeugliste", art: "gleich", cas: "le même Fahrzeug renommé (Kennzeichen) : A enregistre, puis B qui avait l'écran d'avant" },
  { id: "material-zwei-artikel", schirm: "Material › Lager & Bestand", art: "getrennt", cas: "deux Artikel ajoutés, un par onglet, sur le même lager" },
  { id: "unterkunft-zwei-haeuser", schirm: "Unterkunft › Unterkünfte", art: "getrennt", cas: "deux Unterkünfte ajoutées, une par onglet" },
  { id: "unterkunft-gleiches-haus", schirm: "Unterkunft › Unterkünfte", art: "gleich", cas: "la même maison renommée : A enregistre, puis B qui avait l'écran d'avant" },
  { id: "unterkunft-gleiches-bett", schirm: "Unterkunft › Unterkünfte", art: "bett", cas: "le même lit B1 donné à deux personnes, une par onglet (règle 15 : écrit, mais AVERTI)" },
  { id: "material-gleicher-standort", schirm: "Material › Lager & Bestand", art: "gleich", cas: "Lagerort : le « Standort im Lager » du même Artikel, A puis B qui avait l'écran d'avant" },
  { id: "fahrgemeinschaft-gleicher-platz", schirm: "Fahrgemeinschaften › Fahrten", art: "platz", cas: "une Fahrt à 1 place : deux personnes montent, une par onglet (B avait « noch niemand »)" },
  { id: "antrag-doppelt-entschieden", schirm: "Kommunikation › Anträge", art: "gleich", cas: "la même demande d'absence : A genehmigt, puis B (écran d'avant) lehnt ab — la première décision fait foi (seule la décision est lue, jamais le motif)" },
  { id: "kraftstoff-gleiche-anfrage", schirm: "Kraftstoff › Anfragen", art: "gleich", cas: "la même Tankanfrage (même carte, même jour) : A nimmt an & sendet, puis B (écran d'avant) lehnt ab" },
  { id: "material-gleicher-artikel", schirm: "Material › Lager & Bestand", art: "gleich", cas: "le même Artikel renommé : A enregistre, puis B qui avait l'écran d'avant" },
]);

/**
 * @param e { id, art, tabs: [{ name, text, meldungen }], danach: { sichtbar: [texte], wert?: string } }
 *   gleich   : danach.wert = la valeur que montre l'onglet rouvert ;
 *   getrennt : danach.sichtbar = les marqueurs présents dans l'onglet rouvert.
 */
export function urteilFall(e) {
  const r = (ok, stufe, befund) => ({ id: e && e.id, ok, stufe, befund });
  if (!e || !e.danach) return r(false, "rot", `nicht gemessen${e && e.fehler ? ` (${e.fehler})` : ""}`);
  const tabs = e.tabs || [];
  if (!tabs.length || tabs.some((t) => !t.text)) return r(false, "rot", "nicht gemessen (kein Tab hat geschrieben)");
  const sagt = (t) => (t.meldungen || []).some(istMeldung);
  if (e.art === "bett") {   // règle 15 (UnterkunftHaeuser.jsx l. 780) : un lit pris n'est pas refusé — les deux séjours restent, le second est AVERTI
    const da = new Set(e.danach.sichtbar || []);
    const fehlt = tabs.filter((t) => !da.has(t.text));
    const gewarnt = (t) => (t.meldungen || []).some((m) => WARNUNG_BETT.test(m));
    if (fehlt.length) return fehlt.every(sagt) ? r(false, "gelb", `Abgelehnt mit Hinweis (${fehlt.map((t) => t.name).join(", ")}).`)
      : r(false, "rot", `STILLER VERLUST: ${fehlt.filter((t) => !sagt(t)).map((t) => `${t.name} „${t.text}“`).join(", ")} — Aufenthalt weder gespeichert noch gemeldet.`);
    if (tabs.slice(1).some(gewarnt)) return r(true, "gruen", "Beide Aufenthalte stehen; das zweite Tab wird gewarnt (Bett doppelt) — Regel 15.");
    if (e.danach.doppeltSichtbar) return r(false, "gelb", "Beide Aufenthalte stehen, „doppelt“ ist danach sichtbar — aber das zweite Tab wurde beim Einquartieren NICHT gewarnt.");
    return r(false, "rot", "STILLE DOPPELBELEGUNG: dasselbe Bett zweimal, keine Warnung, nichts sichtbar.");
  }
  if (e.art === "platz") {   // une place : une seule personne monte ; l'autre est REFUSÉE avec un mot (« Kein freier Platz », Kollision)
    const da = tabs.filter((t) => (e.danach.sichtbar || []).includes(t.text));
    const max = Number(e.danach.plaetze) || 1;
    if (da.length > max) return r(false, "rot", `ÜBERBUCHT: ${da.length} Personen auf ${max} Platz (${da.map((t) => `${t.name} „${t.text}“`).join(", ")}) — keiner wurde abgewiesen.`);
    const raus = tabs.filter((t) => !da.includes(t));
    const still = raus.filter((t) => !sagt(t));
    if (!da.length) return still.length ? r(false, "rot", `STILLER VERLUST: niemand sitzt im Auto; ${still.map((t) => t.name).join(", ")} ohne Meldung.`) : r(false, "gelb", "Beide abgewiesen mit Hinweis — der Platz bleibt leer.");
    if (still.length) return r(false, "rot", `STILLER VERLUST: ${still.map((t) => `${t.name} „${t.text}“`).join(", ")} — weder im Auto noch gemeldet.`);
    return r(true, "gruen", `Ein Platz, eine Person (${da[0].name}); ${raus.map((t) => t.name).join(", ")} abgewiesen mit Hinweis.`);
  }
  if (e.art === "getrennt") {
    const da = new Set(e.danach.sichtbar || []);
    const fehlt = tabs.filter((t) => !da.has(t.text));
    if (!fehlt.length) return r(true, "gruen", "Beide Einträge stehen im neu geöffneten Tab (kein Verlust).");
    if (fehlt.every(sagt)) return r(false, "gelb", `Abgelehnt mit Hinweis (${fehlt.map((t) => t.name).join(", ")}) — kein stiller Verlust, aber beide hätten bleiben sollen.`);
    return r(false, "rot", `STILLER VERLUST: ${fehlt.filter((t) => !sagt(t)).map((t) => `${t.name} „${t.text}“`).join(", ")} — weder gespeichert noch gemeldet.`);
  }
  if (Array.isArray(e.danach.sichtbar) && !e.danach.sichtbar.length && tabs.every((t) => t.formularOffen === true))   // aucun onglet n'a enregistré : le GESTE a échoué (ex. maison à 0 Plätze refusée), pas l'app
    return r(false, "rot", "nicht gemessen (in keinem Tab gespeichert — Formular überall offen: Geste prüfen)");
  if (Array.isArray(e.danach.sichtbar)) {   // objet renommé : la valeur gardée = le nom visible ; deux noms = l'objet a été DOUBLÉ
    const da = tabs.filter((t) => e.danach.sichtbar.includes(t.text));
    if (da.length > 1) return r(false, "rot", `DOPPELT: aus einem Eintrag wurden zwei (${da.map((t) => `„${t.text}“`).join(" und ")}).`);
    e = { ...e, danach: { wert: da.length ? da[0].text : (e.danach.sichtbar.length ? null : null) } };
  }
  const norm = (x) => String(x).trim().replace(/^(-?\d+),(\d+)$/, "$1.$2");   // l'écran montre « 9,4 » pour 9.4 (format allemand)
  const wert = e.danach.wert == null ? null : String(e.danach.wert);
  const gewinner = tabs.filter((t) => wert != null && norm(t.text) === norm(wert));
  const verlierer = tabs.filter((t) => !gewinner.includes(t));
  if (!gewinner.length) {
    if (tabs.every(sagt)) return r(false, "gelb", `Beide abgelehnt mit Hinweis; gespeichert: „${wert}“.`);
    return r(false, "rot", `STILLER VERLUST: gespeichert „${wert}“ — kein Tab-Wert, ${tabs.filter((t) => !sagt(t)).map((t) => t.name).join(", ")} ohne Meldung.`);
  }
  const still = verlierer.filter((t) => !sagt(t));
  const haengt = still.filter((t) => t.formularOffen === true);   // l'enregistrement n'a rien fait : le formulaire garde le texte, sans un mot
  if (still.length && haengt.length === still.length) return r(false, "gelb", `OHNE WIRKUNG, OHNE HINWEIS: ${haengt.map((t) => t.name).join(", ")} — „Speichern“ lässt das Formular mit „${haengt[0].text}“ offen, nichts gespeichert, keine Meldung (gespeichert: „${wert}“).`);
  if (still.length) return r(false, "rot", `STILLER VERLUST: ${still.map((t) => t.name).join(", ")} — „${still[0].text}“ überschrieben/verworfen ohne Meldung (gespeichert: „${wert}“).`);
  return r(true, "gruen", `Ein Effekt (${gewinner.map((t) => t.name).join(", ")})${verlierer.length ? `; ${verlierer.map((t) => t.name).join(", ")} sieht den Konflikt` : ""}.`);
}

export function urteil(urteile, gewaehlt = FAELLE.map((f) => f.id)) {
  const da = new Map((urteile || []).map((u) => [u.id, u]));
  const fehlend = gewaehlt.filter((id) => !da.has(id));
  return { gruen: !fehlend.length && gewaehlt.every((id) => da.get(id).ok), fehlend };
}

export function tabelle(urteile) {
  const z = { gruen: "✅", gelb: "🟡", rot: "❌" };
  return ["| Fall | Schirm | Was | Urteil | Befund |", "|---|---|---|---|---|",
    ...FAELLE.map((f) => { const u = (urteile || []).find((x) => x.id === f.id); return `| ${f.id} | ${f.schirm} | ${f.cas} | ${u ? z[u.stufe] : "—"} | ${u ? u.befund : "nicht gemessen"} |`; })].join("\n");
}
