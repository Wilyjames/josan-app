// JOSAN · Fragen des Katalogs : KRAFTSTOFF (fuel-f1 … fuel-f7). Les calculs sont ceux du Leitstand (belegFehlt, rueckzahlungsFaelle, kraftstoffProBaustelle, plausibilitaet).
// Le compte d'une personne n'est jamais dit : ni solde, ni montant dû, ni retenue. La source ne les rend même pas.
import { belegFehlt, belegFehltSeitTagen, betragDerAnfrage, anfrageZeitpunkt, kraftstoffProBaustelle, baustellenkaesten, istGenehmigt } from "../../../../../modules/kraftstoff/logic.js"; import { faelleHeute } from "../../../../../modules/kraftstoff/teilRueckforderung1224.js"; import { nichtDurchgefuehrtAn, nichtDurchgefuehrtLeser } from "../../../../../modules/kraftstoff/nichtDurchgefuehrt1224.js";
import { plausibilitaet, plausiUmfeldAus, PLAUSI_WORT } from "../../../../../modules/kraftstoff/plausibilitaet.js";
import { rechtOderStandard } from "../../../../rechteSpeicher.js"; import { istFz } from "./fuhrpark.js"; import { ding, satz, zahlWort, zeitraum, wochenIn, inZeit, istOrt, istPerson, datum, tagVon, txt, liste, lebt, einmal, euro, nameVon, zaehlen, wartetSeit } from "../werkzeug.js";

const FUEL = { view: "fuel" };
/** Der Grund an der Zeile : ohne ihn hält das Register eine Tankanfrage für einen Beleg und zeigt « Beleg ansehen » (u-ressourcen.js#TANK). */
const WARTET = "Tankanfrage wartet auf eine Entscheidung";
const tag = (a) => { const t = anfrageZeitpunkt(a); return t ? (/T12:00:00$/.test(t) ? t.slice(0, 10) : tagVon(t)) : ""; };
const wer = (x, a) => txt(a.name) || txt(a.maName) || nameVon(x, a.maId);
const ort = (a) => txt(a.schichtInfo && a.schichtInfo.baustelle);
/** Dieselbe Tür wie der Schirm Kraftstoff : wer dort Beträge sieht, hört sie hier. */
const darfGeld = (drole) => rechtOderStandard("kraftstoff.bearbeiten", drole, ["master", "chefin", "kraftstoff"]), geldVon = (a) => { const b = a.beleg && (a.beleg.belegBetrag ?? a.beleg.ocrBetrag); return b != null && a.beleg.status !== "fehlt" ? +b || 0 : +betragDerAnfrage(a) || 0; };
const wofuer = (a) => [ort(a) || (a.besonderheit ? "besondere Fahrt" : ""), datum(tag(a))].filter(Boolean).join(", ");
/** Les demandes de la question : la personne, la Baustelle, la période dite. */
const auswahl = (x) => { const z = x.f.zeit.genannt ? zeitraum(x.f) : null; return { z, wo: `${z ? `${z.wort}: ` : ""}`, l: x.q.kraftstoff.anfragen.filter((a) => lebt(a) && istPerson(x, a.name, a.maId) && istOrt(x, ort(a)) && (!z || inZeit(tag(a), z))) }; };
const seit = (x, a) => { const t = belegFehltSeitTagen(a, x.jetzt); return t ? `, fehlt seit ${zahlWort(t, "Tag", "Tagen")}` : ""; };
/** Les raisons du jugement ; celles qui portent un montant se disent sans lui. */
const ohneGeld = (u) => einmal(u.punkte.filter((p) => ["hoch", "mittel"].includes(p.schwere)).map((p) => txt(p.grund)).map((g) => (!g.includes("€") ? g.replaceAll(" — ", ", ") : /belegt/.test(g) ? "Auszahlung und Beleg passen nicht zusammen" : /ohne berechnete/.test(g) ? "hoher Betrag ohne berechnete Strecke" : "der Betrag ist hoch für die Strecke"))).join(", ");

/** Les Belege geprüft qui ne sont pas encore dans Lexoffice, avec l'état que l'écran Kraftstoff montre à côté de chacun. */
function lexofficeOffen(x) {
  const L = x.q.kraftstoff.lexoffice, ende = { ziel: FUEL, grenze: "Wily schickt nichts an Lexoffice. Freigeben tust du im Modul Kraftstoff, Beleg für Beleg." };
  if (L && L.recht === false) return satz("Welche Belege in Lexoffice sind, gehört nicht zu deinem Bereich. Das wissen Kraftstoff, Lohnbuchhaltung und Geschäftsführung.", [], { ziel: FUEL });
  if (!L) return satz("Der Stand bei Lexoffice antwortet gerade nicht. Wily hat es zweimal versucht.", [], { ziel: FUEL, grenze: "Das heißt nicht, dass alle Belege dort sind." });
  const je = new Map(); for (const z of L.zeilen) je.set(z.belegId, [...(je.get(z.belegId) || []), z]); const { l, wo } = auswahl(x), geprueft = l.filter((a) => a.beleg && a.beleg.status === "geprueft").sort((a, b) => tag(a).localeCompare(tag(b)));
  const drin = (a) => { const z = je.get(a.beleg.id) || []; return z.length > 0 && z.every((y) => y.drin); }, f = geprueft.filter((a) => !drin(a)), n = geprueft.length - f.length, wort = (a) => [...new Set((je.get(a.beleg.id) || []).filter((y) => !y.drin).map((y) => y.text).filter(Boolean))].join(", ") || "noch nicht freigegeben";
  if (!geprueft.length) return satz(`${wo}Noch kein Tankbeleg ist geprüft. An Lexoffice gehen nur geprüfte Belege.`, [], ende);
  return satz(f.length ? `${wo}${zahlWort(f.length, "geprüfter Tankbeleg ist", "geprüfte Tankbelege sind")} noch nicht in Lexoffice.` : n === 1 ? `${wo}Der eine geprüfte Tankbeleg ist in Lexoffice.` : `${wo}Alle ${n} geprüften Tankbelege sind in Lexoffice.`, f.length ? [...f.map((a) => ({ text: `${[wer(x, a), wofuer(a)].filter(Boolean).join(": ")}, ${wort(a)}`, ziel: FUEL })), { text: `Schon in Lexoffice: ${n}`, ziel: FUEL }] : [], ende);
}
export const KRAFTSTOFF = {
  "fuel-f1": {
    titel: "Offene Tankanfragen", quelle: "Kraftstoff (Anfragen)", braucht: ["kraftstoff"],
    leser(x) {
      const { l, wo } = auswahl(x), offen = l.filter((a) => a.status === "eingereicht").sort((a, b) => txt(a.createdAt).localeCompare(txt(b.createdAt)));
      if (/^alles\b/.test(x.f.text)) {   // « Was ist noch zu tun? » : à décider, à vérifier, à réclamer
        const pruefen = l.filter((a) => a.beleg && a.beleg.status === "eingereicht"), fehlt = l.filter((a) => belegFehlt(a, x.jetzt)), zeilen = [["entscheiden", offen], ["Beleg prüfen", pruefen], ["Beleg fehlt", fehlt]].flatMap(([was, k]) => k.map((a) => ({ text: `${was[0].toUpperCase()}${was.slice(1)}: ${[wer(x, a), wofuer(a)].filter(Boolean).join(", ")}`, ziel: FUEL })));
        return satz(zeilen.length ? `${[offen.length && `${zahlWort(offen.length, "Tankanfrage", "Tankanfragen")} entscheiden`, pruefen.length && `${zahlWort(pruefen.length, "Beleg", "Belege")} prüfen`, fehlt.length && `${zahlWort(fehlt.length, "fehlenden Beleg", "fehlende Belege")} anfordern`].filter(Boolean).join(", ")}.` : "Beim Kraftstoff ist nichts offen.", zeilen, { ziel: FUEL, max: 20 });
      }
      if (/^auszahlung\b/.test(x.f.text)) {   // « Wer wartet auf Geld? » : genehmigt, aber noch nicht ausgezahlt ; was noch niemand entschieden hat, steht dahinter
        const zahlen = l.filter((a) => a.status === "angenommen" && !a.transaktion), zeile = (was) => (a) => ({ text: `${wer(x, a)}: ${[was, wofuer(a)].filter(Boolean).join(", ")}`, ziel: FUEL });
        return satz(`${zahlen.length ? `${zahlWort(einmal(zahlen.map((a) => wer(x, a))).length, "Person wartet", "Personen warten")} auf eine genehmigte Auszahlung` : "Auf eine genehmigte Auszahlung wartet niemand"}${offen.length ? `. ${zahlWort(offen.length, "Tankanfrage ist", "Tankanfragen sind")} noch nicht entschieden` : ""}.`,
          [...zahlen.map(zeile("genehmigt, nicht ausgezahlt")), ...offen.map(zeile("noch nicht entschieden"))], { ziel: FUEL, max: 20, grenze: "Beträge nenne ich hier nicht." });
      }
      return satz(offen.length ? `${wo}${zahlWort(offen.length, "Tankanfrage wartet", "Tankanfragen warten")} auf eine Entscheidung.` : `${wo}Keine Tankanfrage ist offen.`,
        offen.map((a) => ({ text: `${wer(x, a)}: ${[wofuer(a), betragDerAnfrage(a) ? "" : "ohne Betrag", datum(tagVon(a.createdAt)) && `eingereicht am ${datum(tagVon(a.createdAt))}`, wartetSeit(x, a.createdAt)].filter(Boolean).join(", ")}`, ziel: FUEL, ...ding(txt(a.id) && `anfrage:${txt(a.id)}`, `${wer(x, a)}, ${wofuer(a)}`, { id: a.maId, name: wer(x, a) }, WARTET) })), { ziel: FUEL, grenze: "Beträge nenne ich hier nicht." });
    },
  },
  "fuel-f2": {
    titel: "Fehlende Tankbelege", quelle: "Kraftstoff (Auszahlungen ohne Beleg)", braucht: ["kraftstoff"],
    leser(x) {
      const { l, wo } = auswahl(x), f = l.filter((a) => belegFehlt(a, x.jetzt)).sort((a, b) => tag(a).localeCompare(tag(b)));
      return satz(f.length ? `${wo}${zahlWort(f.length, "Tankbeleg fehlt", "Tankbelege fehlen")}.` : `${wo}Es fehlt kein Tankbeleg.`, f.map((a) => ({ text: `${[wer(x, a), wofuer(a)].filter(Boolean).join(": ")}${seit(x, a)}`, ziel: FUEL, ...ding(txt(a.id) && `anfrage:${txt(a.id)}`, `${wer(x, a)}, ${wofuer(a)}`, { id: a.maId, name: wer(x, a) }) })), { ziel: FUEL });
    },
  },
  "fuel-f3": {
    titel: "Wer schuldet noch etwas", quelle: "Kraftstoff (Belege, Rückzahlungen, Abweichungen)", braucht: ["plan", "kraftstoff"],
    leser(x) {
      const K = x.q.kraftstoff, { l, wo } = auswahl(x), drin = new Set(l.map((a) => a.id)), je = new Map(l.map((a) => [a.id, a]));
      const durch = nichtDurchgefuehrtLeser(K.durchfuehrung), ungelesen = nichtDurchgefuehrtAn() && !K.durchfuehrung;   // une lecture tombée se dit, elle ne vaut pas « durchgeführt »
      const belege = l.filter((a) => belegFehlt(a, x.jetzt));
      const neu = faelleHeute({ anfragen: l, weeks: x.weeks, rueckzahlungen: K.rueckzahlungen, durchfuehrungNicht: durch });
      const posten = [
        ...belege.map((a) => ({ a, was: `Tankbeleg${seit(x, a)}`, geld: false })),
        ...K.rueckzahlungen.filter((r) => r.status === "offen" && drin.has(r.anfrageId)).map((r) => ({ a: je.get(r.anfrageId), was: "Rückzahlung ist gefordert und offen", geld: true })),
        ...neu.map((f) => ({ a: f.anfrage, was: `Rückzahlung zu prüfen, ${txt(f.grundLabel).replaceAll(" — ", ", ") || "die Schicht fand nicht statt"}`, geld: null })),
        ...K.belegdifferenzen.filter((d) => d.status === "offen" && drin.has(d.anfrageId)).map((d) => ({ a: je.get(d.anfrageId), was: "Differenz zwischen Auszahlung und Beleg", geld: true })),
      ];
      const n = (g) => einmal(posten.filter((p) => p.geld === g).map((p) => wer(x, p.a))).length, grenze = `${ungelesen ? "Die Durchführung ist nicht gelesen: Rückzahlungen für nicht durchgeführte Schichten können fehlen. " : ""}Beträge und Konten einer Person zeige ich hier nicht. Sie stehen im Modul Kraftstoff.`;
      if (!posten.length) return ungelesen ? satz(`${wo}Kein offener Beleg und kein offener Betrag gefunden, aber die Durchführung ist nicht gelesen.`, [], { ziel: FUEL, grenze }) : satz(`${wo}${x.f.person ? `${x.f.person} schuldet` : "Niemand schuldet"} ${x.f.person ? "keinen Beleg und keinen Betrag" : "einen Beleg oder einen Betrag"}.`, [], { ziel: FUEL });
      return satz(`${wo}${n(false) ? zahlWort(n(false), "Person schuldet", "Personen schulden") : "Niemand schuldet"} einen Beleg, ${n(true) ? zahlWort(n(true), "Person", "Personen") : "niemand"} einen Betrag${n(null) ? `. Bei ${zahlWort(n(null), "Person", "Personen")} ist eine Rückzahlung zu prüfen` : ""}.`,
        posten.map((p) => ({ text: `${wer(x, p.a)}: ${p.was}${wofuer(p.a) ? ` (${wofuer(p.a)})` : ""}`, ziel: FUEL })), { ziel: FUEL, grenze });
    },
  },
  "fuel-f4": {
    titel: "Kraftstoff je Baustelle", quelle: "Kraftstoff (genehmigte Anfragen je Baustelle)", braucht: ["plan", "kraftstoff"],
    leser(x) {
      const K = x.q.kraftstoff, z = zeitraum(x.f, "monat");
      if (/\b(teuer|preis)\b.*\b(diesel|sprit|benzin)\b|\b(diesel|sprit|benzin)-?preis/i.test(x.f.text)) return satz("Den Preis an der Tankstelle kennt die App nicht.", [], { ziel: FUEL, grenze: "Ich kann dir sagen, was der Kraftstoff einer Baustelle gekostet hat." });
      // Les demandes de chaque Kasten du plan, comptées comme dans le dossier de la Baustelle ; une demande de deux Kästen du même chantier ne compte qu'une fois.
      const S = { anfragen: K.anfragen.filter((a) => lebt(a) && inZeit(tag(a), z)), transaktionen: K.anfragen.map((a) => a.transaktion).filter(Boolean), belege: K.anfragen.map((a) => a.beleg).filter(Boolean) };
      const je = new Map(), weeks = wochenIn(x, z);
      for (const k of baustellenkaesten(weeks).filter((b) => istOrt(x, b.title))) {
        const b = weeks.find((w) => w.tag === k.weekTag).blocks[k.bi], anrs = einmal(liste(b.days).map((d) => d.anr)), r = kraftstoffProBaustelle(S, { namen: [k.title, k.addr], anrs, weekTag: k.weekTag, bi: k.bi, tankbelegZuordnung: K.zuordnung || {} });
        const m = je.get(k.title) || new Map(); for (const a of r.anfragen) m.set(a.id, a); je.set(k.title, m);
      }
      const summe = (m) => [...m.values()].reduce((s, a) => s + Math.round(betragDerAnfrage(a) * 100), 0) / 100, l = [...je].map(([name, m]) => ({ name, n: m.size, geld: summe(m) })).sort((a, b) => (x.f.wenig ? a.geld - b.geld : b.geld - a.geld)), mit = l.filter((e) => e.n);
      // S2 26.12 : « was haben wir für Sprit ausgegeben » : jede genehmigte Anfrage dieser Zeit, auch ohne Baustelle ; dieselbe Zahl wie beim Profil Kraftstoff (kraftFragen1224.js)
      if (!x.f.baustelle && /\bausgegeben\b|\bgekostet\b|\bkostet\b|\bkosten\b/i.test(x.f.text) && !/baustelle|wo\b/i.test(x.f.text)) {
        const A = S.anfragen.filter((a) => istGenehmigt(a.status)), ganz = A.reduce((s, a) => s + Math.round(betragDerAnfrage(a) * 100), 0) / 100, da = new Set(); for (const m of je.values()) for (const id of m.keys()) da.add(id); const ohne = A.filter((a) => !da.has(a.id)), rest = ohne.reduce((s, a) => s + Math.round(betragDerAnfrage(a) * 100), 0) / 100;
        // COORD, S5 26.12 : 143 € im Ganzen, 143 € und 20 € je Baustelle. Jede Zeile bleibt der Betrag des Schirms ; was schon in einer Zeile darüber steckt, sagt sie dazu, so ergibt das Einzelne das Ganze.
        const gilt = new Set(A.map((a) => a.id)), cent = (l) => l.reduce((s, a) => s + Math.round(betragDerAnfrage(a) * 100), 0) / 100, schon = new Map(), jeOrt = mit.map((e) => { const alle = [...je.get(e.name).values()].filter((a) => gilt.has(a.id)), zwei = alle.filter((a) => schon.has(a.id)), bei = einmal(zwei.map((a) => schon.get(a.id))).join(" und "); for (const a of alle) if (!schon.has(a.id)) schon.set(a.id, e.name); return { name: e.name, n: alle.length, geld: cent(alle), doppelt: cent(zwei), zwei, bei }; }).filter((e) => e.n), D = [...new Map(jeOrt.flatMap((e) => e.zwei).map((a) => [a.id, a])).values()], doppelt = D.length ? { n: D.length, geld: cent(D) } : null;
        return satz(A.length ? `${z.wort}: Kraftstoff für ${euro(ganz)}${z.bis >= x.heute ? " bis heute" : ""}, aus ${zahlWort(A.length, "Anfrage", "Anfragen")}.` : `${z.wort}: Es ist keine Tankanfrage genehmigt.`, [...jeOrt.map((e) => ({ text: `${e.name}: ${euro(e.geld)} (${zahlWort(e.n, "Anfrage", "Anfragen")})${e.doppelt ? `, ${e.doppelt === e.geld ? "" : `davon ${euro(e.doppelt)} `}schon bei ${e.bei} mitgezählt` : ""}`, ziel: FUEL })), ...(rest ? [{ text: `Ohne Baustelle: ${euro(rest)} (${zahlWort(ohne.length, "Anfrage", "Anfragen")})`, ziel: FUEL }] : [])], { ziel: FUEL, grenze: `Gezählt sind genehmigte Tankanfragen.${doppelt ? (doppelt.n === 1 ? ` Eine Anfrage über ${euro(doppelt.geld)} ist zwei Baustellen zugeordnet und steht bei beiden, im Ganzen zählt sie einmal.` : ` ${doppelt.n} Anfragen über zusammen ${euro(doppelt.geld)} sind mehreren Baustellen zugeordnet und stehen bei jeder, im Ganzen zählen sie einmal.`) : ""} Das ist der Betrag vom Schirm Kraftstoff. Die Statistik nennt einen anderen: Sie zählt nur, was einer Baustelle zugeordnet ist, und schätzt Fahrten, zu denen nichts bezahlt ist.` });
      }
      const grenze = `Gezählt sind genehmigte Tankanfragen von Schichten im geladenen Plan${K.zuordnung ? "" : ". Die Zuordnung einzelner Tankbelege konnte ich nicht lesen"}.`;
      if (x.f.baustelle) {
        const e = l.find((y) => y.name.toLowerCase() === x.f.baustelle.toLowerCase());
        if (!e) return satz(`${x.f.baustelle}, ${z.wort}: Die Baustelle steht in dieser Zeit nicht im geladenen Plan.`, [], { ziel: FUEL });
        return satz(e.n ? `${e.name}, ${z.wort}: Der Kraftstoff hat ${euro(e.geld)} gekostet (${zahlWort(e.n, "Anfrage", "Anfragen")}).` : `${e.name}, ${z.wort}: Es ist keine Tankanfrage genehmigt.`,
          [...je.get(e.name).values()].sort((a, b) => tag(a).localeCompare(tag(b))).map((a) => ({ text: `${datum(tag(a))}: ${euro(betragDerAnfrage(a))}`, ziel: FUEL })), { ziel: FUEL, grenze });
      }
      if (!mit.length) return satz(`${z.wort}: Für keine Baustelle ist eine Tankanfrage genehmigt.`, [], { ziel: FUEL, grenze });
      if (/\bwie ?viel/i.test(x.f.text)) {   // « Wie viel haben wir diesen Monat getankt? » : d'abord le total ; une demande de deux chantiers n'y compte qu'une fois
        const alle = new Map(); for (const m of je.values()) for (const [id, a] of m) alle.set(id, a);
        return satz(`${z.wort}: Kraftstoff für ${euro(summe(alle))} ist genehmigt, ${zahlWort(alle.size, "Anfrage", "Anfragen")} an ${zahlWort(mit.length, "Baustelle", "Baustellen")}.`, mit.map((e) => ({ text: `${e.name}: ${euro(e.geld)} (${zahlWort(e.n, "Anfrage", "Anfragen")})`, ziel: FUEL })), { ziel: FUEL, grenze });
      }
      return satz(`${z.wort}: Am ${x.f.wenig ? "wenigsten" : "meisten"} Kraftstoff kostet ${mit[0].name} mit ${euro(mit[0].geld)}.`, mit.map((e) => ({ text: `${e.name}: ${euro(e.geld)} (${zahlWort(e.n, "Anfrage", "Anfragen")})`, ziel: FUEL })), { ziel: FUEL, grenze });
    },
  },
  "fuel-f5": {
    titel: "Auffälliges beim Kraftstoff", quelle: "Kraftstoff (Plausibilität der Anfragen und Belege)", braucht: ["kraftstoff"],
    leser(x) {
      const { l, wo } = auswahl(x), alle = x.q.kraftstoff.anfragen;
      // Les demandes à décider et celles payées dont la pièce est là : ce que le Leitstand juge, avec le montant du Beleg.
      if (/#ohnekm/.test(x.f.text)) { const T = l.filter((a) => istGenehmigt(a.status)), km = (a) => [a.kmStand, a.beleg && a.beleg.kmStand].some((k) => k != null && +k > 0), o = T.filter((a) => !km(a)); return satz(T.length ? `${wo}Bei ${o.length} von ${zahlWort(T.length, "Tankung", "Tankungen")} fehlt der Kilometerstand.` : `${wo}Es gibt keine genehmigte Tankung.`, o.map((a) => ({ text: [wer(x, a), wofuer(a)].filter(Boolean).join(": "), ziel: FUEL })), { ziel: FUEL, max: 20 }); }   // A5 25.12
      const pruef = l.filter((a) => a.status === "eingereicht" || istGenehmigt(a.status)).map((a) => ({ a, u: plausibilitaet(a, plausiUmfeldAus(a, alle, { ...(a.beleg && a.beleg.belegBetrag != null ? { belegBetrag: a.beleg.belegBetrag } : {}) })) }));
      const RANG = { kritisch: 0, ungewoehnlich: 1, pruefung: 2 }, f = pruef.filter((e) => e.u.stufe !== "plausibel").sort((a, b) => RANG[a.u.stufe] - RANG[b.u.stufe] || tag(b.a).localeCompare(tag(a.a)));
      if (/^offen\b/.test(x.f.text)) {   // « Ist die Anfrage von … ok? » : seulement celles qui attendent ; la décision reste à la personne
        const da = pruef.filter((e) => e.a.status === "eingereicht"), grenze = "Entscheiden tust du im Modul Kraftstoff. Den Betrag siehst du dort."; if (!da.length) return satz(`Von ${x.f.person || "dieser Person"} wartet keine Tankanfrage.`, [], { ziel: FUEL });
        const schlecht = da.filter((e) => e.u.stufe !== "plausibel"); return satz(schlecht.length ? `Bei ${x.f.person || "dieser Person"} ${schlecht.length === 1 ? "ist 1 offene Tankanfrage" : `sind ${schlecht.length} offene Tankanfragen`} auffällig.` : `An ${da.length === 1 ? "der offenen Tankanfrage" : `den ${da.length} offenen Tankanfragen`} von ${x.f.person || "dieser Person"} fällt nichts auf.`,
          da.map(({ a, u }) => ({ text: `${wofuer(a) || "Tankanfrage"}: ${u.stufe === "plausibel" ? "nichts auffällig" : `${PLAUSI_WORT[u.stufe] || u.stufe}, ${ohneGeld(u)}`}`, ziel: FUEL })), { ziel: FUEL, grenze });
      }
      if (!pruef.length) return satz(`${wo}Es gibt keine Tankanfrage zu prüfen.`, [], { ziel: FUEL });
      return satz(f.length ? `${wo}${f.length} von ${zahlWort(pruef.length, "Tankanfrage", "Tankanfragen")} ${f.length === 1 ? "ist" : "sind"} auffällig.` : `${wo}Bei ${zahlWort(pruef.length, "Tankanfrage", "Tankanfragen")} fällt nichts auf.`,
        f.map(({ a, u }) => ({ text: `${wer(x, a)}${wofuer(a) ? `, ${wofuer(a)}` : ""}${darfGeld(x.drole) ? `, ${euro(geldVon(a))}` : ""}: ${PLAUSI_WORT[u.stufe] || u.stufe}, ${ohneGeld(u)}`, ziel: FUEL })), { ziel: FUEL, ...(f.length && !darfGeld(x.drole) ? { grenze: "Beträge siehst du mit deinem Profil nicht." } : {}) });
    },
  },
  "fuel-f6": {   // des pleins, jamais des montants : le compte d'une personne n'est pas dit
    titel: "Wer hat getankt", quelle: "Kraftstoff (genehmigte Anfragen)", ansicht: "fuel", braucht: ["kraftstoff"], gern: ["fuhrpark"],
    leser(x) {
      const { l: L0, wo } = auswahl(x), W = x.f.fahrzeug && x.q.fuhrpark && Array.isArray(x.q.fuhrpark.fahrzeuge) ? x.q.fuhrpark.fahrzeuge.filter((v) => lebt(v) && istFz(x, v)) : [], ids = new Set(W.map((v) => txt(v.id))), l = ids.size ? L0.filter((a) => ids.has(txt(a.fahrzeugId))) : L0;
      if (W.length === 1 && x.f.zuletzt) {   // S2 25.12 : « wann wurde Bus 5 zuletzt betankt und wie viel »
        const n = txt(W[0].name) || txt(W[0].kennzeichen), e = l.filter((a) => istGenehmigt(a.status) && tag(a)).sort((a, b) => tag(b).localeCompare(tag(a))), li = (a) => (+a.liter > 0 ? `, ${String(+a.liter).replace(".", ",")} Liter` : ", die Liter stehen nicht im Beleg");
        return satz(e.length ? `${n} wurde zuletzt am ${datum(tag(e[0]))} betankt, von ${wer(x, e[0])}${li(e[0])}.` : `Für ${n} ist keine Tankung in der App.`, e.slice(1, 6).map((a) => ({ text: `${datum(tag(a))}: ${wer(x, a)}${li(a)}`, ziel: FUEL })), { ziel: FUEL, grenze: "Gezählt sind genehmigte Tankanfragen mit diesem Fahrzeug." });
      }
      const da = l.filter((a) => istGenehmigt(a.status)), mitGeld = darfGeld(x.drole), grenze = `Gezählt sind genehmigte Tankanfragen.${mitGeld ? " Liegt ein Beleg vor, zählt der Betrag vom Beleg." : " Beträge siehst du mit deinem Profil nicht."}`;
      const mal = (n) => zahlWort(n, "genehmigte Tankanfrage", "genehmigte Tankanfragen");
      if (x.f.person) return satz(da.length ? `${wo}${x.f.person} hat ${mal(da.length)}.` : `${wo}${x.f.person} hat keine genehmigte Tankanfrage.`, da.sort((a, b) => tag(b).localeCompare(tag(a))).map((a) => ({ text: wofuer(a), ziel: FUEL })), { ziel: FUEL, grenze });
      if (!da.length) return satz(`${wo}Es gibt keine genehmigte Tankanfrage.`, [], { ziel: FUEL, grenze });
      if (x.f.zuletzt || x.f.zuerst) { const l1 = [...da].filter((a) => tag(a)).sort((a, b) => tag(a).localeCompare(tag(b))); if (x.f.zuletzt) l1.reverse(); if (l1.length) { const am = tag(l1[0]), n = einmal(l1.filter((a) => tag(a) === am).map((a) => wer(x, a))); return satz(`${wo}${x.f.zuletzt ? "Zuletzt" : "Zuerst"} getankt: ${n.join(", ")}, am ${datum(am)}.`, l1.slice(0, 8).map((a) => ({ text: `${datum(tag(a))}: ${wer(x, a)}`, ziel: FUEL })), { ziel: FUEL, grenze }); } }
      if (mitGeld && !/\b(?:oft|häufig\w*|haeufig\w*|mal|liter)\b/i.test(txt(x.f.roh))) {   // S2 25.12 : « am meisten getankt » meint das Geld ; wie oft, steht dahinter
        const G = [...da.reduce((m, a) => { const n = wer(x, a), e = m.get(n) || { n, g: 0, z: 0 }; e.g = Math.round((e.g + geldVon(a)) * 100) / 100; e.z += 1; return m.set(n, e); }, new Map()).values()].sort((a, b) => (x.f.wenig ? a.g - b.g : b.g - a.g) || a.n.localeCompare(b.n));
        return satz(`${wo}${G[0].n} hat am ${x.f.wenig ? "wenigsten" : "meisten"} getankt: ${euro(G[0].g)} in ${zahlWort(G[0].z, "Tankung", "Tankungen")}.`, G.slice(1).map((e) => ({ text: `${e.n}: ${euro(e.g)}, ${zahlWort(e.z, "Tankung", "Tankungen")}`, ziel: FUEL })), { ziel: FUEL, max: 12, grenze });
      }
      const je = x.f.wenig ? zaehlen(da, (a) => wer(x, a)).reverse() : zaehlen(da, (a) => wer(x, a)), oft = x.f.wenig ? "seltensten" : "häufigsten", oben = je.filter(([, n]) => n === je[0][1]).map(([n]) => n);
      return satz(`${wo}${mal(da.length)} von ${zahlWort(je.length, "Person", "Personen")}. ${oben.length === 1 ? `Am ${oft}: ${oben[0]}.` : je.length === oben.length ? "Alle gleich oft." : `Am ${oft}: ${oben.slice(0, 3).join(", ")}${oben.length > 3 ? ` und ${oben.length - 3} weitere` : ""}.`}`,
        je.map(([n, z]) => ({ text: `${n}: ${zahlWort(z, "Anfrage", "Anfragen")}`, ziel: FUEL })), { ziel: FUEL, grenze });
    },
  },
  "fuel-f7": {
    titel: "Tankbelege zu prüfen", quelle: "Kraftstoff (eingereichte Belege)", ansicht: "fuel", braucht: ["kraftstoff"],
    leser(x) {
      if (/^lexoffice\b/.test(x.f.text)) return lexofficeOffen(x);
      const { l, wo } = auswahl(x), f = l.filter((a) => a.beleg && a.beleg.status === "eingereicht").sort((a, b) => tag(a).localeCompare(tag(b)));
      if (/#aeltester/.test(x.f.text)) { const o = f.length ? f : l.filter((a) => a.status === "eingereicht").sort((a, b) => tag(a).localeCompare(tag(b))), was = f.length ? "Tankbeleg" : "Tankanfrage"; return satz(o.length ? `Am längsten wartet ${f.length ? "der Tankbeleg" : "die Tankanfrage"} von ${wer(x, o[0])}${tag(o[0]) ? `, vom ${datum(tag(o[0]))}` : ""}.` : "Es wartet kein Tankbeleg und keine Tankanfrage.", o.slice(1).map((a) => ({ text: `Danach: ${[wer(x, a), wofuer(a)].filter(Boolean).join(", ")}`, ziel: FUEL })), { ziel: FUEL, ...(o.length && !f.length ? { grenze: `Ein geprüfter Beleg wartet nicht, gezeigt ist die älteste offene ${was}.` } : {}) }); }   // A5 25.12
      return satz(f.length ? `${wo}${zahlWort(f.length, "Tankbeleg wartet", "Tankbelege warten")} auf die Prüfung.` : `${wo}Kein Tankbeleg wartet auf die Prüfung.`, f.map((a) => ({ text: [wer(x, a), wofuer(a)].filter(Boolean).join(": "), ziel: FUEL })), { ziel: FUEL });
    },
  },
};
