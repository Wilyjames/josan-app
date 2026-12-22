// ============================================================
//  PLANSPIEL 1222 · ville-chiffres — DEUX CHIFFRES RAPPROCHÉS (concept V2 6.6) ET LE TABLEAU AUX DÉNOMINATEURS (6.4). PUR.
//  Les calculs sont ceux du V2 : zeit/zahlen.js#angleichen, modell/entscheidung.js#restErklaeren, modell/wahrheit06.js#messbarkeitSatz,
//  modell/tafel64.js#kennzahlenTafel. Ici : quelles Schichten de l'état commun entrent dans quel indicateur, et sur quels jours.
// ============================================================
import { angleichen } from "../../../../v2/zeit/zahlen.js";
import { restErklaeren, REST_GRUENDE } from "../../../../v2/modell/entscheidung.js";
import { messbarkeitSatz } from "../../../../v2/modell/wahrheit06.js";
import { kennzahlenTafel } from "../../../../v2/modell/tafel64.js";
import { berlinMinuten, berlinTeile, plusTage, istIsoTag } from "../../../../v2/kern/zeit.js";
import { BEDINGUNGEN, minuten } from "../stunde/_vertrag.js";
import { schichtZeit, minuteVon } from "./zeit.js";
import { schichtFrist } from "./frist.js";

const de = (x) => x.toLocaleString("de-DE", { maximumFractionDigits: 1 });
const KOMMT = "kommt noch";
const mitZeit = (stand) => stand.schichten.map((s) => ({ s, z: schichtZeit(s) })).filter((x) => x.z);
const tagEnde = (iso) => berlinMinuten(plusTage(iso, 1), "00:00");

/** Les indicateurs qui savent dire Schicht par Schicht ce qu'ils comptent. Freigegeben et Bilanz n'ont pas ce détail (paie, LV) : ils sont nommés à part. */
export function indikatoren(stand) {
  const alle = mitZeit(stand), f = stand.fenster, mo = istIsoTag(f.montag) ? berlinMinuten(f.montag, "00:00") : Math.min(...alle.map((x) => x.z.beginn));
  const gez = alle.filter((x) => x.s.gezaehlt), komm = alle.filter((x) => !x.s.gezaehlt), letzter = (l, sonst) => (l.length ? tagEnde(l.map((x) => x.s.datum).sort().at(-1)) : sonst);
  const bisGez = letzter(gez, mo), bisAlle = letzter(alle, mo), vonKomm = komm.length ? berlinMinuten(komm.map((x) => x.s.datum).sort()[0], "00:00") : bisAlle, gelesen = minuteVon(stand.gelesenAm);
  const eins = (key, name, l, fenster, zaehlt, extra = {}) => ({ key, name, fenster, stand: gelesen, schichten: l.map(({ s, z }) => ({ id: s.id, stunden: s.stunden, beginn: z.beginn, zaehlt: zaehlt(s), zustand: s.gezaehlt ? "" : KOMMT })), ...extra });
  const wo = { von: mo, bis: bisGez }, ganz = { von: mo, bis: bisAlle };
  return [
    ...stand.glieder.filter((g) => g.nr >= 2 && g.nr <= 5).map((g) => eins(`g${g.nr}`, g.label, gez, wo, (s) => s.stufen[g.nr] === "ja", { ausgeschlossen: [KOMMT], fehlt: g.messung.ist == null ? g.messung.nichtGelesen || "die Quelle" : null })),
    eins("vor", "Bestätigt, kommende Tage", komm, { von: vonKomm, bis: bisAlle }, (s) => s.stufen[3] === "ja", { fehlt: komm.length ? null : "keine kommende Schicht in dieser Woche" }),
    ...stand.bedingungen.filter((b) => b.key !== "system").map((b) => eins(`bed.${b.key}`, `${b.label}: kein offener Fall`, alle, ganz, (s) => s.bedingungen[b.key] === "frei", { fehlt: b.messung.ist == null ? b.messung.nichtGelesen || "die Quelle" : null })),
  ].map((x) => ({ ...x, summe: x.schichten.reduce((n, s) => n + minuten(s.stunden), 0), drin: x.schichten.filter((s) => s.zaehlt).reduce((n, s) => n + minuten(s.stunden), 0) }));
}

/** Les trois gestes : base, même périmètre, reste. `titel` : l'intitulé précis du troisième chiffre ; les deux de départ restent. */
export function vergleichen(stand, keyA, keyB) {
  const l = indikatoren(stand), a = l.find((x) => x.key === keyA) || l[0], b = l.find((x) => x.key === keyB && x !== a) || l.find((x) => x !== a && !x.fehlt) || l.find((x) => x !== a);
  const fehlt = [a, b].filter((x) => x.fehlt).map((x) => `${x.name} (${x.fehlt})`);
  if (fehlt.length) return { a, b, fehlt, gleich: null, rest: null };
  const g = angleichen(a, b), r = restErklaeren(a, b), B = new Set(b.schichten.map((s) => s.id)), je = new Map(stand.schichten.map((s) => [s.id, s]));
  const gem = a.schichten.filter((s) => B.has(s.id)), m = (x) => { const i = new Set(gem.map((s) => s.id)); return x.schichten.filter((s) => i.has(s.id) && s.zaehlt).reduce((n, s) => n + minuten(s.stunden), 0); };
  const zB = new Map(b.schichten.map((s) => [s.id, s.zaehlt])), anders = gem.filter((s) => s.zaehlt !== zB.get(s.id)).map((s) => ({ s: je.get(s.id), a: s.zaehlt, b: zB.get(s.id) }));
  return { a, b, fehlt, gleicheBasis: g.gleicheBasis,
    gleich: { anzahl: gem.length, minuten: gem.reduce((n, s) => n + minuten(s.stunden), 0), a: m(a), b: m(b), quoteA: g.gleicherUmfang[a.name].text, quoteB: g.gleicherUmfang[b.name].text, titel: `Beides auf denselben ${gem.length} Schichten` },
    anders,
    rest: { nurA: Math.round(g.rest.nurA.stunden * 60), nurB: Math.round(g.rest.nurB.stunden * 60), rundung: r.rundung,
      gruende: Object.entries(r.gruende).filter(([, v]) => v.ids.length).map(([k, v]) => ({ key: k, text: REST_GRUENDE[k], minuten: Math.round(v.stunden * 60), schichten: v.ids.map((i) => je.get(i)).filter(Boolean) })) } };
}

/** « 72 h attestées sur 80 h mesurables » : plan compté, exécution répondue, preuve là. Sans LN lu : le moteur dit « nicht gemessen ». */
export function messbarkeit(stand) {
  const gez = stand.schichten.filter((s) => s.gezaehlt), std = (l) => Math.round(l.reduce((n, s) => n + minuten(s.stunden), 0) / 6) / 10, lesbar = (nr) => stand.glieder[nr - 1].messung.ist != null;
  const plan = gez.filter((s) => s.besetzt && s.stufen[2] !== "nein"), mess = plan.filter((s) => s.stufen[4] === "ja" || s.stufen[4] === "nein");
  const teil = lesbar(4) && !lesbar(5) ? `Eine Durchführung liegt für ${de(std(mess))} von ${de(std(plan))} Std. vor. Nachweise dazu sind nicht gelesen, darum gibt es keinen Anteil.` : null;
  return { ...messbarkeitSatz({ planStunden: std(plan), messbarStunden: lesbar(4) ? std(mess) : null, belegtStunden: lesbar(5) ? std(mess.filter((s) => s.stufen[5] === "ja")) : null }), teil };
}

const ALLE_BED = BEDINGUNGEN.filter((b) => b.key !== "system").map((b) => b.key);
/** Pourquoi une ligne n'a pas de chiffre ici : dit en clair, jamais 0. */
export const WARUM_LEER = Object.freeze({
  nachweis: "Wann ein Nachweis angenommen wurde, ist nicht gelesen.",
  reserve: "Der Stand der Stunde nennt keine freien Personen je Funktion und Zone.",
  kosten: "Mehrkosten entstehen erst beim Vergleich von zwei Varianten.",
});
/** Ce que chaque ligne veut dire, et sa limite (6.4), en mots simples. */
export const HEISST = Object.freeze({
  bedarf: "Stunden mit einer passenden Person, geteilt durch die bestellten Stunden.", bestaetigung: "Bestätigte Stunden, geteilt durch alle geplanten Stunden der Woche.",
  bereitschaft: "Stunden, bei denen jede Bedingung geprüft ist, geteilt durch alle kommenden Stunden.", nachweis: "Stunden mit rechtzeitigem Nachweis, geteilt durch die Stunden, deren Nachweis schon fällig ist.",
  verlust: "Nur Stunden, die sicher ausgefallen sind. Eine fehlende Meldung ist noch kein Verlust.", reserve: "Freie Personen, die jetzt einspringen dürfen. Jede Person zählt nur einmal.",
  dokumente: "Schichten mit einer klaren Antwort, geteilt durch alle Schichten.", kosten: "Was eine Lösung mehr kostet als die andere.",
});
/** Les huit indicateurs (6.4) sur l'état commun. `lnVon(s)` → { st, am } | null : l'état du LN et la date de son dernier changement. */
export function tafel(stand, jetzt, { lnVon = null } = {}) {
  const alle = mitZeit(stand), gez = alle.filter((x) => x.s.gezaehlt), vor = alle.filter((x) => x.z.beginn > jetzt), sum = (l) => l.reduce((n, x) => n + minuten(x.s.stunden), 0) / 60;
  const g1 = stand.glieder[0].messung, vertrag = !!(g1.sollHerkunft && g1.sollHerkunft.key === "vertrag" && g1.soll != null), lesbar = (nr) => stand.glieder[nr - 1].messung.ist != null;
  const zulaessig = sum(gez.filter((x) => x.s.besetzt && x.s.stufen[2] !== "nein" && x.s.bedingungen.person_regel !== "blockiert"));
  const belegt = lnVon && lesbar(5) ? gez.filter((x) => x.s.stufen[4] === "ja").map(({ s }) => { const r = lnVon(s), f = schichtFrist(s, 5, jetzt); return { s, da: s.stufen[5] === "ja", am: r ? r.am : null, faelligAm: f ? f.faelligAm : null }; }).filter((x) => x.faelligAm != null) : null;
  const ohneDatum = belegt ? belegt.filter((x) => x.da && x.am == null) : [];   // angenommen, mais quand ? ni à temps ni en retard : hors du calcul, dit à côté
  const t = kennzahlenTafel({
    bedarf: { zugeteiltZulaessig: zulaessig, festBestellt: vertrag ? g1.soll : sum(gez), quelleUnabhaengig: vertrag },
    schichten: lesbar(3) ? alle.map(({ s, z }) => ({ stunden: s.stunden, bestaetigt: s.stufen[3] === "ja", beginn: z.beginn })) : null,
    dienste: vor.map(({ s }) => { const w = ALLE_BED.map((k) => s.bedingungen[k]); return { stunden: s.stunden, alleBedingungenGeprueft: s.besetzt && s.stufen[3] === "ja" && w.every((x) => x === "frei"), teilteam: !s.besetzt, quelleUnbekannt: w.some((x) => x == null) }; }),
    leistungen: belegt ? belegt.filter((x) => !ohneDatum.includes(x)).map((x) => ({ stunden: x.s.stunden, faelligAm: x.faelligAm, nachweisAm: x.da ? x.am : null })) : null,
    einheiten: lesbar(4) ? gez.filter((x) => x.s.stufen[4] !== "ja").map(({ s }) => ({ stunden: s.stunden, zustand: s.stufen[4] === "nein" ? "endgueltig_nicht_erbracht" : "offen" })) : null,
    dokumente: lesbar(4) ? gez.map(({ s }) => ({ bestimmbar: s.stufen[4] === "ja" || s.stufen[4] === "nein" })) : null,
  }, jetzt);
  const umfang = { bedarf: stand.fenster.text, bestaetigung: "ganze Woche", bereitschaft: "kommende Schichten", nachweis: stand.fenster.text, verlust: stand.fenster.text, dokumente: `Durchführung, ${stand.fenster.text}` };
  const ohne = Math.round(ohneDatum.reduce((n, x) => n + minuten(x.s.stunden), 0));
  return t.zeilen.map((z) => ({ ...z, umfang: umfang[z.key] || null, heisst: HEISST[z.key], warum: z.zustand === "nicht_gelesen" ? WARUM_LEER[z.key] || "Die Quelle ist nicht gelesen." : null, ohneDatum: z.key === "nachweis" ? ohne : 0 }));
}
/** « 21.12.2026 bis 22.12.2026 » : les jours résolus à Berlin. */
export const fensterTage = (f) => ({ von: berlinTeile(f.von).tag, bis: berlinTeile(Math.max(f.von, f.bis - 1)).tag });
