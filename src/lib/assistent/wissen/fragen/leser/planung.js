// JOSAN · Fragen des Katalogs : PLANUNG (plan-f4 … plan-f10). Les calculs sont ceux du Wochenplan (woche.js, wochePruefen.js, schichtVollstaendig.js, arbzg.js).
// plan-f1 à plan-f3, un jour : la famille « tageslage » du Faktenraum répond (cartes, fonctions, disponibilités) ; ici, seulement la semaine, le mois et la Baustelle dits.
import { ruheVerstoesse } from "../../../../woche.js";
import { sollLueckenDerWoche } from "../../../../../modules/einsatzsteuerung/sollZuTun.js";
import { wocheLuecken, lueckeKurz } from "../../../../schichtVollstaendig.js";
import { istNachtEinsatz } from "../../../../planung/planLeser1225.js";
import { dayDate, isoDay } from "../../../../dates.js";
import { namensSchluessel, gleicherName } from "../../../../format.js";
import { istBuero } from "../../../../einsatzbereich.js";
import { funktionsLabel } from "../../../../funktionen.js";
import { wochenStatus } from "../../../../../modules/bestaetigung/logic.js"; import { geltendeAntworten } from "../../../../planung/absageImPlan1223.js"; import { nichtAntretenPruefer, personenLage } from "../../../../../modules/abwesenheit/trittAn1224.js";
import { aktionLabel } from "../../../../../modules/verlauf/aktionen.js";
import { stadtZeigen } from "../../../../../modules/planspielFassung/josan/oeffnen.js";
import { BUERO_PROFILE } from "../../szenario.js";
import { zeitDer } from "./abfrage1224.js";
import { montagVon, satz, zaehlen, zahlWort, zeitraum, schichtenIn, wochenIn, wochenUm, inZeit, beruehrt, istOrt, istPerson, datum, tagWort, uhr, txt, liste, lebt, einmal, zahl, stunden, zeitpunkt, tagVon, plusTage, rueckfrage, aktive, nichtGelesen, sehenKann, zeitraumDavor, bewegung, offenePostenMit, offenWort, ding, tagDing } from "../werkzeug.js"; import { ABWESEND, nachtPosten, montagDer } from "./abwesend1226.js";

const PLAN = { view: "plan" };
const nachTag = (a, b) => a.iso.localeCompare(b.iso) || txt(a.von).localeCompare(txt(b.von));
const ohneWoche = (x, z) => (wochenIn(x, z).length ? null : satz(`${z.wort}: Dafür gibt es noch keinen Wochenplan.`, [], { ziel: PLAN }));
const ortWort = (x) => (x.f.baustelle ? ` auf ${x.f.baustelle}` : "");
/** « davon 3 ab heute » : le nombre est celui de la période entière, comme à l'écran ; ce qui se règle encore est dit à part. Rien, si toute la période est devant ou derrière. */
const davonAbHeute = (x, z, l) => { if (!(z.von < x.heute && z.bis >= x.heute) || !l.length) return ""; const n = l.filter((e) => e.iso >= x.heute).length; return n === l.length ? ", alle ab heute" : `, davon ${n} ab heute`; };
/** D'abord ce qui vient, puis ce qui est passé. */
const erstKommend = (x, l) => [...l.filter((e) => e.iso >= x.heute), ...l.filter((e) => e.iso < x.heute)];
/** Une semaine en cours se regarde à partir d'aujourd'hui, sauf si elle a été nommée. */
const abHeute = (x, z) => (x.f.zeit.genannt || z.von >= x.heute ? z : { ...z, von: x.heute, wort: `${z.wort}, ab heute` });

const weit = (f) => ["woche", "monat", "spanne"].includes(f.zeit.genannt);
// Eine Nacht (ArbZG § 2) : die Regel steht im gemeinsamen Leser des Plans (planLeser1225.js).
export { istNachtEinsatz, nachtPosten };
export const PLANUNG = {
  "plan-f1": {
    titel: "Wer arbeitet", quelle: "Wochenplan", braucht: ["plan"], familie: true, nurWenn: (f) => weit(f) || !!f.baustelle || !!f.person,
    leser(x) {
      const z = zeitraum(x.f, "tag"), leer = ohneWoche(x, z); if (leer) return leer;
      const l = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle) && (!x.f.person || gleicherName(e.name, x.f.person))), je = new Map();
      if (x.f.person) return satz(l.length ? `${x.f.person} arbeitet ${z.von === z.bis ? `am ${z.wort}` : `in ${z.wort}`}${ortWort(x)}.`.replace("in KW", "in der KW") : `${x.f.person} hat ${z.von === z.bis ? `am ${z.wort}` : "in dieser Zeit"}${ortWort(x)} keine Schicht.`, l.sort(nachTag).map((e) => ({ text: [z.von === z.bis ? "" : tagWort(e.iso), e.baustelle, uhr(e), txt(e.funktion) ? funktionsLabel(e.funktion) : ""].filter(Boolean).join(", "), ziel: PLAN })), { ziel: PLAN });
      for (const e of l) { const k = `${e.iso}|${e.baustelle}|${uhr(e)}`; if (!je.has(k)) je.set(k, { e, wer: [] }); je.get(k).wer.push(`${e.name}${txt(e.funktion) ? ` (${funktionsLabel(e.funktion)})` : ""}`); }
      const wer = einmal(l.map((e) => e.name));
      if (!wer.length) return satz(`${z.wort}${ortWort(x)}: Niemand ist eingeplant.`, [], { ziel: PLAN });
      return satz(`${z.wort}${ortWort(x)}: ${zahlWort(wer.length, "Person arbeitet", "Personen arbeiten")}.`,
        [...je.values()].sort((a, b) => nachTag(a.e, b.e)).map(({ e, wer: w }) => ({ text: `${[z.von === z.bis ? "" : tagWort(e.iso), e.baustelle, uhr(e)].filter(Boolean).join(", ")}: ${einmal(w).join(", ")}`, ziel: PLAN })), { ziel: PLAN });
    },
  },
  "plan-f2": {
    titel: "Wer ist frei", quelle: "Wochenplan, Stammdaten, genehmigte Abwesenheiten", braucht: ["plan", "stammdaten", "antraege"], familie: true, nurWenn: weit,
    leser(x) {
      const z = zeitraum(x.f), leer = ohneWoche(x, z); if (leer) return leer;
      const drin = new Set(schichtenIn(x, z).map((e) => namensSchluessel(e.name)));
      const weg = new Set(x.q.antraege.filter((a) => lebt(a) && (a.typ === "urlaub" ? txt(a.status) === "genehmigt" : ["krank", "abwesend"].includes(a.typ) && ["genehmigt", "eingereicht", "in_pruefung"].includes(txt(a.status))) && beruehrt(a.von, a.bis, z)).map((a) => namensSchluessel(a.name)));
      const frei = aktive(x).filter((m) => !istBuero(m) && !drin.has(namensSchluessel(m.name)) && !weg.has(namensSchluessel(m.name))).map((m) => txt(m.name)).sort((a, b) => a.localeCompare(b));
      return satz(frei.length ? `${z.wort}: ${zahlWort(frei.length, "Person hat", "Personen haben")} keine Schicht und keine Abwesenheit.` : `${z.wort}: Niemand ist die ganze Zeit frei.`, frei.map((n) => ({ text: n, ziel: PLAN })), { ziel: PLAN, max: 20 });
    },
  },
  "plan-f3": { titel: "Wer kann", quelle: "Wochenplan, Funktionen, Verfügbarkeit", braucht: ["plan"], familie: true, nurWenn: () => false, leser: () => null },
  "plan-f4": {
    titel: "Schicht-Bestätigungen", quelle: "Wochenplan, Zusagen der Mitarbeiter", braucht: ["plan"], gern: ["bestStand"],
    leser(x) {
      const z = zeitraum(x.f), leer = ohneWoche(x, z); if (leer) return leer; if (x.welt.ungelesen && x.welt.ungelesen.fehlt("antworten")) return nichtGelesen(this.titel, "Die Zusagen konnten gerade nicht gelesen werden. Das ist keine Null.", PLAN);
      const alle = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle) && istPerson(x, e.name, e.maId)), ziel = PLAN;
      const grenze = /plan\b.*(?:gesehen|gelesen|geöffnet|aufgemacht)/iu.test(txt(x.f.roh)) ? { grenze: "Ob jemand den Plan geöffnet hat, sehe ich nicht. Gezählt ist, wer seine Schicht noch nicht bestätigt hat." } : {};
      if (!alle.length) return satz(`${z.wort}${ortWort(x)}: keine Schicht geplant.`, [], { ziel });
      // « 4 offen » und « 1 abgelehnt » stehen im Schirm Bestätigungen getrennt : ein Nein ist keine fehlende Antwort.
      const B = x.q.bestStand, je = new Map(), nein = (e) => { if (!B) return false; if (!je.has(e.week)) je.set(e.week, geltendeAntworten({ week: e.week, statusMap: wochenStatus(e.week, B.conf, B.conf2), msgs: B.absagen || null, mitarbeiter: x.leute })); return (je.get(e.week).get(e.id) || {}).st === "abgelehnt"; };
      const wartet = erstKommend(x, alle.filter((e) => e.unbestaetigt).sort(nachTag)), abgesagt = erstKommend(x, schichtenIn(x, z, { alle: true }).filter((e) => istOrt(x, e.baustelle) && istPerson(x, e.name, e.maId) && nein(e)).sort(nachTag)), weg = new Set(abgesagt.map((e) => e.id)), lage = personenLage(), jeW = new Map();
      // 25.12. (SMART-1) : wer an dem Tag abwesend ist, schuldet keine Zusage ; der Schirm « Unbestätigt » und der Knopf im Zwilling zählen ihn auch nicht. Gesagt wird es trotzdem.
      const fort = (e) => { if (!e.week) return false; if (!jeW.has(e.week)) jeW.set(e.week, nichtAntretenPruefer({ monday: e.week.monday, lage, beendet: false })); return jeW.get(e.week)(e) === "abwesend"; }, ohne = wartet.filter((e) => !weg.has(e.id) && fort(e)), offen = wartet.filter((e) => !weg.has(e.id) && !fort(e));   // un non d'hier reste un non : l'écran le compte aussi
      if (/abgesagt|abgelehnt/i.test(x.f.text)) return satz(abgesagt.length ? `${z.wort}${ortWort(x)}: ${zahlWort(abgesagt.length, "Schicht ist", "Schichten sind")} abgesagt.` : B ? `${z.wort}${ortWort(x)}: ${x.f.person ? `${x.f.person} hat keine` : "Niemand hat eine"} Schicht abgesagt.` : "Absagen: nicht gelesen.", abgesagt.map((e) => ({ text: `${e.name}: ${tagWort(e.iso)}, ${[uhr(e), e.baustelle].filter(Boolean).join(", ")}`, ziel })), { ziel });
      const dazu = `${abgesagt.length ? `, dazu ${abgesagt.length} abgelehnt` : ""}${ohne.length ? `. ${einmal(ohne.map((e) => e.name)).join(", ")}: abwesend, dort braucht es ${ohne.length === 1 ? "für 1 Schicht" : `für ${ohne.length} Schichten`} einen Ersatz statt einer Zusage` : ""}`;
      if (!offen.length && !abgesagt.length) return satz(ohne.length ? `${z.wort}${ortWort(x)}: keine Zusage fehlt${dazu}.` : `${z.wort}${ortWort(x)}: alle ${alle.length} geplanten Schichten sind bestätigt.`, [], { ziel, ...grenze });
      if (/wie ?viele/i.test(txt(x.f.roh)) && /(?:bestätigt|zugesagt)/i.test(txt(x.f.roh)) && !/unbestätigt|nicht|offen|fehl/i.test(txt(x.f.roh))) { const n = alle.filter((e) => !e.unbestaetigt && !weg.has(e.id)).length; return satz(`${z.wort}${ortWort(x)}: ${n} von ${n + offen.length + abgesagt.length + ohne.length} Schichten sind bestätigt.`, [...offen, ...abgesagt].map((e) => ({ text: `${weg.has(e.id) ? "Abgelehnt" : "Noch offen"}: ${e.name}, ${tagWort(e.iso)}`, ziel })), { ziel }); }
      const wer = einmal(offen.map((e) => e.name));
      return satz(offen.length ? `${z.wort}${ortWort(x)}: ${zahlWort(offen.length, "Schicht ist", "Schichten sind")} noch nicht bestätigt (${zahlWort(wer.length, "Person", "Personen")})${davonAbHeute(x, z, offen)}${dazu}.` : `${z.wort}${ortWort(x)}: ${zahlWort(abgesagt.length, "Schicht ist", "Schichten sind")} abgelehnt, sonst fehlt keine Antwort${ohne.length ? dazu.replace(/^, dazu \d+ abgelehnt/, "") : ""}.`,
        [...offen, ...abgesagt].map((e) => ({ text: `${e.name}: ${tagWort(e.iso)}, ${[uhr(e), e.baustelle].filter(Boolean).join(", ")}${weg.has(e.id) ? " (abgelehnt)" : ""}`, ziel, ...(weg.has(e.id) || !txt(e.maId) ? {} : ding(`mitarbeiter:${txt(e.maId)}`, e.name, { id: e.maId, name: e.name })) })), { ziel, ...grenze });
    },
  },
  "plan-f5": {
    titel: "Ruhezeit", quelle: "Wochenplan (Zeiten der Schichten, 11 Stunden Ruhe nach dem Arbeitszeitgesetz)", braucht: ["plan"],
    leser(x) {
      const z = zeitraum(x.f), leer = ohneWoche(x, z); if (leer) return leer;
      const [vj, vm, vt] = z.von.split("-").map(Number), [bj, bm, bt] = z.bis.split("-").map(Number);
      const l = ruheVerstoesse({ weeks: wochenUm(x, z.von, z.bis) }, new Date(vj, vm - 1, vt), new Date(bj, bm - 1, bt, 23, 59, 59)).filter((r) => istPerson(x, r.name, r.zuE && r.zuE.maId) && istOrt(x, r.zuE && r.zuE.baustelle));
      const wann = (e) => `${datum(isoDay(dayDate(e.monday, e.tag)))} ${uhr(e)}`;
      if (!l.length) return satz(`${z.wort}: ${x.f.person ? `${x.f.person} hat nie` : "Niemand hat"} weniger als 11 Stunden Ruhe zwischen zwei Schichten.`, [], { ziel: PLAN, grenze: "Schichten ohne Uhrzeit kann ich nicht prüfen." });
      const wer = einmal(l.map((r) => r.name));
      return satz(`${z.wort}: ${zahlWort(wer.length, "Person hat", "Personen haben")} zu wenig Ruhe.`,
        l.map((r) => ({ text: `${r.name}: ${r.ueberschneidung ? "zwei Schichten überschneiden sich" : `nur ${zahl(r.gap, Number.isInteger(r.gap) ? 0 : 1)} Stunden Ruhe`}, ${wann(r.vonE)}, dann ${wann(r.zuE)}`, ziel: PLAN })), { ziel: PLAN });
    },
  },
  "plan-f6": {
    titel: "Offene Posten", quelle: "Wochenplan (offene Posten, Sollbesetzung)", braucht: ["plan"],
    leser(x) {
      const z = abHeute(x, zeitraum(x.f)), leer = ohneWoche(x, z); if (leer) return leer;
      const W = wochenIn(x, z), nurNacht = /\bnacht(?:s|schicht\w*)?\b/iu.test(txt(x.f.text));   // « Ist die Nachtschicht am Freitag voll besetzt? » : nur die Nacht, nie der offene Posten am Tag
      const posten = W.flatMap((w) => offenePostenMit(w)).filter((p) => inZeit(p.iso, z) && istOrt(x, p.baustelle) && (!nurNacht || nachtPosten(p)));   // 24.12 : aussi les Schichten sans personne et sans fonction
      const soll = nurNacht ? [] : W.flatMap((w) => sollLueckenDerWoche(w) || []).filter((p) => inZeit(p.datum, z) && istOrt(x, p.baustelle));
      const n = posten.reduce((s, p) => s + p.offen.reduce((t, o) => t + o.anzahl, 0), 0), m = soll.reduce((s, p) => s + (Number(p.fehlt) || 0), 0);
      if (nurNacht) {
        const da = schichtenIn(x, z).filter(istNachtEinsatz).filter((e) => istOrt(x, e.baustelle)), orte = einmal(da.map((e) => txt(e.baustelle)).filter(Boolean)), grenze = "Die Sollbesetzung kennt keine Uhrzeit, sie ist hier nicht mitgezählt.";
        if (!n) return satz(da.length ? `${z.wort}${ortWort(x)}: Die Nachtschichten sind besetzt, ${zahlWort(einmal(da.map((e) => txt(e.name))).length, "Person", "Personen")} auf ${zahlWort(orte.length, "Baustelle", "Baustellen")}.` : `${z.wort}${ortWort(x)}: Es ist keine Nachtschicht geplant.`, orte.map((o) => ({ text: `${o}: ${einmal(da.filter((e) => txt(e.baustelle) === o).map((e) => txt(e.name))).join(", ")}`, ziel: PLAN })), { ziel: PLAN, ...(da.length ? { grenze } : {}) });
      }
      if (!n && !m) return satz(`${z.wort}${ortWort(x)}: Alle geplanten Posten sind besetzt.`, [], { ziel: PLAN });
      const zeilen = [
        ...posten.map((p) => ({ iso: p.iso, text: `${tagWort(p.iso)}, ${p.baustelle || "ohne Baustelle"}${p.uhrzeit ? `, ${p.uhrzeit}` : ""}: ${offenWort(p)}`, ziel: PLAN, ...ding(tagDing("schicht", p.iso, p.block), p.baustelle) })),
        ...soll.map((p) => ({ iso: p.datum, text: `${tagWort(p.datum)}, ${p.baustelle || "ohne Baustelle"}: ${p.fehlt} × ${p.funktion} fehlt laut Sollbesetzung`, ziel: PLAN })),
      ].sort((a, b) => txt(a.iso).localeCompare(txt(b.iso))).map((r) => { const o = { ...r }; delete o.iso; return o; });
      return satz(`${z.wort}${ortWort(x)}: ${zahlWort(n, "Posten ist", "Posten sind")} ohne Person${m ? `, dazu ${m} unter der Sollbesetzung` : ""}.`, zeilen, { ziel: PLAN });
    },
  },
  "plan-f7": {
    titel: "Unvollständige Schichten", quelle: "Wochenplan (fehlende Angaben je Schicht)", braucht: ["plan"],
    leser(x) {
      const z = zeitraum(x.f), leer = ohneWoche(x, z); if (leer) return leer;
      const alle = wochenIn(x, z).flatMap((w) => (wocheLuecken(w) || []).map((e) => {
        const b = w.blocks[e.bi] || {}, T = b.titles || [];
        return { ...e, weekTag: w.tag, iso: isoDay(dayDate(w.monday, e.d)), baustelle: txt(T[e.d]) || txt(T.find(Boolean)) };
      })).filter((e) => inZeit(e.iso, z) && istOrt(x, e.baustelle)).sort((a, b) => a.iso.localeCompare(b.iso)), l = erstKommend(x, alle);
      if (!l.length) return satz(`${z.wort}${ortWort(x)}: Alle Schichten sind vollständig.`, [], { ziel: PLAN });
      return satz(`${z.wort}${ortWort(x)}: ${zahlWort(l.length, "Schicht ist", "Schichten sind")} unvollständig${davonAbHeute(x, z, l)}.`,
        l.map((e) => ({ text: `${tagWort(e.iso)}, ${e.baustelle || "ohne Baustelle"}: ${einmal(e.luecken.map((y) => lueckeKurz(y))).join(", ")}`, ziel: { view: "plan", weekTag: e.weekTag, bi: e.bi } })), { ziel: PLAN });
    },
  },
  "plan-f8": ABWESEND,
  "plan-f9": {
    titel: "Nächte", quelle: "Wochenplan (mehr als zwei Stunden zwischen 23 und 6 Uhr)", braucht: ["plan"],
    leser(x) {
      const z = zeitraum(x.f, "monat");
      const naechteIn = (zeit) => schichtenIn(x, zeit).filter(istNachtEinsatz).filter((e) => istOrt(x, e.baustelle)).sort(nachTag), nacht = naechteIn(z);
      if (x.f.person) {
        const l = nacht.filter((e) => istPerson(x, e.name, e.maId)), n = einmal(l.map((e) => e.iso)).length, d = zeitraumDavor(x, z), alt = d ? einmal(naechteIn(d).filter((e) => istPerson(x, e.name, e.maId)).map((e) => e.iso)).length : 0;
        return satz(`${x.f.person} hat im Zeitraum ${z.wort} ${n ? zahlWort(n, "Nacht", "Nächte") : "keine Nacht"} im Plan${bewegung(d, n, alt)}.`, l.map((e) => ({ text: `${tagWort(e.iso)}: ${uhr(e)}, ${e.baustelle}`, ziel: PLAN })), { ziel: PLAN });
      }
      const je = new Map(); for (const e of nacht) { if (!je.has(e.name)) je.set(e.name, new Set()); je.get(e.name).add(e.iso); }
      if (/hintereinander|nacheinander|am stück|in folge/iu.test(txt(x.f.roh || x.f.text))) {   // « Ist jemand zwei Nächte hintereinander dran? »
        const kette = (t) => [...t].sort().reduce((r, iso) => { const k = r.length && plusTage(r.at(-1).at(-1), 1) === iso ? r.at(-1) : null; if (k) k.push(iso); else r.push([iso]); return r; }, []).sort((a, b) => b.length - a.length)[0], R = [...je].map(([n, t]) => ({ n, k: kette(t) })).filter((p) => p.k.length > 1).sort((a, b) => b.k.length - a.k.length || a.n.localeCompare(b.n));
        return satz(R.length ? `${z.wort}: ${zahlWort(R.length, "Person hat", "Personen haben")} mehrere Nächte hintereinander. Am längsten ${R[0].n}, ${zahlWort(R[0].k.length, "Nacht", "Nächte")}.` : `${z.wort}: Niemand hat zwei Nächte hintereinander.`, R.map((p) => ({ text: `${p.n}: ${zahlWort(p.k.length, "Nacht", "Nächte")}, ${datum(p.k[0])} bis ${datum(p.k.at(-1))}`, ziel: PLAN })), { ziel: PLAN, max: 20 });
      }
      const l = [...je].map(([name, t]) => [name, t.size]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      return satz(l.length && !/\b(?:wie ?viele?|anzahl)\b/i.test(txt(x.f.roh)) ? `${x.f.baustelle ? `${x.f.baustelle}, ` : ""}${z.wort}: ${zahlWort(l.length, "Person hat", "Personen haben")} Nächte im Plan.` : l.length ? `${x.f.baustelle ? `${x.f.baustelle}, ` : ""}${z.wort}: ${zahlWort(l.reduce((s, [, n]) => s + n, 0), "Nacht", "Nächte")} im Plan, von ${zahlWort(l.length, "Person", "Personen")}.` : `${z.wort}: Keine Nacht im Plan.`, l.map(([name, n]) => ({ text: `${name}: ${zahlWort(n, "Nacht", "Nächte")}`, ziel: PLAN })), { ziel: PLAN });
    },
  },
  "plan-f11": {
    titel: "Die Woche in Zahlen", quelle: "Wochenplan (geplante Schichten)", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      if (/^endet\b/.test(x.f.text)) {   // le dernier jour planifié de chaque Baustelle, dans le plan chargé ; ce n'est pas la fin du contrat, et la réponse le dit
        const ende = new Map(); for (const e of schichtenIn(x, { von: x.heute, bis: plusTage(x.heute, 365) })) { const k = txt(e.baustelle); if (k && (!ende.has(k) || ende.get(k) < e.iso)) ende.set(k, e.iso); }
        const r = [...ende].sort((a, b) => (x.f.zuletzt ? b[1].localeCompare(a[1]) : a[1].localeCompare(b[1])) || a[0].localeCompare(b[0])); if (!r.length) return satz("Ab heute steht keine Baustelle im geladenen Plan.", [], { ziel: PLAN });
        const n = r.filter((e) => e[1] === r[0][1]).map((e) => e[0]); return satz(`Im geladenen Plan endet ${x.f.zuletzt ? "zuletzt" : "zuerst"}: ${n.join(", ")}, letzte Schicht am ${tagWort(r[0][1])}.`, r.slice(n.length).map(([k, d]) => ({ text: `${k}: ${tagWort(d)}`, ziel: PLAN })), { ziel: PLAN, grenze: "Das ist die letzte geplante Schicht. Spätere Wochen sind vielleicht noch nicht geplant." });
      }
      const z = zeitraum(x.f), leer = ohneWoche(x, z); if (leer) return leer;
      const l = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle) && istPerson(x, e.name, e.maId)), wort = `${z.wort}${ortWort(x)}`;
      const je = new Map(); for (const e of l) { const k = txt(e.baustelle) || "ohne Baustelle"; if (!je.has(k)) je.set(k, { net: 0, wer: [] }); const g = je.get(k); g.net += e.net || 0; g.wer.push(e.name); }
      if (/verloren|ausgefallen/i.test(x.f.text || "")) return { gemessen: false, recht: true, kopf: "Verlorene Stunden rechnet nur der Digitale Zwilling.", zeilen: [], ziel: PLAN, grenze: sehenKann(BUERO_PROFILE.filter((p) => stadtZeigen(p)), x.drole) };
      if (/gefahr|gefähr|risiko|danger|risk|zagro|tehlike|pericol/i.test(x.f.text || "")) return { gemessen: false, recht: true, kopf: "Stunden in Gefahr rechnet nur der Digitale Zwilling.", zeilen: [], ziel: PLAN, grenze: sehenKann(BUERO_PROFILE.filter((p) => stadtZeigen(p)), x.drole) };
      if (/geleistet/.test(x.f.text)) {   // « gebraucht », « gearbeitet » : was vorbei ist, nie die geplanten Tage danach
        const b = l.filter((e) => e.iso < x.heute), n = b.reduce((s, e) => s + (e.net || 0), 0), jeB = new Map(); for (const e of b) jeB.set(txt(e.baustelle) || "ohne Baustelle", (jeB.get(txt(e.baustelle) || "ohne Baustelle") || 0) + (e.net || 0));
        const w = z.bis >= x.heute ? `${z.wort} bis gestern${ortWort(x)}` : wort; return satz(b.length ? `${w}: ${stunden(n)} gearbeitet, in ${zahlWort(b.length, "Schicht", "Schichten")}.` : `${w}: Noch keine beendete Schicht.`, [...jeB].sort((a, c) => c[1] - a[1]).map(([k, m]) => ({ text: `${k}: ${stunden(m)}`, ziel: PLAN })), { ziel: PLAN, max: 12, grenze: "Gezählt nach dem Wochenplan, ohne Pause. Die bestätigten Ist-Zeiten stehen in der Zeiterfassung." });
      }
      const std = (min) => `${zahl(min / 60, Number.isInteger(min / 60) ? 0 : 1)} Std.`, net = l.reduce((s, e) => s + (e.net || 0), 0);
      const zeilen = [...je].sort((a, b) => b[1].net - a[1].net || a[0].localeCompare(b[0])).map(([k, g]) => ({ text: `${k}: ${std(g.net)}, ${zahlWort(einmal(g.wer).length, "Person", "Personen")}`, ziel: PLAN }));
      if (!l.length) return satz(`${wort}: Es ist keine Schicht geplant.`, [], { ziel: PLAN });
      if (/beginnt/i.test(x.f.text)) {   // « Welche Baustelle beginnt am Montag? » : pas au plan les quatre semaines d'avant
        const frueher = new Set(schichtenIn(x, { von: plusTage(z.von, -28), bis: plusTage(z.von, -1) }).map((e) => txt(e.baustelle))), neu = [...je.keys()].filter((k) => !frueher.has(k));
        return satz(`${wort}: ${neu.length ? zahlWort(neu.length, "Baustelle beginnt", "Baustellen beginnen") : "Keine Baustelle beginnt"} neu.`, neu.map((k) => ({ text: `${k}: ${zahlWort(einmal(je.get(k).wer).length, "Person", "Personen")}`, ziel: PLAN })), { ziel: PLAN, grenze: "Neu heißt: in den vier Wochen davor stand sie nicht im Plan." });
      }
      const d = zeitraumDavor(x, z), alt = d ? schichtenIn(x, d).filter((e) => istOrt(x, e.baustelle) && istPerson(x, e.name, e.maId)) : [], netAlt = alt.reduce((s, e) => s + (e.net || 0), 0), orteAlt = new Set(alt.map((e) => txt(e.baustelle) || "ohne Baustelle")).size;
      return satz(/stunde|std|heure|hour|saat|godzin|\bore/i.test(x.f.text || "") ? `${wort}: ${std(net)} sind geplant${bewegung(d, net, netAlt, std)}.` : `${wort}: ${zahlWort(je.size, "Baustelle ist", "Baustellen sind")} im Plan${bewegung(d, je.size, orteAlt)}.`, zeilen, { ziel: PLAN, max: 12 });
    },
  },
  "plan-f12": {
    titel: "Geplante Stunden einer Person", quelle: "Wochenplan (geplante Stunden ohne Pause)", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      const z = zeitraum(x.f), leer = ohneWoche(x, z); if (leer) return leer;
      if (!x.f.person) return rueckfrage(`${z.wort}: Für welche Person?`, einmal(schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle)).map((e) => e.name)).sort((a, b) => a.localeCompare(b)));
      const l = schichtenIn(x, z).filter((e) => istPerson(x, e.name, e.maId) && istOrt(x, e.baustelle)).sort(nachTag), ohne = l.filter((e) => !(e.net > 0)).length, net = l.reduce((s, e) => s + (e.net || 0), 0);
      if (!l.length) return satz(`${z.wort}: ${x.f.person} hat keine Schicht im Plan.`, [], { ziel: PLAN });
      return satz(`${z.wort}: ${x.f.person} ist für ${stunden(net)} geplant, in ${zahlWort(l.length, "Schicht", "Schichten")}.`, l.map((e) => ({ text: `${tagWort(e.iso)}: ${uhr(e) || "ohne Uhrzeit"}, ${txt(e.baustelle)}${e.net > 0 ? `, ${stunden(e.net)}` : ""}`, ziel: PLAN })), { ziel: PLAN, grenze: `Geplant, ohne Pause. Was wirklich gearbeitet wurde, steht in der Zeiterfassung.${ohne ? ` ${zahlWort(ohne, "Schicht hat", "Schichten haben")} keine Uhrzeit.` : ""}` });
    },
  },
  "plan-f13": {
    titel: "Schichten im Zeitraum", quelle: "Wochenplan (Einsätze der Personen)", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      let z = !x.f.zeit.genannt && /\bjahr/i.test(txt(x.f.roh)) ? zeitDer(x, "woche") : zeitraum(x.f); if (/durchgeführt|gearbeitet|geleistet|gelaufen|gemacht/i.test(txt(x.f.roh)) && z.von < x.heute && z.bis >= x.heute) z = { ...z, bis: plusTage(x.heute, -1), wort: `${z.wort}, bis gestern` };
      const leer = ohneWoche(x, z); if (leer) return leer;
      const l = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle) && (!x.f.kunde || txt(e.kunde).toLowerCase() === x.f.kunde.toLowerCase()) && istPerson(x, e.name, e.maId)), wer = einmal(l.map((e) => e.name)), je = zaehlen(l, (e) => txt(e.baustelle));
      if (x.f.person) return satz(l.length ? `${z.wort}${ortWort(x)}${x.f.kunde ? ` für ${x.f.kunde}` : ""}: ${x.f.person} hat ${zahlWort(l.length, "Schicht", "Schichten")} im Plan.` : `${z.wort}${ortWort(x)}${x.f.kunde ? ` für ${x.f.kunde}` : ""}: ${x.f.person} hat keine Schicht im Plan.`, [...l].sort(nachTag).map((e) => ({ text: `${tagWort(e.iso)}: ${uhr(e) || "ohne Uhrzeit"}, ${txt(e.baustelle)}`, ziel: PLAN })), { ziel: PLAN, max: 31 });
      const da = wochenIn(x, z).map((w) => montagVon(w)), weg = new Set(); for (let d = z.von, i = 0; d <= z.bis; d = plusTage(d, 1), i += 1) if (!da.some((m) => m <= d && plusTage(m, 6) >= d)) weg.add(montagDer(d)); const fehlt = weg.size;
      return satz(l.length ? `${z.wort}${ortWort(x)}${x.f.kunde ? ` für ${x.f.kunde}` : ""}: ${fehlt ? "Mindestens " : ""}${zahlWort(l.length, "Schicht", "Schichten")} von ${zahlWort(wer.length, "Person", "Personen")}.` : `${z.wort}${ortWort(x)}${x.f.kunde ? ` für ${x.f.kunde}` : ""}: Es ist keine Schicht geplant.`,
        je.length > 1 ? je.map(([b, n]) => ({ text: `${b}: ${zahlWort(n, "Schicht", "Schichten")}`, ziel: PLAN })) : [], { ziel: PLAN, grenze: `Gezählt ist jede Schicht jeder Person.${fehlt ? ` ${zahlWort(fehlt, "Woche ist", "Wochen sind")} nicht geladen und ${fehlt === 1 ? "fehlt" : "fehlen"} hier.` : ""}` });
    },
  },
  "plan-f10": {
    titel: "Änderungen im Plan", quelle: "Verlauf (Bereich Einsatzplanung)", braucht: ["verlauf"], auch: ["verlauf"], auchFrei: ["einsatzleiter"],   // Chef 24.12., 18:44, Recht 5 : die Einsatzleitung sieht, was sich IM PLAN geändert hat (nur Bereich Einsatzplanung, der Filter unten)
    leser(x) {
      const z = seitWann(x), ziel = { view: x.drole === "einsatzleiter" ? "plan" : "verlauf" };
      const l = liste(x.q.verlauf).filter((e) => ["plan", "planung"].includes(txt(e.domaene)) && tagVon(e.ts) >= z).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts)));
      if (!l.length) return satz(`Seit ${datum(z)} steht im Verlauf keine Änderung am Plan.`, [], { ziel });
      return satz(`Seit ${datum(z)}: ${zahlWort(l.length, "Änderung", "Änderungen")} am Plan.`, l.map((e) => ({ text: verlaufZeile(e), ziel })), { ziel });
    },
  },
};
export const seitWann = (x) => (x.f.zeit.genannt === "spanne" ? x.f.zeit.spanne.von : x.f.zeit.genannt === "tag" ? x.f.zeit.tag : x.f.zeit.genannt === "woche" ? x.f.zeit.woche.montag : plusTage(x.heute, -1));
/** Eine innere Kennung (« aufgabe:pa-td-4:erinnerung ») sagt niemandem etwas : sie bleibt weg. */
const lesbar = (ref) => (/^[\w-]+(?::[\w-]+)+$|^[a-z]{1,4}-[a-z0-9-]*\d[a-z0-9-]*$|^[0-9a-f-]{16,}$/i.test(ref) && !/^KW ?\d|^A-\d/i.test(ref) ? "" : ref);
/** Eine verschickte Mitteilung oder Erinnerung ist keine Änderung. */
export const istAenderung = (e) => !/^notifications?_gesendet$|erinner/.test(txt(e.aktion));
export const verlaufZeile = (e) => [zeitpunkt(e.ts), aktionLabel(e.aktion) || txt(e.aktion), lesbar(txt(e.ref)), txt(typeof e.akteur === "string" ? e.akteur : (e.akteur || {}).name).replace(/^\S+@\S+$/, "Konto ohne Namen")].filter(Boolean).join(", ");
/** « Welche Person? » : la réponse demande au lieu de deviner. */
export const welchePerson = (was) => rueckfrage(`Für welche Person soll ich ${was}?`);
