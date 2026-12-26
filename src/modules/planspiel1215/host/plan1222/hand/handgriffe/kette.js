// ============================================================
//  PLAN 1222 · HAND — LES KETTEN DU KOMPASS : donner son Ja à UN pas et le faire (freigeben + schrittAusfuehren, comme leur écran),
//  ou abandonner la Kette. Un Ja ne vaut que pour ce pas ; la chaîne relit elle-même le plan, l'absence et les droits avant d'agir.
//  Jamais un pas de la paie.
// ============================================================
import { ART } from "../_vertrag.js";
import { txt, HandNein, gescheitert, neinWenn, RUECK_GRUND, eingeplantUrteil, urteilGefragt } from "../form.js";
import { wocheStellen, wocheNachziehen } from "./plan.js";

const LOHN = /lohn/i, PLAN = "plan_ersetzen", KUNDE = "kundeninformation", NEU = [["ketten"], ["koordination"]], ZIEL = { ziel: () => ({ view: "lage" }), zielName: "Lage" };
const RUECK = { [PLAN]: "Rückgängig möglich, solange niemand die Schicht danach ändert.", bestaetigung_anfordern: "Rückgängig möglich: die Nachricht wird zurückgezogen." };
const finden = async (w, p) => { const m = await p.ketten(), l = await m.liste(); return l ? { m, k: l.find((x) => x && x.id === w.ketteId) || null } : null; };
const wocheVon = (k, p) => { const x = k.kontext || {}; return k.kette === "abwesenheit" && x.weekTag ? p.woche(x.weekTag) : null; };
const ortVon = (x) => ({ weekTag: x.weekTag, block: Number(x.block), tag: Number(x.tag), pi: Number(x.pi) });
/** La porte des Ketten rend deux « non » : { refus } et { art: "fehlgeschlagen", fehler }. */
const sicher = (r) => { neinWenn(r); if (!r || r.art === "fehlgeschlagen" || r.fehler) throw gescheitert(r && r.fehler, "Der Schritt ging nicht. Nichts weiter wurde gemacht."); return r; };

export const ketteSchritt = {
  art: ART.ketteSchritt, titel: "Schritt der Kette", bereich: null, neu: [["plan"], ...NEU], ...ZIEL,
  async lesen(w, p) {
    const g = await finden(w, p);
    if (!g) return null;
    const { m, k } = g, d = k && m.schrittVon(k, w.schritt), s = k && (k.schritte || []).find((x) => x && x.code === w.schritt), x = (k && k.kontext) || {}, wer = p.wer().drole;
    if (!d || !s) return { name: "" };
    const nochmal = s.stand === "fehlgeschlagen";
    return { name: m.ketteName(k), ort: txt(x.baustelle), titel: m.schrittName(d), stand: txt(s.stand) || "offen", zu: k.abgebrochen ? "ja" : "", lohn: LOHN.test(`${d.bereich} ${d.traeger}`) ? "ja" : "",
      recht: m.darf(wer, d.bereich) && (!nochmal || m.steuern(wer)) ? "ja" : "", person: d.zugewiesen ? "" : txt(x.ersatz), profil: d.zugewiesen ? txt(d.traeger) : "", rueck: d.umkehrbar ? RUECK[d.code] || (d.zugewiesen ? "Rückgängig möglich: die Aufgabe wird gelöscht." : "") : "" };
  },
  pruefen(w, l, p) {
    if (!l.name) return "Diesen Schritt gibt es nicht mehr.";
    if (l.zu) return "Diese Kette wurde abgebrochen.";
    if (l.lohn) return { schirm: "Schritte der Lohnabrechnung werden hier nicht bewegt." };
    if (l.stand === "erledigt") return "Dieser Schritt ist schon erledigt.";
    if (!l.recht) return { ohneRecht: "Dein Profil darf diesen Schritt nicht freigeben." };
    const f = p.fenster();
    return w.schritt === PLAN && (!f || typeof f.updateWeek !== "function") ? { schirm: "Der Wochenplan ist hier nicht geladen." } : "";
  },
  // un pas « zugewiesen » donne une TÂCHE au profil ; il ne fait pas la chose elle-même
  satz: (w, l, p) => (!l || !l.titel ? "Ein Schritt der Kette wird gemacht." : l.profil && l.stand !== "fehlgeschlagen" ? `Kette „${l.name}“${l.ort ? `, ${l.ort}` : ""}: ${p.profilName(l.profil)} bekommt die Aufgabe „${l.titel}“.` : `Kette „${l.name}“${l.ort ? `, ${l.ort}` : ""}: der Schritt „${l.titel}“ wird ${l.stand === "fehlgeschlagen" ? "noch einmal versucht" : "jetzt gemacht"}.`),
  betroffen: (w, l, p) => [l && l.person, l && l.profil && p.profilName(l.profil)],
  zurueck: (w, l) => (l && l.rueck ? { moeglich: true, satz: l.rueck } : { moeglich: false, satz: "Nicht rückgängig: was verschickt ist, bleibt verschickt." }),
  async tun(w, l, p) {
    const g = await finden(w, p);
    if (!g || !g.k) throw new HandNein("Diese Kette ist nicht gelesen.");
    const { m, k } = g, x = k.kontext || {}, wer = p.wer(), wo = { ketteId: k.id, von: wer.name, drole: wer.drole }, plan = w.schritt === PLAN, f = plan ? await wocheStellen(p, x.weekTag) : p.fenster();
    const s = k.schritte.find((y) => y.code === w.schritt);
    if (!s.freigabe) { const r = neinWenn(await m.repo.freigeben({ ...wo, schritte: [w.schritt] })); if (!(r.gegeben || []).length && !(r.schon || []).length) throw new HandNein("Dein Profil darf diesen Schritt nicht freigeben."); }
    const woche = await wocheVon(k, p), darf = plan ? { darfEingeplant: (y) => eingeplantUrteil(p.fenster() || f, y, x.weekTag).ok } : {}, art = s.stand === "fehlgeschlagen" ? "schrittWiederholen" : "schrittAusfuehren";
    if (plan) await urteilGefragt(p, () => eingeplantUrteil(p.fenster() || f, { name: x.ersatz, maId: x.ersatzMaId, datum: x.datum, funktion: x.funktion }, x.weekTag));   // la porte juge avec la réponse du serveur
    const r = sicher(await m.repo[art]({ ...wo, schritt: w.schritt, ...(woche ? { woche } : {}), ...darf, ...(w.schritt === KUNDE ? { kundenregelGeprueft: true } : {}) }));   // JUMEAU-2 26.12 : ce Ja EST la réponse à « Muss der Kunde informiert werden? » ; sans elle, l'étape refusait toujours
    if (plan && r.woche) await wocheNachziehen(p, f, ortVon(x), r, x.ersatz);
    return { merk: { ketteId: k.id }, hinweis: plan ? "Bescheid, Fahrt und Unterkunft brauchen je ein eigenes Ja." : "" };
  },
  async rueck(w, merk, p) {
    const g = await finden(w, p);
    if (!g || !g.k) throw new HandNein("Diese Kette ist nicht gelesen.");
    const wer = p.wer(), x = g.k.kontext || {}, woche = await wocheVon(g.k, p);
    const r = sicher(await g.m.repo.schrittZurueckziehen({ ketteId: merk.ketteId, schritt: w.schritt, grund: RUECK_GRUND, von: wer.name, drole: wer.drole, ...(woche ? { woche } : {}) }));
    if (w.schritt === PLAN && r.woche) await wocheNachziehen(p, p.fenster(), ortVon(x), r, "");
  },
};

export const ketteAbbrechen = {
  art: ART.ketteAbbrechen, titel: "Kette abbrechen", bereich: null, neu: NEU, ...ZIEL,
  async lesen(w, p) {
    const g = await finden(w, p);
    if (!g) return null;
    const { m, k } = g;
    return k ? { name: m.ketteName(k), ort: txt((k.kontext || {}).baustelle), zu: k.abgebrochen ? "ja" : "", geht: m.abbrechbar(k) ? "ja" : "", fertig: k.schritte.filter((s) => s.stand === "erledigt").length, recht: m.steuern(p.wer().drole) ? "ja" : "" } : { name: "" };
  },
  pruefen: (w, l) => (!l.name ? "Diese Kette gibt es nicht mehr." : l.zu ? "Diese Kette ist schon abgebrochen." : !l.recht ? { ohneRecht: "Dein Profil darf diese Kette nicht abbrechen." } : !l.geht ? "Abbrechen geht erst, wenn die Kette begonnen hat, und nicht mehr, wenn sie fertig ist." : ""),
  satz: (w, l) => `Die Kette „${(l && l.name) || "ohne Namen"}“${l && l.ort ? `, ${l.ort},` : ""} wird abgebrochen. ${l && l.fertig ? "Was schon gemacht ist, bleibt." : "Es passiert nichts weiter."}`,
  betroffen: () => [],
  zurueck: { moeglich: false, satz: "Nicht rückgängig: eine abgebrochene Kette läuft nicht weiter." },
  async tun(w, l, p) { const wer = p.wer(); sicher(await (await p.ketten()).repo.abbrechen({ ketteId: w.ketteId, grund: w.grund, von: wer.name, drole: wer.drole })); return {}; },
};
