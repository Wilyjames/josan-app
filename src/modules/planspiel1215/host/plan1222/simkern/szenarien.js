// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LES 16 SZENARIEN RECALCULENT LA SEMAINE (mission 5 ; PUR, n'écrit rien).
//  Les mêmes ids et titres que la ville (Z.szenario de planspiel.gen.js). Chaque Szenario choisit ses exemples dans la semaine RÉELLE
//  (la prochaine Schicht tenue, son équipe, son véhicule, sa maison), ou reçoit `wahl` de l'écran, puis passe par rechnen().
//  Un Szenario qui ne touche aucune Schicht le dit. Sans cas réel : « In dieser Woche gibt es dafür keinen Fall. »
// ============================================================
import { rechnen } from "./index.js";
import { EREIGNIS } from "./_vertrag.js";
import { liste, txt, gleich, montagDes, plusTage, tagVon, weltGemerkt } from "./lesen.js";
import { montagVon } from "../../../../v2/anschluss/echt.js";
import { berlinTeile, berlinMinuten, ueberlappt } from "../../../../v2/kern/zeit.js";
import { aktionenNachspielen } from "./nachspielen.js";
import { prognoseMerken } from "./prognose.js";
import { stundenText, segmentWort } from "./worte.js";
import { fakten } from "./ereignisse.js";

export const SZENARIEN = Object.freeze({
  montag: "Montag 05:40 → 05:52", "kette.montag1600": "Montag 16:00 → 17:00", "kette.vertretung": "Vertretung eines abwesenden Titulars", "kette.wochenplan": "Wochenplan und Zwilling",
  "netz.ereignisse": "Die 8 Ereignisse", "netz.unfall": "Arbeitsunfall", "netz.waswaere": "Was wäre, wenn", "netz.eskalation": "Ein Schritt ist zu spät", warum: "Warum ist der Leistungsnachweis zu spät?",
  "zeit.rueckblick4": "Rückblick 4 Wochen", blicke: "Drei Blicke auf dieselbe Woche", s011: "Ohne Verwaltung", s015: "Frist für Nachweise: 30 oder 45 Tage", s017: "Neue Baustelle, zwei Ausfälle, eine Panne, ein fehlendes Bett",
  s019: "Eine Sperrpause entfällt", s021: "Kleine tägliche Dinge",
});
const KEIN_FALL = "In dieser Woche gibt es dafür keinen Fall.";

/** Les exemples pris dans la semaine réelle, toujours les mêmes pour le même état. null : rien de lisible. */
export function beispieleWaehlen(eingang, merk = null) {
  const { stand, heute } = eingang, jetzt = Number.isInteger(eingang.jetzt) ? eingang.jetzt : berlinMinuten(heute, "00:00");
  const w = stand && Array.isArray(stand.weeks) && stand.weeks.length ? weltGemerkt(stand, [montagDes(heute)], merk) : null;
  if (!w || !w.gelesen) return null;
  const zut = liste(w.welt.personal.zuteilungen), F = w.welt.fahrzeug || {};
  const schichten = w.welt.engagements.filter((e) => w.inFenster(e.segment) && e.segment.von >= jetzt).sort((a, b) => a.segment.von - b.segment.von || (a.engagementId < b.engagementId ? -1 : 1))
    .map((e) => ({ schichtId: e.engagementId, baustelle: e.baustelle, tag: tagVon(e.segment.von), segment: e.segment, posten: liste(e.posten).map((p) => ({ funktion: p.funktion, anzahl: p.anzahl })), team: zut.filter((z) => z.engagementId === e.engagementId) }));
  const besetzt = schichten.filter((s) => s.team.length), sipo = besetzt.map((s) => ({ s, z: s.team.find((z) => /^100\b/.test(txt(z.rolle))) })).find((x) => x.z);
  const erste = sipo ? sipo.s : besetzt[0] || null, person = sipo ? sipo.z.ressourceId : erste ? erste.team[0].ressourceId : null;
  const wagen = besetzt.map((s) => liste(F.belegt).find((b) => b.rolle !== "ausfall" && s.team.some((z) => z.ressourceId === b.personId) && ueberlappt(b.segment, s.segment))).find(Boolean);
  const haus = liste(w.welt.betten && w.welt.betten.unterkuenfte).find((u) => besetzt.some((s) => gleich(u.baustelle, s.baustelle)));
  return { schichten, besetzt, schicht: erste, personId: person, personen: [...new Set(besetzt.flatMap((s) => s.team.map((z) => z.ressourceId)))], fahrzeugId: wagen ? wagen.ressourceId : null, hausId: haus ? String(haus.id) : null };
}
/** Un nouvel Auftrag « comme » une Schicht réelle : mêmes heures, mêmes fonctions, un jour plus tard dans la semaine. */
const auftragWie = (s, tag, n = 1) => { const a = berlinTeile(s.segment.von), b = berlinTeile(s.segment.bis); return { art: EREIGNIS.auftragNeu, baustelle: `Übung ${n}`, tage: [tag], von: a.uhr, bis: b.uhr, posten: s.posten }; };
const zahlWort = (r) => (!r.gelesen ? r.grund : r.summe.minuten ? `${stundenText(Math.abs(r.summe.minuten))} ${r.summe.minuten > 0 ? "gehen verloren" : "kommen dazu"}.` : "Keine Stunde geht verloren.");

/** Les actions d'une option posées dans la copie brute, avec l'absence et les autres faits, puis la semaine relue. → { stand, ergebnis, gruen } */
export function nachOption(eingang, ereignisse, ergebnis, option, rechner = rechnen) {
  const mitId = liste(ereignisse).map((e, i) => ({ id: `e${i + 1}`, ...e }));
  const basis = fakten(eingang.stand, mitId, { sonntag: ergebnis.gerechnetFuer.bis });
  const n = aktionenNachspielen(basis, option.aktionen, { heute: eingang.heute });
  const r = rechner({ ...eingang, stand: n.stand }, [], { bis: ergebnis.gerechnetFuer.bis });
  return { stand: n.stand, ergebnis: r, abgelehnt: n.abgelehnt, vonHand: option.handarbeit, gruen: r.gelesen && r.lage.danach.minutenOffen <= ergebnis.lage.vorher.minutenOffen };
}

const BAU = {
  montag(E, B, W, R) {
    const krank = { art: EREIGNIS.krank, personId: W.personId || B.personId, von: B.schicht.tag, bis: B.schicht.tag }, r = R([krank]);
    if (!r.gelesen) return [{ t: "05:40", satz: r.grund, ergebnis: r }];
    const o = r.optionen[0] || null, alle = r.profile.map((p) => p.label).join(", ");
    const schritte = [
      { t: "05:40", satz: `Eine Person meldet sich krank für „${B.schicht.baustelle}“, ${segmentWort(B.schicht.segment)}.`, ergebnis: null },
      { t: "05:40", satz: `${zahlWort(r)} Betroffen: ${alle}.`, ergebnis: r },
      { t: "05:41", satz: r.optionen.length ? `${r.optionen.length} Wege sind gerechnet. Bestätigte Schichten bleiben, wie sie sind.` : r.ohneOption.text, ergebnis: r },
      { t: "05:43", satz: "Eine einzige Karte geht an die Einsatzleitung: Wirkung, Optionen, ein Knopf.", karte: { profil: "einsatzleiter", optionen: r.optionen.map((x) => x.id), beste: o ? o.id : null }, ergebnis: r },
    ];
    if (!o) return schritte;
    const nach = nachOption(E, [krank], r, o, R.rechner);
    schritte.push({ t: "05:44", satz: `Nach dem Ja bewegt sich alles zusammen: ${o.aktionen.length} ${o.aktionen.length === 1 ? "Schritt" : "Schritte"} in der App${o.handarbeit.length ? `, ${o.handarbeit.length} von Hand` : ""}.`, option: o, ergebnis: r });
    schritte.push({ t: "05:52", satz: nach.gruen ? `Der Ersatz ist da: ${nach.ergebnis.lage.danach.stunden.gedeckt} gedeckt, wieder wie vor der Meldung.${nach.vonHand.length ? ` Von Hand bleibt: ${nach.vonHand.map((h) => h.text).join(" ")}` : ""}` : `Noch offen: ${nach.ergebnis.lage.danach.stunden.offen}. Die Handarbeit fehlt noch.`, gruen: nach.gruen, ergebnis: nach.ergebnis, gedaechtnis: prognoseMerken(r, o.id) });
    return schritte;
  },
  "kette.montag1600"(E, B, W, R) {
    const morgen = plusTage(E.heute, 1), da = B.schichten.filter((s) => s.tag === morgen).map((s) => s.schichtId);
    if (!da.length) return [{ t: "16:00", satz: "Morgen steht keine Schicht im Plan.", ergebnis: null }];
    const r1 = R([{ art: EREIGNIS.signal, code: "schicht_unbestaetigt", schichtIds: da }]), r2 = R([{ art: EREIGNIS.signal, code: "fahrt_nach_planaenderung", schichtIds: da }]), r3 = R([{ art: EREIGNIS.signal, code: "ln_fehlt", schichtIds: da }]);
    return [{ t: "16:14", satz: `Fehlt der Leistungsnachweis für morgen: ${zahlWort(r3)}`, ergebnis: r3 }, { t: "16:22", satz: `Fehlt morgen die Fahrt: ${zahlWort(r2)}`, ergebnis: r2 }, { t: "16:41", satz: `Bleibt morgen alles unbestätigt: ${zahlWort(r1)}`, ergebnis: r1 }];
  },
  "kette.vertretung"(E, B, W, R) {
    if (!Array.isArray(E.gruppen)) return [{ t: "07:00", satz: "Die Fahrgemeinschaften sind nicht gelesen.", ergebnis: null }];
    const ids = [...new Set(E.gruppen.flatMap((g) => liste(g.engagementIds)))];
    if (!ids.length) return [{ t: "07:00", satz: "Keine Schicht hängt diese Woche an einer Fahrgemeinschaft.", ergebnis: null }];
    const ohne = R([{ art: EREIGNIS.stundenOffen, glied: 4, bedingung: "fahrt", profil: "fahrgemeinschaft", schichtIds: ids }]), mit = R([]);
    return [{ t: "07:00", satz: `Niemand vertritt die Fahrgemeinschaft: ${zahlWort(ohne)}`, ergebnis: ohne }, { t: "07:01", satz: `Mit Vertretung: ${zahlWort(mit)}`, ergebnis: mit }];
  },
  "kette.wochenplan"(E, B, W, R) {
    const r = R([], { umfang: "alle" });
    return [{ t: "jetzt", satz: r.lage.vorher.minutenOffen ? `${r.lage.vorher.stunden.offen} sind offen. ${r.optionen.length ? `Der beste Entwurf deckt ${r.optionen[0].stunden.gerettet}.` : r.ohneOption.text}` : "Der Plan ist voll besetzt. Es gibt nichts zu entwerfen.", ergebnis: r }];
  },
  "netz.ereignisse"(E, B, W, R) {
    const s = B.schicht, morgen = plusTage(s.tag, 1);
    const acht = [
      ["Krankmeldung", { art: EREIGNIS.krank, personId: B.personId, von: s.tag }], ["Planänderung", { art: EREIGNIS.planAenderung, schichtId: s.schichtId, posten: s.posten.map((p, i) => (i ? p : { ...p, anzahl: p.anzahl + 1 })) }],
      ["Neuer Auftrag", auftragWie(s, morgen)], ["Baustellenende", { art: EREIGNIS.baustelleEnde, baustelle: s.baustelle, ab: s.tag }], ["Neue Person", { art: EREIGNIS.aufnahme, funktionen: [s.posten[0].funktion], ab: s.tag }],
      ["Nachweis läuft ab", { art: EREIGNIS.nachweisAb, personId: B.personId, ab: s.tag }], ["Leistungsnachweis abgelehnt", { art: EREIGNIS.lnAbgelehnt, baustelle: s.baustelle, schichtIds: [s.schichtId] }], ["Arbeitsunfall", { art: EREIGNIS.unfall, personId: B.personId, schichtId: s.schichtId, von: s.tag }],
    ];
    return acht.map(([t, e], i) => { const r = R([e]); return { t: `${i + 1} · ${t}`, satz: `${r.ereignisse[0] ? r.ereignisse[0].satz : (r.abgelehnt[0] || {}).grund || r.grund} ${zahlWort(r)}`, ergebnis: r }; });
  },
  "netz.unfall"(E, B, W, R) {
    const r = R([{ art: EREIGNIS.unfall, personId: B.personId, schichtId: B.schicht.schichtId, von: B.schicht.tag }]);
    return [{ t: "sofort", satz: r.alarm ? r.alarm.text : r.grund, ergebnis: r }, { t: "Woche", satz: zahlWort(r), ergebnis: r }, { t: "Ersatz", satz: r.optionen[0] ? r.optionen[0].satz : r.ohneOption.text, ergebnis: r }];
  },
  "netz.waswaere"(E, B, W, R) {
    const s = B.schicht, u = R([{ art: EREIGNIS.unfall, personId: B.personId, schichtId: s.schichtId, von: s.tag }]);
    const v = R([{ art: EREIGNIS.nachweisAb, personId: B.personId, ab: s.tag }]), a = R([1, 2, 3].map((n) => auftragWie(s, plusTage(s.tag, 1), n)));
    return [{ t: "Unfall", satz: zahlWort(u), ergebnis: u }, { t: "Niemand erneuert den Nachweis", satz: v.ohneOption && !v.summe.minuten ? v.ohneOption.text : zahlWort(v), ergebnis: v },
      { t: "Drei neue Aufträge", satz: a.optionen[0] ? `${a.lage.danach.stunden.offen} sind neu zu besetzen. ${a.optionen[0].satz}` : zahlWort(a), ergebnis: a }];
  },
  "netz.eskalation"(E, B, W, R) { const r = R([{ art: EREIGNIS.signal, code: "beleg_fehlt" }]); return [{ t: "1 bis 5 Tage", satz: `${r.ereignisse[0].satz} ${zahlWort(r)}`, ergebnis: r }]; },
  warum(E, B, W, R) {
    const s = B.besetzt[B.besetzt.length - 1], k = R([{ art: EREIGNIS.krank, personId: s.team[0].ressourceId, von: s.tag, bis: s.tag }]), l = R([{ art: EREIGNIS.signal, code: "ln_unterschrift_fehlt", schichtIds: [s.schichtId] }]);
    return [{ t: "krank", satz: `${zahlWort(k)} ${k.optionen[0] ? k.optionen[0].satz : ""}`.trim(), ergebnis: k }, { t: "danach", satz: `Ersatz ist da, aber die Unterschrift fehlt: ${zahlWort(l)}`, ergebnis: l }];
  },
  "zeit.rueckblick4"(E, B, W, R) {
    const da = new Set(liste(E.stand.weeks).map(montagVon)), mo = montagDes(E.heute);
    return [4, 3, 2, 1].map((n) => { const m = plusTage(mo, -7 * n); if (!da.has(m)) return { t: `Vor ${n} ${n === 1 ? "Woche" : "Wochen"}`, satz: "Nicht gelesen.", ergebnis: null };
      const r = R.rechner({ ...E, heute: m, jetzt: undefined }, []); return { t: `Vor ${n} ${n === 1 ? "Woche" : "Wochen"}`, satz: `${r.lage.vorher.stunden.gedeckt} von ${r.lage.vorher.stunden.gefordert} besetzt.`, ergebnis: r }; });
  },
  blicke(E, B, W, R) {
    const r = R([]), l = r.lage.vorher;
    return [{ t: "Woche", satz: `${l.stunden.gedeckt} von ${l.stunden.gefordert} besetzt, ${l.stunden.offen} offen.`, ergebnis: r }];
  },
  s011(E, B, W, R) {
    const r = R([{ art: EREIGNIS.unfall, personId: B.personId, schichtId: B.schicht.schichtId, von: B.schicht.tag }]), brauchtVerwaltung = r.optionen[0] && r.optionen[0].handarbeit.some((h) => h.profil === "verwaltung");
    return [{ t: "Mit Verwaltung", satz: r.optionen[0] ? r.optionen[0].satz : r.ohneOption.text, ergebnis: r },
      { t: "Ohne Verwaltung", satz: brauchtVerwaltung ? `Niemand trägt die Abwesenheit ein, also startet kein Ersatz: ${r.lage.danach.stunden.offen} bleiben offen.` : zahlWort(r), minutenOffen: r.lage.danach.minutenOffen, ergebnis: r }];
  },
  s015(E, B, W) {
    if (!Array.isArray(E.stand.qualis)) return [{ t: "Frist", satz: "Die Nachweise sind nicht gelesen.", ergebnis: null }];
    const alt = W.altTage || 30, neu = W.neuTage || 45, zahl = (n) => E.stand.qualis.filter((q) => q && q.ablauf && String(q.ablauf).slice(0, 10) >= E.heute && String(q.ablauf).slice(0, 10) <= plusTage(E.heute, n)).length;
    return [{ t: "Frist", satz: `Bei ${alt} Tagen meldet die App heute ${zahl(alt)} Nachweise, bei ${neu} Tagen ${zahl(neu)}. Eine Schicht ändert das nicht.`, anzahl: { alt: zahl(alt), neu: zahl(neu) }, ergebnis: null }];
  },
  s017(E, B, W, R) {
    const l = [auftragWie(B.schicht, plusTage(B.schicht.tag, 1)), ...B.personen.slice(0, 2).map((personId) => ({ art: EREIGNIS.krank, personId, von: B.schicht.tag })),
      ...(B.fahrzeugId ? [{ art: EREIGNIS.panne, fahrzeugId: B.fahrzeugId }] : []), ...(B.hausId ? [{ art: EREIGNIS.unterkunftWeg, hausId: B.hausId }] : [])], r = R(l);
    return [{ t: "alles zugleich", satz: zahlWort(r), ergebnis: r }, { t: "Wege", satz: r.optionen[0] ? r.optionen[0].satz : r.ohneOption.text, ergebnis: r }];
  },
  s019(E, B, W, R) { const r = R([{ art: EREIGNIS.planAenderung, schichtId: B.schicht.schichtId, faelltAus: true }]); return [{ t: "gemeldet", satz: `${r.ereignisse[0].satz} ${zahlWort(r)} Es sehen: ${r.profile.map((p) => p.label).join(", ")}.`, ergebnis: r }]; },
  s021(E, B, W, R) {
    const ids = [B.schicht.schichtId], je = (t, e) => { const r = R([e]); return { t, satz: zahlWort(r), ergebnis: r }; };
    return [je("Der Nachweis der Leistung fehlt", { art: EREIGNIS.signal, code: "ln_fehlt", schichtIds: ids }), je("Eine Person kann nicht mitfahren", { art: EREIGNIS.signal, code: "fahrt_nach_planaenderung", schichtIds: ids }),
      je("Krankmeldung für einen Tag", { art: EREIGNIS.krank, personId: B.personId, von: B.schicht.tag, bis: B.schicht.tag }), je("Ein Tankbeleg fehlt", { art: EREIGNIS.signal, code: "beleg_fehlt" })];
  },
};
const OHNE_FALL = new Set(["zeit.rueckblick4", "s015", "blicke", "kette.wochenplan", "netz.eskalation"]);

/** → { id, titel, schreibt:false, gelesen, grund, schritte: [{ t, satz, ergebnis|null, …}] } ; `wahl` : { personId } | { altTage, neuTage } ; `rechner` : rechnen, ou le même en tranches (planspielFassung/direkt/kommt/szenen.js) ; `beispiele` : beispieleWaehlen(eingang) déjà fait par l'appelant qui joue plusieurs scènes sur le même état */
export function szenarioRechnen(id, eingang, { wahl = {}, opt = {}, rechner = rechnen, beispiele = null } = {}) {
  const titel = SZENARIEN[id], kopf = { id, titel: titel || null, schreibt: false };
  if (!titel) return { ...kopf, gelesen: false, grund: "Dieses Szenario gibt es nicht.", schritte: [] };
  const B0 = beispiele || beispieleWaehlen(eingang), B = B0 && { ...B0 };
  if (!B) return { ...kopf, gelesen: false, grund: "Der Wochenplan ist nicht gelesen.", schritte: [] };
  if (!B.schicht && !OHNE_FALL.has(id)) return { ...kopf, gelesen: true, grund: KEIN_FALL, schritte: [] };
  if (wahl.personId) { const s = B.besetzt.find((x) => x.team.some((z) => z.ressourceId === String(wahl.personId))); if (s) { B.schicht = s; B.personId = String(wahl.personId); } }
  return { ...kopf, gelesen: true, grund: null, schritte: BAU[id](eingang, B, wahl, Object.assign((e, o = {}) => rechner(eingang, e, { ...opt, ...o }), { rechner })) };
}
