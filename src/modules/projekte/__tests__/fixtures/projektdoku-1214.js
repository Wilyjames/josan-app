// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — un monde INVENTÉ (erfunden) à la forme d'Offenbach : 4 Lose, une semaine
//  de plan (la semaine ÉCOULÉE par rapport à `heute`), Bemerkungen, Hinweise, Material, un Storno, un Nachtrag.
//  Aucun nom réel, aucun montant réel.
// ============================================================
import { kwVorwoche } from "../../projektDoku1214.js";

const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerP = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const p = (name, fn = "100 SI") => ({ funktion: fn, gemeldet: name, abgerechnet: "", auto: "" });
const tag = (pnr, uhr = "22:00-06:00", extra = {}) => ({ ...leerTag, uhrzeit: uhr, kunde: "Auftraggeber (erfunden)", anr: "A-OF-0001", pnr, ...extra });
const fuenf = (pnr, uhr, z) => [tag(pnr, uhr, { z }), tag(pnr, uhr), tag(pnr, uhr), tag(pnr, uhr, { status: "Storniert" }), tag(pnr, uhr), leerTag, leerTag];
const reihe = (name, fn, tage = [0, 1, 2, 3, 4]) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? p(name, fn) : leerP)) });

export const PROJEKT = Object.freeze({
  id: "pj-of-erfunden", titel: "Offenbach Gleiserneuerung (erfunden)", kunde: "Auftraggeber (erfunden)", pnr: "", anrs: ["A-OF-0001"], baustellen: [],
  lose: [
    { id: "los_011", projektNr: "OF-26-011", titel: "Nord (erfunden)", kurz: "Los 1" },
    { id: "los_012", projektNr: "OF-26-012", titel: "Süd (erfunden)", kurz: "Los 2" },
    { id: "los_013", projektNr: "OF-26-013", titel: "Ost (erfunden)", kurz: "Los 3" },
    { id: "los_014", projektNr: "OF-26-014", titel: "West (erfunden)", kurz: "Los 4" },
  ],
});

/** Un 2e projet (inventé), à UNE Baustelle, rangé AVANT Offenbach dans le stockage : l'onglet du module doit pourtant
 *  proposer Offenbach (4 Lose) en tête (ordre Z1 14.12, Q1). */
export const PROJEKT_EINZELN = Object.freeze({
  id: "pj-ha-erfunden", titel: "Hanau Bahnsteig (erfunden)", kunde: "Auftraggeber (erfunden)", pnr: "HA-26-001", anrs: [], baustellen: [], lose: [],
});

/** La semaine ÉCOULÉE (celle que le bouton du lundi documente), dépliée comme l'app la tient. */
export function wochen(heute) {
  const K = kwVorwoche(heute);
  const [j, m, d] = K.montag.split("-").map(Number);
  const monday = new Date(j, m - 1, d).toISOString();
  const tagLabel = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
  const so = K.sonntag;
  const wtag = `${tagLabel(K.montag)}-${tagLabel(so)}.${so.slice(2, 4)}`;
  const z1 = { bemerkungen: [{ id: "b1", text: "Sperrpause pünktlich übergeben, Gleis 2 frei ab 23:10 (erfunden)", autor: "Disposition (erfunden)" }],
    hinweise: [{ id: "h1", kategorie: "sicherheit", kritisch: true, text: "Warnkleidung Klasse 3 und Helm, Zugang nur über Tor B (erfunden)" },
      { id: "h2", kategorie: "organisation", text: "Übergabe an die Frühschicht am Container 4 (erfunden)" }],
    betra: "Betra 26-0001 (erfunden)", sipla: "SiPla 26-0001 (erfunden)", artDerArbeit: "Schienenwechsel (erfunden)" };
  const z2 = { bemerkungen: [{ id: "b2", text: "Schotterlieferung verspätet, 40 Minuten Wartezeit (erfunden)", autor: "Teamleitung (erfunden)" }] };
  return { tag: wtag, weeks: [{ tag: wtag, monday, blocks: [
    { addr: "Offenbach, Gleisfeld Nord (erfunden)", rechnr: "", titles: ["Offenbach Los 1 (erfunden)", "", "", "", "", "", ""], days: fuenf("OF-26-011", "22:00-06:00", z1),
      pers: [reihe("Anna Erfunden", "100 SI"), reihe("Bodo Erfunden", "100 SI"), reihe("Carla Erfunden", "200 HFE", [0, 1, 2]), reihe("Dirk Erfunden", "300 BÜP", [3, 4])],
      mat: [{ tag: 0, name: "ATWS-Anlage (erfunden)", menge: 2, einheit: "Stück" }, { tag: 1, name: "ATWS-Anlage (erfunden)", menge: 2, einheit: "Stück" },
        { tag: 0, name: "Absperrgitter (erfunden)", menge: 12, einheit: "Stück" }, { tag: 3, name: "Kabel (erfunden)", menge: 50, einheit: "m" }] },
    { addr: "Offenbach, Gleisfeld Süd (erfunden)", rechnr: "", titles: ["Offenbach Los 2 (erfunden)", "", "", "", "", "", ""], days: fuenf("OF-26-012", "07:00-15:30", z2),
      pers: [reihe("Emil Erfunden", "100 SI"), reihe("Frida Erfunden", "100 SI", [0, 1])], mat: [] },
    { addr: "", rechnr: "", titles: ["Offenbach Los 3 (erfunden)", "", "", "", "", "", ""], days: [tag("OF-26-013", "06:00-14:00"), leerTag, leerTag, leerTag, leerTag, leerTag, leerTag],
      pers: [reihe("Gero Erfunden", "100 SI", [0])], mat: [] },
  ] }] };
}
export const nachtraege = (heute) => {
  const K = kwVorwoche(heute);
  return [{ id: "n1", projektId: PROJEKT.id, nr: "N-001", ref: "lv:los_011", betreff: "Mehrstunden Sperrpause (erfunden)", status: "erfasst", ts: `${K.montag}T10:00:00.000Z` }];
};
export const hinweise = (wtag) => ({ [`${wtag}|0`]: "Baustellenleitung vor Ort ab 21:30, Einweisung am Container 4 (erfunden)" });
export const ln = (wtag) => ({ [`${wtag}|0|0`]: { st: "hochgeladen" }, [`${wtag}|0|1`]: { st: "hochgeladen" }, [`${wtag}|1|0`]: { st: "hochgeladen" } });

/** Un faux serveur EN MÉMOIRE qui tient les mêmes règles que 20261214100000 (pour la scène du navigateur). */
export function speicherServer(start = []) {
  const zeilen = start.map((x) => ({ ...x }));
  let n = zeilen.length;
  const fehler = (code, message) => ({ data: null, error: { code, message } });
  const jetzt = () => new Date().toISOString();
  return {
    zeilen,
    async rpc(fn, a) {
      if (fn === "projekt_doku_lesen") return { data: zeilen.filter((z) => z.projektId === a.p_projekt).map((z) => ({ ...z })), error: null };
      if (fn === "projekt_doku_speichern") {
        const leb = zeilen.find((z) => z.projektId === a.p_projekt && z.baustelle === a.p_baustelle && z.kw === a.p_kw && z.zustand !== "ersetzt");
        if (a.p_ersetzt) {
          if (!leb || leb.id !== a.p_ersetzt) return fehler("PT409", "Die Fassung hat sich geändert — bitte neu laden");
          Object.assign(leb, { zustand: "ersetzt", ersetztAm: jetzt(), ersetztGrund: a.p_grund || null });
          const neu = { id: `d${++n}`, projektId: a.p_projekt, baustelle: a.p_baustelle, kw: a.p_kw, zustand: "gespeichert", fassung: leb.fassung + 1, vorgaenger: leb.id,
            inhalt: a.p_inhalt, zonen: a.p_zonen, unterschriften: [], erstelltAm: jetzt(), geaendertAm: jetzt() };
          zeilen.push(neu); return { data: neu, error: null };
        }
        if (leb) {
          if (leb.id !== a.p_id) return fehler("PT409", "Die Fassung hat sich geändert — bitte neu laden");
          if (leb.unterschriften.length) return fehler("55006", "Bereits unterschrieben — Inhalt eingefroren");
          Object.assign(leb, { inhalt: a.p_inhalt, zonen: a.p_zonen, geaendertAm: jetzt() }); return { data: leb, error: null };
        }
        const neu = { id: `d${++n}`, projektId: a.p_projekt, baustelle: a.p_baustelle, kw: a.p_kw, zustand: "gespeichert", fassung: 1, vorgaenger: null,
          inhalt: a.p_inhalt, zonen: a.p_zonen, unterschriften: [], erstelltAm: jetzt(), geaendertAm: jetzt() };
        zeilen.push(neu); return { data: neu, error: null };
      }
      if (fn === "projekt_doku_unterschreiben") {
        const z = zeilen.find((x) => x.id === a.p_id);
        if (!z || z.zustand !== "gespeichert") return fehler("55006", "Diese Fassung ist abgeschlossen");
        if (z.unterschriften.some((s) => s.zone === a.p_zone)) return fehler("PT409", "Diese Zone ist bereits unterschrieben");
        z.unterschriften = [...z.unterschriften, { zone: a.p_zone, name: a.p_name, funktion: a.p_funktion, zeit: jetzt(), bild: a.p_bild }];
        z.ersteUnterschriftAm = z.ersteUnterschriftAm || jetzt();
        if (z.zonen.every((y) => z.unterschriften.some((s) => s.zone === y.zone))) { z.zustand = "unterschrieben"; z.unterschriebenAm = jetzt(); }
        return { data: z, error: null };
      }
      return fehler("42883", "unbekannt");
    },
  };
}
