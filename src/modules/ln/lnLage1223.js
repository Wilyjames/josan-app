// ============================================================
//  S5-LAGE · 23.12.2026 — INFO-STANDARD (ordre du Chef) : CE QUI COMPTE D'ABORD AUX LEISTUNGSNACHWEISE.
//
//  Clé `ln:lage_zuerst_1223`, livrée AUS (fiche docs/schalter/ln-lage-zuerst-1223.md).
//  Rien n'est lu ni recompté : la liste de la semaine (lnManagementListe) et la file « Zu prüfen » (zuPruefenFile), déjà à l'écran.
//  UNE CAUSE = UNE LIGNE : ce qui manque se range par celui qui doit l'envoyer (le Sakra, comme « Anmahnen »), un refus a sa ligne, ce qui attend
//  une décision la sienne, la Rechnungsfreigabe la sienne. Chaque nombre = sa liste.
//  Les heures sont celles du plan (durée × personnes) : elles se disent « geplant ». PUR : ni lecture, ni React, ni horloge.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { isoDay } from "../../lib/dates.js";
import { sakraZiele } from "./management.js";
import { stundenAusUhrzeit } from "./pruefscore.js";

export const LN_LAGE_SCHALTER = "ln:lage_zuerst_1223";
export function lnLageAn() { try { return schalterAn(LN_LAGE_SCHALTER) === true; } catch { return false; } }

const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim();
const iso = (e) => (e && e.dd instanceof Date ? isoDay(e.dd) : ""), de = (t) => (t ? t.split("-").reverse().join(".") : "");
const namen = (l, max = 3) => { const o = [...new Set(l.map(s).filter(Boolean))]; return o.length > max ? `${o.slice(0, max).join(", ")} und ${o.length - max} weitere` : o.join(", "); };
const lns = (n) => `${n} ${n === 1 ? "Leistungsnachweis" : "Leistungsnachweise"}`;
/** Heures de plan d'un jour (durée × personnes) ; une heure illisible : null, jamais 0. */
export function planStunden(e) { const h = stundenAusUhrzeit(e && e.uhrzeit), n = L(e && e.team).length; return Number.isFinite(h) && h > 0 && n ? h * n : null; }
const summe = (l) => { const h = l.map(planStunden); return h.length && h.every((x) => x != null) ? Math.round(h.reduce((a, b) => a + b, 0) * 10) / 10 : null; };
const std = (h) => `${h.toLocaleString("de-DE")} geplante Std.`;

/**
 * @param liste   lnManagementListe de la semaine (avec lnStand) ; pas une liste = pas lu → null
 * @param file    { karten, anfragen, dossiers } de zuPruefenFile
 * @param gelesen le Postfach est lu ; sinon la ligne le dit
 */
export function lnLage({ liste, file = null, gelesen = true } = {}) {
  if (!Array.isArray(liste)) return null;
  const pflicht = liste.filter((e) => e && (e.nachweisPflichtig ?? e.zaehlt)), punkte = [];
  const punkt = (id, l, seg, x) => {
    const tage = l.map(iso).filter(Boolean).sort(), h = summe(l);
    return { id, gruppe: "heute", anzahl: l.length, einheit: l.length === 1 ? "Tag" : "Tage", stunden: h ?? undefined, seit: de(tage[0]), bis: "",
      eintraege: l.map((e) => ({ id: e.key, text: [de(iso(e)) || "Tag unbekannt", s(e.title), s(e.kunde), s(e.anr)].filter(Boolean).join(" · "), ziel: { seg, key: e.key } })), ...x,
      folge: h != null && x.rechnung ? `${x.folge}: ${std(h)}` : x.folge };
  };
  const fehlt = pflicht.filter((e) => e.lnStand === "fehlt"), abgelehnt = fehlt.filter((e) => e.lnStatus === "abgelehnt"), je = new Map();
  for (const e of fehlt) if (e.lnStatus !== "abgelehnt") { const z = sakraZiele(e), k = z.ziele.join("|"); if (!je.has(k)) je.set(k, { z, l: [] }); je.get(k).l.push(e); }
  for (const [k, { z, l }] of je) punkte.push(punkt(`fehlt:${k}`, l, "fehlend", { rechnung: true,
    was: `${namen(l.map((e) => e.title), 2)}: ${lns(l.length)} ${l.length === 1 ? "fehlt" : "fehlen"}`, wen: z.ziele.length ? `${z.anTeam ? "Team" : "Sakra"}: ${namen(z.ziele)}` : "",
    warum: "Die Schicht ist beendet, es ist noch kein Nachweis angekommen", folge: "Ohne Nachweis gibt es keine Rechnung", tun: { text: "Nachweis anfordern", dran: "LN-Management", ziel: { seg: "fehlend", key: l[0].key } }, woher: "aus dem Wochenplan und den eingegangenen Nachweisen" }));
  if (abgelehnt.length) punkte.push(punkt("abgelehnt", abgelehnt, "fehlend", { rechnung: true,
    was: `${lns(abgelehnt.length)} abgelehnt, die Korrektur fehlt`, wen: `${namen(abgelehnt.map((e) => e.title))}${abgelehnt.some((e) => s(e.sakra)) ? ` · Sakra: ${namen(abgelehnt.map((e) => e.sakra))}` : ""}`,
    warum: namen(abgelehnt.map((e) => e.motiv)), folge: "Ohne Korrektur gibt es keine Rechnung", tun: { text: "Korrektur anfordern", dran: "LN-Management", ziel: { seg: "fehlend", key: abgelehnt[0].key } }, woher: "aus der Prüfung im LN-Management" }));
  const f = file || {}, karten = L(f.karten), dazu = L(f.anfragen).length + L(f.dossiers).length;
  if (karten.length) punkte.push(punkt("pruefen", karten, "pruefen", { rechnung: true,
    was: `${lns(karten.length)} da, noch nicht entschieden`, wen: `${namen(karten.map((e) => e.title))}${karten.some((e) => s(e.sakra)) ? ` · Sakra: ${namen(karten.map((e) => e.sakra))}` : ""}`,
    warum: "Der Nachweis ist angekommen, niemand hat ihn angenommen oder abgelehnt", folge: "Die Rechnung wartet", tun: { text: "Ansehen und entscheiden", dran: "LN-Management", ziel: { seg: "pruefen", key: karten[0].key } }, woher: "aus den eingegangenen Nachweisen" }));
  const datei = (d) => L(d && d.dateien).map((x) => s(x && x.fname)).find(Boolean), einziel = { seg: "pruefen", anker: "ln.struktur.postfach-eingang" };
  const lose = [...L(f.anfragen).map((a) => ({ id: s(a && a.box && a.box.key), text: [s(a && a.box && a.box.title), "vom Mitarbeiter gesendet"] })), ...L(f.dossiers).map((d) => ({ id: s(d && d.id), text: [s(d && d.baustelle), datei(d) || "Datei ohne Namen"] }))]
    .map((x) => ({ id: x.id, text: x.text.filter(Boolean).join(" · "), ziel: einziel }));
  if (dazu) punkte.push({ id: "eingang", eintraege: lose, gruppe: "heute", anzahl: dazu, einheit: dazu === 1 ? "Eingang" : "Eingänge", was: `${dazu} ${dazu === 1 ? "Eingang gehört" : "Eingänge gehören"} noch zu keinem Tag`,
    wen: namen([...L(f.anfragen).map((a) => a && a.box && a.box.title), ...L(f.dossiers).map((d) => d && d.baustelle)]), seit: "", bis: "", warum: "Die Datei ist angekommen, aber keinem Einsatztag zugeordnet", folge: "Der Tag gilt weiter als ohne Nachweis",
    tun: { text: "Eingang ansehen", dran: "LN-Management", ziel: einziel }, woher: "aus dem Postfach und den Sendungen der Mitarbeiter" });
  const re = pflicht.filter((e) => e.needsRe && !e.needsLn);
  if (re.length) punkte.push(punkt("re", re, "re", { gruppe: "woche", rechnung: true,
    was: `${re.length} ${re.length === 1 ? "Tag" : "Tage"} mit Nachweis, aber ohne Rechnungsfreigabe`, wen: namen([...re.map((e) => e.kunde)]) || namen(re.map((e) => e.title)),
    warum: "Der Nachweis ist da, der RE-Haken ist nicht gesetzt", folge: "Diese Arbeit wird nicht abgerechnet", tun: { text: "Rechnung freigeben", dran: "LN-Management", ziel: { seg: "re", key: re[0].key } }, woher: "aus dem Wochenplan (RE-Haken)" }));
  const wartet = pflicht.filter((e) => karten.includes(e)).length, kommt = pflicht.filter((e) => e.lnStand === "kommt").length, da = pflicht.length - fehlt.length - wartet - kommt, wort = (n) => n.toLocaleString("de-DE");
  const satz = !pflicht.length ? "In dieser Woche ist kein Leistungsnachweis nötig." : [
    `Für ${wort(da)} von ${wort(pflicht.length)} Einsatztagen ist der Leistungsnachweis da`,
    ...(fehlt.length ? [`${wort(fehlt.length)} ${fehlt.length === 1 ? "fehlt" : "fehlen"}`] : []), ...(wartet ? [`${wort(wartet)} ${wartet === 1 ? "wartet" : "warten"} auf eine Entscheidung`] : []), ...(kommt ? [`${wort(kommt)} ${kommt === 1 ? "kommt" : "kommen"} noch, weil die Schicht nicht beendet ist`] : [])].join(", ") + ".";
  const deckt = Object.fromEntries([["ln_fehlt", fehlt], ["ln_abgelehnt", abgelehnt]].filter(([, l]) => l.length).map(([r, l]) => [r, { n: l.length, sids: l.map((e) => e.sid).filter(Boolean) }]));   // ce que la liste commune dit aussi (gemeinsam/einBlock.js)
  // La pastille du menu compte les Nachweise qui manquent et, quand le Postfach est lu, ceux à décider (ln_ruecklauf_zu_pruefen).
  const rest = [dazu && "Eingänge ohne Tag", re.length && "ohne Rechnung"].filter(Boolean), menue = [{ n: fehlt.length + karten.length, dazu: rest }, { n: fehlt.length, dazu: [karten.length && "Nachweise zu entscheiden", ...rest].filter(Boolean) }];
  const zurueck = karten.map((e) => { const t = s(e.key).split("|"); return `kl:${t.slice(0, 2).join("|")}#${s(e.fileId) || t[2]}`; }); if (zurueck.length) deckt.ln_ruecklauf_zu_pruefen = { n: karten.length, ids: zurueck };   // le même Nachweis dans la liste commune (postfachAdapter.js) : compté une fois
  return { punkte, deckt, menue, satz, hinweis: gelesen ? "" : "Das Postfach ist noch nicht gelesen: Es können Eingänge dazukommen." };
}
