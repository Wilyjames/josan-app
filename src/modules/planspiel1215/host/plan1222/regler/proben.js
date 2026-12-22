// ============================================================
//  PLAN 1222 · REGLER — ESSAYER UN RÉGLAGE SUR LE PRÉSENT PUIS SUR QUATRE SEMAINES (audit du 22.12 : AU-6.14, AU-9.5).
//  Deux phrases pour chaque réglage, toujours les deux : ce qu'il changerait maintenant, ce qu'il aurait changé en quatre semaines.
//  Pas mesuré : dit, avec la raison, jamais un chiffre. Rien n'est écrit ; la règle active reste, et c'est la dernière phrase.
//   · Ziel            heures de cette semaine (wirkung.js) ; semaines closes où le nouveau Ziel aurait été tenu (historique)
//   · Frist           les cas des sept derniers jours, puis des quatre semaines, avec l'ancienne et la nouvelle valeur : alertes en plus,
//                     minutes concernées. Jamais la promesse qu'une personne répondra plus vite.
//   · titulaire, suppléance, distribution, autonomie : les cas ouverts et ceux des quatre semaines (zwilling_faelle_vier_wochen).
// ============================================================
import { STUFEN_TEXT } from "./_vertrag.js";
import { tagText } from "./auskunft.js";
import { anteileAusHistorie, sollJeGliederVoll } from "../../../../zwillingRegler/leitstand/kette.js";
import { sollQuellen } from "../../gestenBruecke.js";
import { REGEL_ANKER } from "../../../../zwillingRegler/anker.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const fin = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const R1 = (x) => Math.round(x * 10) / 10;
const zahlText = (n) => String(R1(n)).replace(".", ",");
const faelle = (n) => `${n} ${n === 1 ? "Fall" : "Fälle"}`;
const nicht = (grund) => ({ gemessen: false, text: `Nicht gemessen. ${grund}` });
const ja = (text, o = {}) => ({ gemessen: true, text, ...o });
export const KEINE_ANTWORT = "Ob dann jemand schneller antwortet, sagt diese Rechnung nicht.";

/** Combien des quatre dernières semaines closes auraient tenu cette part ? null : moins de quatre semaines mesurées. */
function wochenGehalten(anteile, nr, soll) { const l = liste(anteile[nr]).slice(-4); return l.length < 4 || soll == null ? null : l.filter((x) => x >= soll).length; }
function ziel(r, wert, w, { quellen }) {
  const heute = w.berechenbar ? ja(w.satz) : nicht(w.grund);
  const m = /^soll\.(?:glied\.([2-7])|gesamt)$/.exec(r.id);
  if (!m) return { heute, vier: nicht("Für dieses Ziel bewahrt die App keine Wochenwerte auf.") };
  const s = sollQuellen(quellen), montag = s.montagHeute || "9999", anteile = anteileAusHistorie(liste(s.historie).filter((x) => x && String(x.montag) < montag)), nr = Number(m[1] || 7);
  const zeilen = liste(quellen.soll && quellen.soll.soll), z = r.id.slice(5).replace(".", ":"), neu = [...zeilen.filter((x) => x.ziel !== z), { ziel: z, wert: wert / 100, einheit: "anteil", art: "ersetzt" }];
  const altSoll = m[1] ? fin(r.heute.wert) && r.heute.wert / 100 : fin(Number(sollJeGliederVoll(zeilen, anteile, {})[nr]?.wert));
  const a = wochenGehalten(anteile, nr, altSoll), n = wochenGehalten(anteile, nr, fin(Number(sollJeGliederVoll(neu, anteile, {})[nr]?.wert)));
  if (n == null) return { heute, vier: nicht("Dafür fehlen vier gemessene Wochen.") };
  return { heute, vier: ja(`Das neue Ziel wäre in ${n} von 4 Wochen erreicht worden.${a == null ? "" : ` Mit dem heutigen Ziel ${a === 1 ? "war es 1 Woche" : `waren es ${a} Wochen`}.`}`) };
}

/** Un rejeu → la phrase : cas en retard signalés, alertes en plus ou en moins, minutes concernées. */
export function fristSatz(a) {
  const v = a.vorher, n = a.nachher, d = n.spaet - v.spaet, min = a.stundenVorher != null && a.stundenNachher != null ? Math.round((a.stundenNachher - a.stundenVorher) * 60) : null;
  const wort = a.wort || ["Fall", "Fälle", "Fällen", "zu spät gemeldet"];
  const meld = d === 0 ? (a.wort ? "Das ändert hier nichts." : "Keine Meldung mehr oder weniger.") : a.wort ? `Als verspätet gemeldet: ${Math.abs(d)} ${d > 0 ? "mehr" : "weniger"}.` : `${Math.abs(d)} ${Math.abs(d) === 1 ? "Meldung" : "Meldungen"} ${d > 0 ? "mehr" : "weniger"}.`;
  return ja(`${n.spaet} von ${n.anzahl} ${n.anzahl === 1 ? wort[0] : wort[2]} ${wort[3]}, heute sind es ${v.spaet}. ${meld} ${min == null ? "Die Minuten dazu sind nicht gemessen." : `Betroffen: ${String(Math.abs(min)).replace(/\B(?=(\d{3})+$)/g, ".")} Minuten${a.geschaetzt ? ", zum Teil geschätzt" : ""}.`}`,
    { meldungen: d, minuten: min });
}
const ausWirkung = (w) => (w.berechenbar && w.faelle ? fristSatz({ ...w.faelle, stundenVorher: w.stunden ? w.stunden.vorher : null, stundenNachher: w.stunden ? w.stunden.nachher : null, geschaetzt: !!(w.stunden && w.stunden.art === "geschaetzt") }) : nicht(w.grund || ""));

// ---------- les cas : par profil, par ligne du catalogue ----------
const regelnVon = (id) => Object.entries(REGEL_ANKER).filter(([, a]) => a && a.id === id).map(([regel]) => regel);
function zaehlen(f, felder, wer) { let offen = 0, neu = 0, da = false; for (const k of wer) { const x = f && f[felder] && f[felder][k]; if (x) { da = true; offen += x.offen || 0; neu += x.neu || 0; } } return { offen, neu, da }; }
/** `seit` : la file existe depuis moins de quatre semaines : la phrase dit depuis quand on compte. */
function zeitraum(f) { const s = Date.parse(f.seit || ""), m = Date.parse(f.gemessen_am || ""); return Number.isFinite(s) && Number.isFinite(m) && m - s < 27 * 86400000 ? `Seit dem ${tagText(f.seit)} (früher wurde nicht gezählt)` : "In den letzten vier Wochen"; }
async function faelleProbe(r, wert, { P, profilName }) {
  const f = await P.faelle();
  if (!f || f.fehler || !f.profil) { const x = nicht("Die Liste der Fälle ist gerade nicht lesbar."); return { heute: x, vier: x }; }
  const teil = r.id.split(".").slice(1).join("."), wann = zeitraum(f);
  if (r.art === "vertretung" || r.art === "traeger") {
    const z = zaehlen(f, "profil", [teil]), konten = r.art === "traeger" ? liste(wert).length : null;
    const wer = r.art === "traeger" ? (konten ? `${konten} ${konten === 1 ? "Person" : "Personen"}` : "die Personen mit diesem Hauptprofil") : wert === "keine" ? "niemand" : profilName(wert);
    if (r.art === "vertretung") return { heute: ja(`Fehlt ${profilName(teil)} heute, ${wert === "keine" ? `bleiben ${faelle(z.offen)} liegen` : `bekommt ${wer} ${faelle(z.offen)} dazu`}.`), vier: ja(`${wann} kamen hier ${faelle(z.neu)} an. ${wert === "keine" ? "Bei einem Ausfall übernimmt sie niemand." : `Bei einem Ausfall gehen sie an: ${wer}.`}`) };
    return { heute: ja(`${faelle(z.offen)} ${z.offen === 1 ? "ist" : "sind"} hier offen. Das sehen dann: ${wer}.`), vier: ja(`${wann} kamen hier ${faelle(z.neu)} an.${konten > 1 && z.neu ? ` Das sind im Schnitt ${zahlText(z.neu / konten)} je Person.` : ""}`) };
  }
  const regeln = regelnVon(teil);
  if (!regeln.length) { const x = nicht("Für diese Aufgabe zählt der Zwilling noch keine Fälle."); return { heute: x, vier: x }; }
  const z = zaehlen(f, "regel", regeln);
  if (r.art === "verteilung") {
    const wer = liste(wert).map(profilName).join(", ");
    return { heute: ja(`${faelle(z.offen)} ${z.offen === 1 ? "ist" : "sind"} offen. Das sehen dann: ${wer}.`), vier: ja(`${wann} kamen ${faelle(z.neu)} dazu. Sie wären an ${liste(wert).length} ${liste(wert).length === 1 ? "Profil" : "Profile"} gegangen, heute ${liste(r.heute.wert).length === 1 ? "ist es 1" : `sind es ${liste(r.heute.wert).length}`}.`) };
  }
  const stufe = STUFEN_TEXT[wert] || "";
  return { heute: ja(`${faelle(z.offen)} ${z.offen === 1 ? "ist" : "sind"} offen. Dafür gilt dann: ${stufe}.`), vier: ja(`${wann} kamen ${faelle(z.neu)} dazu. Dafür hätte gegolten: ${stufe}.`) };
}

/** → [{ zeit: "heute" | "vier_wochen", name, gemessen, text }] ; jamais vide pour une valeur valable. */
export async function probenBauen(r, wert, w, ctx) {
  let x;
  if (r.art === "soll" || r.art === "profilziel") x = ziel(r, wert, w, ctx);
  else if (r.art === "frist") { const kurz = ctx.kurz ? await ctx.kurz() : null; x = { heute: kurz ? ausWirkung(kurz) : nicht(w.grund || "Für die letzten sieben Tage gibt es keine Nachrechnung."), vier: ausWirkung(w) }; }
  else if (["vertretung", "traeger", "verteilung", "autonomie"].includes(r.art)) x = await faelleProbe(r, wert, ctx);
  else if (r.art === "netz") x = { heute: nicht("Diese Grenze wirkt erst beim nächsten Durchgang."), vier: w.berechenbar ? ja(w.satz) : nicht(w.grund) };
  else x = { heute: w.berechenbar ? ja(w.satz) : nicht(w.grund), vier: nicht("Für diese Einstellung bewahrt die App keinen Verlauf auf.") };
  return [{ zeit: "heute", name: r.art === "frist" ? "Letzte sieben Tage" : "Heute", ...x.heute }, { zeit: "vier_wochen", name: "Letzte vier Wochen", ...x.vier }];
}
