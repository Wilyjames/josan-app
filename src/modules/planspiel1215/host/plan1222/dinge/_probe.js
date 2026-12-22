// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — DONNÉES D'ESSAI INVENTÉES (aucun vrai projet, aucune vraie personne, aucun montant).
//  probeWelt() : une petite semaine qui contient tous les cas ; grosseWelt(n) : n Schichten, pour mesurer la lisibilité et la vitesse.
//  Jamais importées par l'app.
// ============================================================
import { tagPlus } from "./_form.js";

const M0 = "2026-12-21";
const minute = (iso, h) => Math.round(Date.parse(`${iso}T00:00:00Z`) / 60000) - 60 + h * 60;   // heure de Berlin en hiver (UTC+1)
const ja = { 1: "ja", 2: "ja", 3: "ja", 4: "ja", 5: "ja", 6: "ja", 7: null };
const bis = (nr, wort = "offen") => Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [n, n < nr ? "ja" : n === nr ? wort : wort === "offen" ? "offen" : null]));
const gut = (extra = {}) => ({ person_regel: { zustand: "ok", text: "alle Nachweise gültig" }, einweisung: { zustand: "ok", text: "eingewiesen" }, fahrzeug: { zustand: "ok", text: "Fahrzeug zugeordnet" }, fahrt: { zustand: "ok", text: "Fahrt geplant" },
  unterkunft: { zustand: "ohne", text: "keine Unterkunft nötig" }, material: { zustand: "ohne", text: "kein Material im Kasten" }, kraftstoff: { zustand: "ohne", text: "keine offene Anfrage" }, system: { zustand: "unbekannt", text: "nicht gelesen" }, ...extra });

function schicht(id, projekt, baustelle, tag, von, dauer, posten, extra = {}) {
  const datum = tagPlus(M0, tag), v = minute(datum, von), zwei = (n) => String(n).padStart(2, "0");
  const st = extra.stufen || bis(4);
  return { id, projekt, baustelle, datum, von: v, bis: v + dauer * 60, zeit: `${zwei(von)}:00–${zwei((von + dauer) % 24)}:00`,
    posten: posten.map(([funktion, person, kandidaten]) => ({ funktion, person: person || null, kandidaten: kandidaten === undefined ? [] : kandidaten })),
    einsaetze: posten.filter(([, p]) => p).map(([funktion, , , s], i) => ({ id: `${id}_${i}`, funktion, stunden: dauer - 0.5, stufen: s || st })),
    bedingungen: gut(extra.bedingungen), fahrzeuge: extra.fahrzeuge || [], unterkuenfte: extra.unterkuenfte || [], material: extra.material || [], ln: extra.ln === undefined ? null : extra.ln };
}

export function probeWelt() {
  const frei = (person, art = "sofort", gruende = []) => ({ person, art, gruende });
  return {
    gelesenAm: "2026-12-22T05:40:00.000Z", kw: "KW 52", von: M0, bis: tagPlus(M0, 6), heute: "2026-12-22", lnFristTage: null,
    gelesen: { projekte: true, lv: true, nachtraege: true, fahrzeuge: true, unterkuenfte: true, material: true, nachweise: true, ln: true, vorgaenge: true },
    projekte: [
      { id: "p1", name: "Musterprojekt Nord", baustellen: ["Musterbaustelle 1"], glieder: null, huelle: { stunden: 60, quelle: "LV-Hülle, anteilig je Woche" }, schwelle: 0.25,
        lv: [{ nr: "01.01.0010", text: "Sicherungsaufsicht", einheit: "h", soll: 400, verbraucht: 390, codes: ["150"] }, { nr: "01.02.0010", text: "Sicherungspersonal", einheit: "h", soll: 800, verbraucht: 300, codes: ["100"] }], nachtraege: [{ id: "n1", name: "N-001", status: "eingereicht" }] },
      { id: "p2", name: "Musterprojekt Süd", baustellen: ["Musterbaustelle 2"], glieder: null, huelle: null, schwelle: null, lv: [{ nr: "01.02.0010", text: "Sicherungspersonal", einheit: "h", soll: 900, verbraucht: 100, codes: ["100"] }], nachtraege: [] },
      { id: "p3", name: "Musterprojekt West", baustellen: ["Musterbaustelle 3"], glieder: null, huelle: null, schwelle: null, lv: null, nachtraege: null },
    ],
    schichten: [
      schicht("s1", "p1", "Musterbaustelle 1", 0, 6, 8, [["100 SI", "m1"], ["150 SA", "m2"]], { stufen: ja, fahrzeuge: ["f1"], ln: { zustand: "ok", text: "unterschrieben" } }),
      schicht("s2", "p1", "Musterbaustelle 1", 1, 22, 8, [["100 SI", "m1", [frei("m5"), frei("m6", "klaeren", ["Verfügbarkeit nicht gemeldet"]), frei("m3")]], ["150 SA", "m2", [frei("m7", "klaeren", ["Nachweis fehlt"])]]], { fahrzeuge: ["f1"], unterkuenfte: ["u1"], bedingungen: { unterkunft: { zustand: "ok", text: "2 Betten frei" } }, ln: { zustand: "offen", text: "noch nicht angefordert" } }),
      schicht("s3", "p2", "Musterbaustelle 2", 1, 22, 8, [["100 SI", "m1", [frei("m5"), frei("m6")]], ["100 SI", "m3", [frei("m5")]]], { fahrzeuge: ["f1"], material: [{ id: "a1", menge: 3 }], bedingungen: { material: { zustand: "rot", text: "Funkgerät: 3 gebraucht, 2 frei" } } }),
      schicht("s4", "p2", "Musterbaustelle 2", 2, 6, 8, [["100 SI", "m3"], ["150 SA", null, [frei("m2"), frei("m7", "klaeren", ["Nachweis läuft ab"])]]], { stufen: bis(3) }),
      schicht("s5", "p3", "Musterbaustelle 3", 0, 7, 8, [["100 SI", "m4"]], { stufen: bis(5), fahrzeuge: ["f2"], ln: { zustand: "offen", text: "wartet auf Unterschrift" } }),
      schicht("s6", null, "Musterbaustelle 4", 3, 6, 8, [["100 SI", "m4"]], { fahrzeuge: ["f2"] }),
    ],
    personen: [1, 2, 3, 4, 5, 6, 7].map((n) => ({ id: `m${n}`, name: `Person ${n}` })),
    fahrzeuge: [{ id: "f1", name: "XX-F 1", zustand: "ok", text: null }, { id: "f2", name: "XX-F 2", zustand: "offen", text: "TÜV läuft in 9 Tagen ab" }],
    unterkuenfte: [{ id: "u1", name: "Musterhaus", plaetze: 4 }], material: [{ id: "a1", name: "Funkgerät", frei: 2 }],
    nachweise: [{ id: "w1", person: "m4", name: "Prüfungsschein", ablauf: "2026-12-30", zustand: "offen" }],
    vorgaenge: [{ id: "v1", ablauf: "schicht_tausch", titel: "Schichttausch", zustand: "offen", bezug: ["schicht:s2"] }],
  };
}

/** n Schichten sur 7 jours, ~30 projets, personnes et véhicules partagés ; déterministe (même n → même semaine). */
export function grosseWelt(n = 600) {
  let x = 7; const z = (m) => { x = (x * 48271) % 2147483647; return x % m; };
  const personen = Array.from({ length: Math.max(20, Math.round(n * 0.7)) }, (_, i) => ({ id: `m${i}`, name: `Person ${i + 1}` }));
  const P = Math.min(30, Math.max(3, Math.round(n / 15)));
  const projekte = Array.from({ length: P }, (_, i) => ({ id: `p${i}`, name: `Musterprojekt ${i + 1}`, baustellen: [], glieder: null, huelle: null, schwelle: null, lv: [{ nr: "01.02.0010", text: "Sicherungspersonal", einheit: "h", soll: 5000, verbraucht: z(5200), codes: ["100"] }], nachtraege: [] }));
  const fz = Array.from({ length: Math.max(5, Math.round(n / 8)) }, (_, i) => ({ id: `f${i}`, name: `XX-F ${i + 1}`, zustand: "ok", text: null }));
  const schichten = Array.from({ length: n }, (_, i) => {
    const p = z(P + 1), tag = i % 7, nacht = z(3) === 0, wahl = () => (z(25) === 0 ? null : personen[z(personen.length)].id);
    const kand = Array.from({ length: 12 }, () => ({ person: personen[z(personen.length)].id, art: z(3) ? "sofort" : "klaeren", gruende: [] }));
    return schicht(`g${i}`, p === P ? null : `p${p}`, `Musterbaustelle ${p}.${z(3)}`, tag, nacht ? 22 : 6 + z(3), 8, [["100 SI", wahl(), kand], ["150 SA", wahl(), kand]], { stufen: bis(3 + z(4)), fahrzeuge: z(3) ? [fz[z(fz.length)].id] : [] });
  });
  return { gelesenAm: "2026-12-22T05:40:00.000Z", kw: "KW 52", von: M0, bis: tagPlus(M0, 6), heute: "2026-12-22", lnFristTage: null, gelesen: {}, projekte, schichten, personen, fahrzeuge: fz, unterkuenfte: [], material: [], nachweise: [], vorgaenge: null };
}
