// ============================================================
//  G14 — DOCUMENTS & DATENCENTER.
//  Août 2026 : SAKRA-Schein d'Anna expire demain, celui de Bertan
//  a expiré hier, Carlos n'en a jamais déposé. Un arrêt maladie,
//  un TÜV, un permis, un LN, une facture, un ticket, une photo.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG } from "./_radiographie.js";
import {
  tageBis, DOKUMENT_KATEGORIEN, WARNUNG_STANDARD, kategorieLabel, istMedizinisch,
  DOKUMENT_STATUS, dokumentStatus, statusInfo, PRUEF_STICHTAG, PRUEF_STATUS,
  PRUEF_LABEL, dokumentPruefung, istVoraussetzung, DOKUMENT_REGELN,
  DOKUMENT_REGEL_STANDARD, dokumentRegelLabel, dokumentRegel, maPlanbar,
  funktionenVon, nichtPlanbar, laeuftAbListe, dokumenteVon,
} from "../modules/verwaltung/logic.js";
import {
  KATEGORIEN, ALLES_ROLLEN, kategorienFuer, BEARB_STATUS, BEARB_META,
  bearbStatusVon, bearbBilanz, katMeta, sammleDokumente, SORT_FELDER,
  sortiereDokumente, filtereDokumente, zaehleNachKategorie, wendeOverlayAn,
  nurMeineKategorien, datencenterBadge,
} from "../modules/datencenter/logic.js";
import { fuehrerscheinStatus, tuevWartungInfo } from "../modules/fuhrpark/logic.js";
import { setBestaetigungsTor } from "../lib/woche.js";

const P = (x) => JSON.stringify(x);
const HEUTE = new Date("2026-08-11T12:00:00");

const TYPEN = [
  { id: "t1", name: "SAKRA-Schein", kategorie: "schein", pflicht: true,
    voraussetzungFuerFunktionen: ["150 SA", "175 SA W"], warnungTage: [30, 7] },
  { id: "t2", name: "ATWS-Berechtigung", kategorie: "schein", pflicht: true,
    voraussetzungFuerFunktionen: ["400 ATWS B"], warnungTage: [30, 7] },
  { id: "t3", name: "Arbeitsunfähigkeit", kategorie: "medizinisch", pflicht: false },
  { id: "t4", name: "Arbeitsvertrag", kategorie: "vertrag", pflicht: false },
  { id: "t5", name: "PSA-Quittung", kategorie: "psa_quittung", pflicht: false },
];
const DOKS = [
  { id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-08-12", dateiId: "f1",
    createdAt: "2026-08-06T08:00:00Z", pruefung: { status: "geprueft", von: "Verwaltung", am: "2026-07-01" } },
  { id: "d2", mitarbeiterId: "m2", typId: "t1", ablaufAm: "2026-08-10", dateiId: "f2",
    createdAt: "2026-08-06T08:00:00Z", pruefung: { status: "geprueft", von: "Verwaltung", am: "2026-07-01" } },
  { id: "d3", mitarbeiterId: "m1", typId: "t3", ablaufAm: "", dateiId: "f3", createdAt: "2026-08-06T08:00:00Z" },
  { id: "d4", mitarbeiterId: "m1", typId: "t4", ablaufAm: "", dateiId: "f4", createdAt: "2026-07-01T08:00:00Z" },
  { id: "d5", mitarbeiterId: "m2", typId: "t1", ablaufAm: "2027-06-30", dateiId: "f5",
    createdAt: "2026-08-06T08:00:00Z", pruefung: { status: "geprueft", von: "Verwaltung", am: "2026-08-05" } },
  { id: "d6", mitarbeiterId: "m1", typId: "t2", ablaufAm: "2026-09-30", dateiId: "f6",
    createdAt: "2026-08-06T08:00:00Z", pruefung: { status: "unklar", von: "Verwaltung", am: "2026-08-06" } },
  { id: "d7", mitarbeiterId: "m3", typId: "t5", ablaufAm: "", dateiId: "f7", deletedAt: "2026-08-01" },
];
const MA = [{ id: "m1", name: "Anna" }, { id: "m2", name: "Bertan" }, { id: "m3", name: "Carlos" }];

describe("G14", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setBestaetigungsTor(null);

    // ---------- 1. LE STATUT D'UN DOCUMENT ----------
    say("kategorien", DOKUMENT_KATEGORIEN.map((k) => `${k}=${kategorieLabel(k)}`));
    say("warnung", WARNUNG_STANDARD);
    say("tageBis", ["2026-08-12", "2026-08-10", "2026-09-30", "2027-06-30", ""]
      .map((d) => `${d || "leer"}: ${tageBis(d, HEUTE)}`));
    say("statusListe", DOKUMENT_STATUS);
    for (const [nom, abl] of [["morgen", "2026-08-12"], ["gestern", "2026-08-10"],
      ["heute", "2026-08-11"], ["in7Wochen", "2026-09-30"], ["naechstesJahr", "2027-06-30"],
      ["unbefristet", ""]]) {
      const st = dokumentStatus(abl, [30, 7], HEUTE);
      say("status." + nom, `${st} · ${P(statusInfo(st))}`);
    }
    say("medizinisch", DOKUMENT_KATEGORIEN.map((k) => `${k}:${istMedizinisch(k)}`));

    // ---------- 2. LA VÉRIFICATION HUMAINE ----------
    say("pruefStichtag", PRUEF_STICHTAG);
    say("pruefStatus", PRUEF_STATUS.map((s) => `${s}=${PRUEF_LABEL[s]}`));
    for (const d of DOKS.slice(0, 6)) {
      const p = dokumentPruefung(d, HEUTE);
      say("pruefung." + d.id, P(p));
    }
    say("voraussetzung", TYPEN.map((t) => `${t.name}: ${istVoraussetzung(t)}`));
    say("voraussetzung.ohnePflicht", istVoraussetzung({ voraussetzungFuerFunktionen: ["150 SA"] }));
    say("voraussetzung.leer", istVoraussetzung({}));

    // ---------- 3. QUI PEUT ÊTRE PLANIFIÉ ----------
    say("regeln", DOKUMENT_REGELN.map((r) => `${r}: ${dokumentRegelLabel(r)}`));
    say("regelStandard", DOKUMENT_REGEL_STANDARD);
    say("regel.gesetzt", `${dokumentRegel({ dokumentRegel: "auch_fehlend" })} · unbekannt -> ${dokumentRegel({ dokumentRegel: "quatsch" })}`);
    for (const m of MA) {
      const meine = DOKS.filter((d) => d.mitarbeiterId === m.id);
      const p1 = maPlanbar(meine, TYPEN, ["150 SA"], HEUTE);
      const p2 = maPlanbar(meine, TYPEN, ["150 SA"], HEUTE, { dokumentRegel: "auch_fehlend" });
      say("planbar." + m.name, `nur_abgelaufen ${p1.planbar} (${(p1.gruende || []).map((g) => g.typName + (g.fehlt ? " FEHLT" : g.pruef ? " " + g.pruef : " abgelaufen")).join("; ") || "—"}) · auch_fehlend ${p2.planbar} (${(p2.gruende || []).map((g) => g.typName + (g.fehlt ? " FEHLT" : g.pruef ? " " + g.pruef : " abgelaufen")).join("; ") || "—"})`);
    }
    say("planbar.Anna_ATWS", (() => {
      const p = maPlanbar(DOKS.filter((d) => d.mitarbeiterId === "m1"), TYPEN, ["400 ATWS B"], HEUTE);
      return `${p.planbar} (${(p.gruende || []).map((g) => g.typName + (g.fehlt ? " FEHLT" : g.pruef ? " " + g.pruef : " abgelaufen")).join("; ") || "—"})`;
    })());
    say("planbar.Bertan_erneuert", "d2 abgelaufen ABER d5 gueltig -> "
      + maPlanbar(DOKS.filter((d) => d.mitarbeiterId === "m2"), TYPEN, ["150 SA"], HEUTE).planbar);
    say("nichtPlanbar", nichtPlanbar(MA, DOKS, TYPEN, {}, HEUTE).map((x) => x.name + ": " + x.gruende.map((g) => g.typName + (g.fehlt ? " FEHLT" : g.pruef ? " " + g.pruef : " abgelaufen")).join("; ")));
    say("nichtPlanbar.streng", nichtPlanbar(MA, DOKS, TYPEN, {}, HEUTE, { dokumentRegel: "auch_fehlend" }).map((x) => x.name + ": " + x.gruende.map((g) => g.typName + (g.fehlt ? " FEHLT" : g.pruef ? " " + g.pruef : " abgelaufen")).join("; ")));
    say("funktionenVon", "aus MA: " + P(funktionenVon({ id: "m1", funktionen: ["150 SA"] }, {})) + " · aus Mapping: " + P(funktionenVon({ id: "m2" }, { m2: ["400 ATWS B"] })));

    // ---------- 4. CE QUI EXPIRE ----------
    const ab = laeuftAbListe(DOKS, TYPEN, MA, HEUTE);
    say("laeuftAb", ab.map((d) => `${d.maName} · ${d.typName} · ${d.status} · ${d.tage} Tage`));
    say("laeuftAb.geloeschte", ab.filter((d) => d.id === "d7").length + " (geloeschte zaehlen nicht)");
    say("dokumenteVon.Anna", dokumenteVon(DOKS, TYPEN, "m1", HEUTE)
      .map((d) => `${d.typName} (${d.kategorie}) ${d.status}`));
    say("dokumenteVon.Carlos", dokumenteVon(DOKS, TYPEN, "m3", HEUTE).length + " (das geloeschte ist raus)");

    // ---------- 5. LE PERMIS ET LE TÜV ----------
    say("fs.gueltig", P(fuehrerscheinStatus({ nummer: "A1", gueltigBis: "2031-01-01" }, HEUTE)));
    say("fs.laeuftAb", P(fuehrerscheinStatus({ nummer: "A1", gueltigBis: "2026-09-15" }, HEUTE)));
    say("fs.abgelaufen", P(fuehrerscheinStatus({ nummer: "A1", gueltigBis: "2026-08-10" }, HEUTE)));
    say("fs.fehlt", P(fuehrerscheinStatus(null, HEUTE)));
    say("tuev.gueltig", P(tuevWartungInfo("2027-05-31", HEUTE)));
    say("tuev.abgelaufen", P(tuevWartungInfo("2026-07-31", HEUTE)));
    say("tuev.ohne", P(tuevWartungInfo("", HEUTE)));

    // ---------- 6. LE DATENCENTER ----------
    say("katListe", KATEGORIEN.map((k) => `${k.id} ${k.ic} ${k.label} (${(k.rollen || []).join("/") || "—"})`));
    say("allesRollen", ALLES_ROLLEN);
    const profile = ["master", "chefin", "teamleiter", "einsatzleiter", "lohn", "lnb",
      "kraftstoff", "material", "fuhrpark", "verwaltung", "statistiker", "projektmanager"];
    for (const d of profile) say("kategorien." + d, kategorienFuer(d).join(","));
    say("vertraulich.material", `sieht au? ${kategorienFuer("material").includes("au")} · ma_dokument? ${kategorienFuer("material").includes("ma_dokument")} · lohn? ${kategorienFuer("material").includes("lohn")}`);
    say("vertraulich.verwaltung", `sieht au? ${kategorienFuer("verwaltung").includes("au")} · ma_dokument? ${kategorienFuer("verwaltung").includes("ma_dokument")}`);
    say("vertraulich.lohn", `sieht lohn? ${kategorienFuer("lohn").includes("lohn")} · au? ${kategorienFuer("lohn").includes("au")}`);

    // ---------- 7. LES PIÈCES RASSEMBLÉES ----------
    const week = { tag: "KW33", monday: MONTAG, blocks: [{ addr: "x",
      titles: ["Fulda Hbf", "", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-16:00", anr: "A-4711", kunde: "DB" }, {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Anna" }, {}, {}, {}, {}, {}, {}] }],
      mat: [] }] };
    const alles = sammleDokumente({
      weeks: [week],
      lnState: { "KW33|0|0": { st: "geprueft", fileId: "ln1", fname: "LN_Fulda.pdf" } },
      fuelreq: { belege: [{ id: "b1", dateiId: "tb1", transaktionId: "t1", belegBetrag: 72.4, createdAt: "2026-08-11" }],
        anfragen: [{ id: "a1", maId: "m1", name: "Anna", dateiId: "an1" }], transaktionen: [{ id: "t1", anfrageId: "a1" }] },
      fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "KL-JS 100" }], dokumente: [{ id: "fd1", dateiId: "fz1", titel: "Zulassung.pdf", fahrzeugId: "f1" }],
        protokolle: [{ id: "pr1", dateiId: "pr1", art: "uebernahme", fahrzeugId: "f1" }] },
      verwaltung: { maDokumente: DOKS, dokumentTypen: TYPEN, mitarbeiter: MA },
      antraege: [{ id: "an9", art: "krank", typ: "krank", maId: "m1", fileId: "au1", fname: "AU_Anna.pdf", von: "2026-08-10", bis: "2026-08-12" }],
      lohn: [{ id: "l1", maId: "m1", monat: "2026-07", fileId: "lo1", fname: "Lohn_Anna_07.pdf" }],
      fotos: { "KW33|0|0": [{ fileId: "fo1", fname: "Gleis.jpg" }] },
      rechnungZuordnung: { "KW33|0": { nr: "RE-1001", dateiId: "re1", fname: "RE-1001.pdf" } },
    });
    say("sammler.anzahl", alles.length);
    say("sammler.jeKategorie", P(zaehleNachKategorie(alles)));
    say("sammler.beispiele", alles.slice(0, 8).map((d) => `${d.kategorie}: ${d.titel || d.name || d.id}`));
    say("sortFelder", SORT_FELDER.map((f) => (typeof f === "string" ? f : f.id || P(f))));
    say("sortiert.datum", sortiereDokumente(alles, "datum").slice(0, 3).map((d) => d.kategorie));
    say("filter.kategorie", filtereDokumente(alles, { kategorie: "ln" }).length);
    say("filter.suche", filtereDokumente(alles, { suche: "Fulda" }).length);
    say("filter.leer", filtereDokumente(alles, {}).length);
    say("nurMeine.material", nurMeineKategorien(alles, "material").length + " von " + alles.length);
    say("nurMeine.verwaltung", nurMeineKategorien(alles, "verwaltung").length);
    say("nurMeine.master", nurMeineKategorien(alles, "master").length);
    for (const d of ["material", "kraftstoff", "lohn", "verwaltung", "einsatzleiter", "fuhrpark"])
      say("geheim." + d, nurMeineKategorien(alles, d).map((x) => x.kategorie).filter((v, i, a) => a.indexOf(v) === i).join(","));

    // ---------- 8. LE CYCLE DE VIE D'UNE PIÈCE ----------
    say("bearbStatus", BEARB_STATUS.map((s) => `${s}=${(BEARB_META[s] || {}).label || "?"}`));
    const overlay = { "ln:KW33|0|0": { st: "bearbeitet", von: "LN-Manager", ts: "2026-08-11" } };
    const mitStatus = wendeOverlayAn(alles, overlay);
    say("overlay", mitStatus.filter((d) => d.bearbStatus && d.bearbStatus !== "neu")
      .map((d) => `${d.kategorie}: ${d.bearbStatus}`));
    say("bearbBilanz", P(bearbBilanz(mitStatus)));
    say("badge", datencenterBadge(mitStatus, "lnb"));
    say("badge.master", datencenterBadge(mitStatus, "master"));

    // ---------- 9. L'APP AUTOUR ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2, dokumente: DOKS, dokumentTypen: TYPEN });
    say("app.verwaltung", r.verwaltung);
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ---------- 10. LES DROITS ----------
    say("recht.verwaltung", rechte("verwaltung"));
    say("recht.datencenter", rechte("datencenter"));
    say("recht.medizin", rechte("medizin"));

    console.log("###G14###\n" + L.join("\n") + "\n###END###");
    expect(DOKS.length).toBe(7);
  });
});
