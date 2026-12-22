// ============================================================
//  PLANSPIEL · PLAN 1222 · STUNDE — LA DONNÉE D'ESSAI (INVENTÉE : aucun vrai projet, aucune vraie personne, aucun montant).
//  Même forme que l'état réel (_vertrag.js). Pour les bancs, les captures et les fenêtres qui n'attendent pas l'état réel.
//  Jamais importée par l'app. Elle contient exprès tous les cas : pas lu, geschätzt, offen, reste nommé, condition en Fälle.
// ============================================================
import { VERTRAG, GLIEDER, BEDINGUNGEN, PROFILE, messung, herkunft, addition } from "./_vertrag.js";

export const PROBE_ZEIT = "2026-12-22T05:40:00.000Z";
const LABEL = { chefin: "Geschäftsführung", teamleiter: "Teamleiter", master: "Administrator", einsatzleiter: "Einsatzleitung", lohn: "Lohnbuchhaltung", verwaltung: "Verwaltung", lnb: "LN-Management", projektmanager: "Projektmanager", kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", material: "Materialwirtschaft", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", qm: "QM", statistiker: "Statistiker" };
const PROJEKTE = [["p1", "Musterprojekt Nord"], ["p2", "Musterprojekt Süd"], ["p3", "Musterprojekt West"]];
const QUELLE = { 1: "Wochenplan", 2: "Wochenplan", 3: "Bestätigungen", 4: "Durchführung", 5: "Leistungsnachweise", 6: "Zeitbefund (Status der Freigabe)", 7: "LV-Tracker" };
const ANTEIL = { 2: [1, "start"], 3: [0.97, "fristen"], 4: [0.97, "leitung"], 5: [0.95, "vertrag"], 6: [0.95, "gesamt"], 7: [0.95, "historie"] };

// id, projet, jour, heures, perdue au maillon, encore offen dès le maillon, condition qui bloque
const ROH = [
  ["s01", "p1", "2026-12-21", 8, null, null], ["s02", "p1", "2026-12-21", 8, null, 5], ["s03", "p1", "2026-12-21", 7.75, 4, null, "fahrzeug"],
  ["s04", "p1", "2026-12-22", 8, null, 4], ["s05", "p1", "2026-12-22", 8, 3, null, "person_regel"],
  ["s06", "p2", "2026-12-21", 8, null, null], ["s07", "p2", "2026-12-21", 8, 2, null, "unterkunft"], ["s08", "p2", "2026-12-22", 8, null, 4],
  ["s09", "p2", "2026-12-22", 8, 3, null, null], ["s10", "p3", "2026-12-21", 8, null, 5], ["s11", "p3", "2026-12-22", 8, 3, null, "material"], ["s12", "p3", "2026-12-22", 6, null, 4],
];
const R1 = (x) => Math.round(x * 10) / 10;
const sum = (l, f = (x) => x.stunden) => l.reduce((s, x) => s + f(x), 0);

/** Un état neuf à chaque appel (le modifier dans un banc ne touche personne). */
export function probeStand() {
  const schichten = ROH.map(([id, projekt, datum, stunden, verlorenAn, offenAn, bed]) => ({
    id, datum, baustelle: `Musterbaustelle ${projekt.slice(1)}`, projekt, stunden, faellig: true, gezaehlt: true, zeit: { von: "06:00", bis: "14:30" }, funktion: "Sipo", besetzt: verlorenAn !== 2,
    stufen: Object.fromEntries(GLIEDER.map((g) => [g.nr, verlorenAn != null && g.nr >= verlorenAn ? (g.nr === verlorenAn ? "nein" : null) : offenAn != null && g.nr >= offenAn ? "offen" : "ja"])),
    verlorenAn, offenAn, verlustAn: [], bedingungen: Object.fromEntries(BEDINGUNGEN.map((b) => [b.key, b.key === bed ? "blockiert" : b.key === "system" ? null : "frei"])),
  }));
  const kette = (l) => {
    const basis = sum(l);
    return GLIEDER.map((g) => {
      const verlust = sum(l.filter((x) => x.verlorenAn === g.nr));
      const offen = sum(l.filter((x) => x.stufen[g.nr] === "offen"));
      const ist = sum(l.filter((x) => x.stufen[g.nr] === "ja"));
      const s = ANTEIL[g.nr];
      return { nr: g.nr, key: g.key, label: g.label, profil: g.profil, verlustStunden: verlust, offenStunden: g.nr === 7 ? 0 : offen, engpass: false, nochNichtFaellig: false,
        totzeitFehlt: [2, 6, 7].includes(g.nr) ? "Die App speichert den Zeitpunkt nicht." : g.nr === 3 ? "Noch kein Fall gemessen." : null, totzeit: g.nr === 4 ? { medianStunden: 14, p90Stunden: 30, wartend: 3, aeltesteStunden: 20, beobachter: false, weitere: [], text: "Schicht → Durchführung festgestellt" } : g.nr === 5 ? { medianStunden: 52, p90Stunden: 96, wartend: 2, aeltesteStunden: 40, beobachter: true, weitere: [], text: "Schicht → Leistungsnachweis eingegangen" } : null,
        messung: g.nr === 7 ? messung({ soll: R1(basis * s[0]), sollHerkunft: herkunft(s[1]), nichtGelesen: QUELLE[7] })
          : messung({ soll: s ? R1(basis * s[0]) : null, sollHerkunft: s ? herkunft(s[1], { stand: "2026-12-14T08:00:00.000Z", erreichbar: 0.96 }) : null, ist, offen, istQuelle: QUELLE[g.nr], istZeit: PROBE_ZEIT, geschaetzt: g.nr === 5 }) };
    });
  };
  const glieder = kette(schichten);
  glieder[2].engpass = true;
  const projekte = PROJEKTE.map(([id, name]) => { const l = schichten.filter((x) => x.projekt === id); const g = kette(l);
    return { id, name, glieder: g, stunden: sum(l), verlustStunden: sum(g, (x) => x.verlustStunden), offenStunden: sum(l.filter((x) => x.offenAn != null)), schichten: l.map((x) => x.id), rest: [] }; });
  const verlust = sum(glieder, (g) => g.verlustStunden);
  const verloren = schichten.filter((x) => x.verlorenAn != null);
  const profilVon = (x) => { const b = BEDINGUNGEN.find((z) => x.bedingungen[z.key] === "blockiert"); return b ? b.profil : GLIEDER[x.verlorenAn - 1].profil; };
  for (const x of verloren) x.verlustAn = [{ profil: profilVon(x), stunden: x.stunden }];
  const je = PROFILE.map((profil) => ({ profil, stunden: sum(verloren.filter((x) => profilVon(x) === profil)) })).filter((x) => x.stunden);
  const bedingungen = BEDINGUNGEN.map((b) => {
    const l = schichten.filter((x) => x.bedingungen[b.key] === "blockiert");
    const kopf = { key: b.key, label: b.label, profil: b.profil, totzeit: null };
    if (b.key === "system") return { ...kopf, faelle: null, messung: messung({ nichtGelesen: "Konten der App" }) };
    if (b.key === "kraftstoff") return { ...kopf, faelle: 2, messung: messung({ soll: 0, sollHerkunft: herkunft("start"), ist: 2, istQuelle: "Offene Fälle", istZeit: PROBE_ZEIT, einheit: "Fälle", wenigerIstBesser: true }) };
    return { ...kopf, faelle: l.length, messung: messung({ soll: 0, sollHerkunft: herkunft("start"), ist: sum(l), istQuelle: "Offene Fälle", istZeit: PROBE_ZEIT, wenigerIstBesser: true }) };
  });
  const profile = PROFILE.map((key) => {
    const g = GLIEDER.filter((x) => x.profil === key).map((x) => x.nr), b = BEDINGUNGEN.find((x) => x.profil === key), h = je.find((x) => x.profil === key);
    const letzte = g.length ? glieder[Math.max(...g.filter((n) => n < 7), 1) - 1] : null;
    const m = letzte ? letzte.messung : b ? bedingungen.find((x) => x.key === b.key).messung : messung({ nichtGelesen: "Offene Fälle" });
    return { key, label: LABEL[key], glieder: g, bedingung: b ? b.key : null, messung: m, faelle: b ? bedingungen.find((x) => x.key === b.key).faelle : null, gewicht: h ? Math.round((h.stunden / verlust) * 1000) / 1000 : 0, ziele: [], totzeit: letzte ? letzte.totzeit : null };
  });
  return {
    vertrag: VERTRAG, gelesenAm: PROBE_ZEIT, kw: "KW 52", fenster: { montag: "2026-12-21", bis: "2026-12-22", vorschau: false, text: "bis heute" },
    glieder, bedingungen, profile, projekte, schichten,
    engpass: { nr: 3, key: "bestaetigt", label: "Bestätigt", profil: "einsatzleiter", regel: "unter_soll", stunden: glieder[2].messung.abstandStunden, satz: "„Bestätigt“ am weitesten unter seinem Soll (Std.)",
      wege: [{ nr: 2, label: "Geplant", stunden: 8 }, { nr: 3, label: "Bestätigt", stunden: 24 }],
      ursachen: [{ regel: "nachweis_laeuft_ab", text: "Nachweis läuft vor einer geplanten Schicht ab", profil: "verwaltung", stunden: 8 }, { regel: "material_nicht_bereit", text: "Material nicht bereit", profil: "material", stunden: 8 }, { regel: "ohne_fall", text: "Kein Fall in der Liste", profil: "einsatzleiter", stunden: 8 }] },
    summe: { stunden: sum(schichten), verlust, offen: sum(schichten.filter((x) => x.offenAn != null)), projekte: addition(verlust, projekte.map((p) => p.verlustStunden)), schichten: addition(verlust, verloren.map((x) => x.stunden)),
      organisation: { je, ohneSchicht: [], ...addition(verlust, je.map((x) => x.stunden)) }, stimmt: true },
    nichtGelesen: [{ quelle: "LV-Tracker", text: "Bilanz nicht gelesen" }, { quelle: "Konten der App", text: "System nicht gelesen" }],
  };
}
