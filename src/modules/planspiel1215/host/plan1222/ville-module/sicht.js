// ============================================================
//  PLANSPIEL 1222 · ville-module/ — UN MODULE DE L'APP, VU DANS LA VILLE (commun à K1, K2 et K3 ; pur : ni DOM, ni lecture, ni horloge).
//  Concept V1 ch. 6 : « Aucun module ne reste en dehors. Pour chacun, voici ce que le Zwilling y fait. » La règle de chaque module est
//  celle que l'app applique déjà (src/modules/zwillingRegler/verhalten/*.js, xxxBefund) ; ici, son résultat devient une rue :
//     Gelesen → Geprüft → les cas arrêtés devant la barrière → ce qui passe → Nächster Schritt.
//  Un module (la forme que chaque paquet inscrit, lauf.js#moduleEintragen) :
//    { id, name, haus, orte: [ids de la ville], ansicht (la vue à ouvrir), rechte: [vues dont une suffit], tut (une phrase),
//      quellen: [[clé de quellen.js, mot allemand]], personen (true : les cas nomment une personne),
//      rechne: async (gelesen, ctx) => Befund }
//    ou, à la place de quellen + rechne : lesen({ basis, app, rechte, profil, heute }) → données | null (ou lève), befund(données) → Befund.
//    Facultatif : ansichten (une suffit), schwer (lu à l'ouverture du lieu seulement), wege [{ was, ansicht }] (ce que Josan fait dans
//    l'écran au moment d'un geste) ; Befund.pruefungen [{ name, ergebnis, ton }] ; zeile.gruppe (la règle qui l'a trouvée) ; Befund.ungemessen (rien trouvé parce que non mesurable : ni vert, ni « alles frei »).
//  Befund = { titel, sub, zahlen: [{ n, text, ton }], zeilen: [{ key, tag, klein, wer, was, grund, warum[], ton }], ruhig, ruhigText }.
//  Une source non lue → « nicht gelesen » (jamais 0) ; pas le droit → le module le dit, aucun nombre.
// ============================================================
export const NG = "nicht gelesen";
export const TON = Object.freeze({ rot: "gefahr", orange: "warn", info: "neutral", ok: "ok" });
const RANG = { rot: 0, orange: 1, info: 2, ok: 3 };
/** Ce qui est arrêté devant la barrière ; le reste (info, ok) est passé. */
export const HAELT = Object.freeze(["rot", "orange"]);

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const tonVon = (z) => (Object.prototype.hasOwnProperty.call(RANG, z.ton) ? z.ton : "orange");

/** Une ligne du Befund → un objet de la rue. Sans le droit aux noms, la personne n'est ni nommée ni racontée. */
function fall(z, i, { personen, namen }) {
  const ton = tonVon(z), zu = personen && !namen;
  const wer = zu ? "Eine Person" : txt(z.wer), was = zu ? "" : txt(z.was);
  return { key: txt(z.key) || `z${i}`, titel: [wer, was].filter(Boolean).join(" · ") || "Fall", wann: [zu ? "" : txt(z.gruppe), txt(z.tag), txt(z.klein)].filter(Boolean).join(" · "),
    grund: zu ? "Einzelheiten nur mit dem Recht auf den Wochenplan" : txt(z.grund), warum: zu ? [] : liste(z.warum).map(txt).filter(Boolean), ton, haelt: HAELT.includes(ton),
    zustandText: zu || !txt(z.grund) ? (HAELT.includes(ton) ? "wartet" : "Hinweis") : txt(z.grund) };
}

/**
 * Le module tel qu'il se dessine. `erg` = { stand: "laedt" | "gelesen" | "nicht_gelesen" | "kein_recht", befund, fehlt: [mots], um }.
 * → { id, name, tut, ansicht, stand, titel, sub, ton, wartet, vorSchranke[], durch[], zahlen[], gelesen[{ wort, ok }], um }
 */
export function modulSicht(def, erg = null, { namen = false } = {}) {
  const e = erg || { stand: "laedt" }, b = e.stand === "gelesen" && e.befund ? e.befund : null;
  const fehlt = liste(e.fehlt);
  const kopf = { id: def.id, name: def.name, tut: def.tut, ansicht: def.ansicht || null, stand: b ? "gelesen" : e.stand === "gelesen" ? "nicht_gelesen" : e.stand, um: e.um || null,
    gelesen: liste(def.quellen).map(([, wort]) => ({ wort, ok: e.stand === "laedt" || e.stand === "kein_recht" ? null : !fehlt.includes(wort) })), vorSchranke: [], durch: [], zahlen: [], pruefungen: [], wege: liste(def.wege).map((w) => ({ was: txt(w.was), ansicht: w.ansicht || null })).filter((w) => w.was), wartet: null, ton: null, teilweise: false, sub: "" };
  if (!b) {
    return { ...kopf, titel: kopf.stand === "laedt" ? "Wird gelesen …" : kopf.stand === "kein_recht" ? "Dein Profil darf dieses Modul nicht sehen." : txt(e.grund) ? txt(e.grund) : fehlt.length ? `${fehlt.join(", ")}: ${NG}.` : `${def.name}: ${NG}.` };
  }
  const alle = liste(b.zeilen).map((z, i) => fall(z, i, { personen: !!def.personen, namen })).map((x, i) => ({ x, i })).sort((p, q) => RANG[p.x.ton] - RANG[q.x.ton] || p.i - q.i).map((p) => p.x);
  const vorSchranke = alle.filter((x) => x.haelt), durch = alle.filter((x) => !x.haelt);
  // rien ne bloque, mais une règle ou une source manque : jamais « alles frei »
  const teilweise = !vorSchranke.length && !b.ungemessen && (fehlt.length > 0 || liste(b.pruefungen).some((p) => p.ton === "offen"));
  return { ...kopf, teilweise, titel: txt(b.ruhig ? b.ruhigText || b.titel : b.titel), sub: txt(b.sub || b.ruhigSub), vorSchranke, durch, wartet: vorSchranke.length,
    ton: vorSchranke.some((x) => x.ton === "rot") ? "rot" : vorSchranke.length ? "orange" : b.ungemessen ? "info" : teilweise ? null : "ok",
    pruefungen: liste(b.pruefungen).map((p) => ({ name: txt(p.name), ergebnis: txt(p.ergebnis), ton: p.ton === "offen" ? "info" : p.ton || "ok" })).filter((p) => p.name),
    zahlen: liste(b.zahlen).map((z) => ({ n: z.n == null ? "—" : String(z.n), text: txt(z.text), ton: z.ton || "ok" })), fehlt };
}

/** L'étiquette du bâtiment sur la carte : la somme de ses modules lus ; null tant que rien n'est lu (la ville garde son étiquette d'hier). */
export function hausZeile(sichten) {
  const da = liste(sichten).filter((s) => s.stand === "gelesen");
  if (!da.length) return null;
  const n = da.reduce((a, s) => a + s.wartet, 0); if (!n && da.some((s) => s.ton === "info")) return null;   // rien ne pouvait être mesuré : jamais « alles frei »
  const rot = da.some((s) => s.ton === "rot");
  return n ? { text: `${n} ${n === 1 ? "Fall wartet" : "Fälle warten"}`, klasse: rot ? "z-rot" : "z-gelb" } : da.some((s) => s.teilweise) || da.length < liste(sichten).filter((s) => s.stand !== "kein_recht").length ? { text: "nicht alles geprüft", klasse: "z-leer" } : { text: "alles frei", klasse: "z-ok" };
}
