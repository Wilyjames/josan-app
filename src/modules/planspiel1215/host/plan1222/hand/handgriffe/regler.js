// PLAN 1222 · HAND — LES RÉGLAGES : la même porte que « Einstellen » de la ville (droit lu chez le serveur, Verlauf du geste).
import { ART } from "../_vertrag.js";
import { HandNein } from "../form.js";

/** Une Stufe se dit par ce qu'elle fait, jamais par son seul numéro. */
const STUFE = { 0: "« Aus » (Stufe 0)", 1: "« Er zeigt es nur » (Stufe 1)", 2: "« Er schlägt vor » (Stufe 2)", 3: "« Er fragt dich » (Stufe 3)", 4: "« Er macht es, du kannst widersprechen » (Stufe 4)", 5: "« Er macht es allein » (Stufe 5)" };
const OFFEN = "noch nicht festgelegt";   // la source est lue, la ligne n'existe pas : pas « nicht gelesen »
const wort = (sorte, v, p) => (v === undefined ? "noch nicht festgelegt" : v === null || v === "" || v === "keine" ? "keine" : sorte === "vertretung" ? p.profilName(v) : sorte === "soll" ? `${String(v).replace(".", ",")} %` : sorte === "frist" ? `${v}` : STUFE[Number(v)] || `Stufe ${v}`);
function regler(art, sorte, titel, keyVon, name) {
  const lesen = async (w, p) => { const r = await (await p.regler()).reglerLesen(sorte, keyVon(w), p.wer().drole); return r ? { heute: r.heute === undefined ? OFFEN : r.heute, darf: r.bruecke.darf(keyVon(w)) === true, art: r.bruecke.art(keyVon(w)), ...probe(r, w) } : null; };
  const wert = (w) => (sorte === "vertretung" ? w.vertretung || null : w.wert);
  const probe = (r, w) => { const x = r.bruecke.probe(keyVon(w), wert(w)); return { ok: x.ok, nein: x.ok ? "" : x.satz }; };
  const setzen = async (key, v, p) => {
    const r = await (await p.regler()).reglerLesen(sorte, key, p.wer().drole);
    if (!r) throw new HandNein("Die Einstellung ist nicht gelesen.");
    const e = await r.bruecke.ja(key, v);
    if (!e.ok) throw new HandNein(e.satz);
  };
  const altWeg = (w, l) => (l.heute === OFFEN ? (/^soll\.glied\./.test(keyVon(w)) ? { key: keyVon(w).replace("soll.", "soll.zurueck."), wert: null } : null) : { key: keyVon(w), wert: l.heute });
  return { art, titel, bereich: null, neu: [["zwilling"]], lesen,
    pruefen: (w, l) => (l.art !== "geste" ? { schirm: "Das wird nur in der App eingestellt." } : !l.darf ? { ohneRecht: "Dein Profil darf das nicht einstellen." } : String(l.heute) === String(wert(w)) ? "Das gilt schon so." : l.ok ? "" : l.nein || "Diese Einstellung geht so nicht."),
    satz: (w, l, p) => `${name(w, p)}: ${wort(sorte, l && l.heute !== OFFEN ? l.heute : undefined, p)} → ${wort(sorte, wert(w), p)}.`,
    betroffen: (w, l, p) => (sorte === "vertretung" ? [p.profilName(w.profil), w.vertretung && p.profilName(w.vertretung)] : ["Alle, für die diese Einstellung gilt"]),
    zurueck: (w, l) => (l && altWeg(w, l) ? { moeglich: true, satz: "Rückgängig möglich: der alte Wert kommt zurück." } : { moeglich: false, satz: "Nicht rückgängig: vorher war hier nichts festgelegt." }),
    async tun(w, l, p) { await setzen(keyVon(w), wert(w), p); return { merk: altWeg(w, l) }; },
    rueck: (w, m, p) => setzen(m.key, m.wert, p),
    ziel: () => ({ view: "zwilling_regler" }), zielName: "Einstellungen" };
}
const key = (w) => String(w.key || "");
const FRIST = { objektiv: "Frist", schritt: "Frist für den Schritt", relance: "Erinnerung", vorwarnung: "Vorwarnung", veraltet: "Gilt als veraltet nach" };
export const vertretung = regler(ART.vertretung, "vertretung", "Vertretung setzen", (w) => `profil.${w.profil}.vertretung`, (w, p) => `Vertretung für ${p.profilName(w.profil)}`);
export const soll = regler(ART.soll, "soll", "Ziel setzen", key, (w) => (w.key === "soll.gesamt" ? "Ziel für die ganze Kette" : `Ziel für Glied ${key(w).split(".").pop()}`));
export const frist = regler(ART.frist, "frist", "Frist setzen", key, (w) => FRIST[key(w).split(".")[1]] || "Frist");
export const selbst = regler(ART.selbst, "selbst", "Selbstständigkeit setzen", key, () => "Wie selbstständig");
export const autonomie = regler(ART.autonomie, "autonomie", "Selbstständigkeit der Zeile setzen", key, () => "Wie selbstständig bei dieser Zeile");
export const netz = { art: ART.netz, titel: "Netz steuern", bereich: null, neu: [], lesen: async () => ({}), pruefen: () => ({ schirm: "Das Netz hat seinen eigenen Weg: Grund, Probe über vier Wochen, dann übernehmen." }),
  satz: () => "Das Netz wird in den Einstellungen gesteuert.", betroffen: () => [], zurueck: { moeglich: false, satz: "Hier wird nichts geändert." }, tun: async () => { throw new HandNein("Das geht nur in den Einstellungen."); },
  ziel: () => ({ view: "zwilling_regler" }), zielName: "Einstellungen" };
