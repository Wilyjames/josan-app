// ============================================================
//  G07 — MATERIAL. KW33, Homburg Saar Gleis 3 et Landstuhl Gleis 2.
//  12 ATWS-Signalgeber, 200 Leitkegel 75 cm, 6 Handlampen.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte } from "./_radiographie.js";
import {
  mengeZahl, normName, MAT_KATEGORIEN, MAT_LAGER, artikelLager, matLagerLabel,
  matKategorieLabel, MAT_STATUS, DRAUSSEN_STATUS, RADAR_TAGE,
  materialVerlauf, materialBestand, nachbestellRadar, lagerInventar,
  bestandJeBaustelle, mengeDraussen, inventarRadar, inventarKennzahlen,
  inventarArtikelFehler, matArtikelCode, scanArtikel, scanArtikelId, qrEinheiten,
  geplanteAusgabe, artikelStand, fehlgeschlageneKandidaten, echtzeitUebersicht,
  offeneRueckgabeMenge, materialPlanStatus, baustelleEnde, offeneRueckgaben,
  verfolgungKennzahlen, letzterEmpfaenger, materialVorschlaege, meinMaterial,
  materialEngpass, materialWochenBericht, keinMaterialAusgang, stornoMaterial,
  materialKachel,
} from "../modules/material/logic.js";

const HEUTE = new Date("2026-08-20T12:00:00");
const B1 = "Homburg Saar, Gleis 3";
const B2 = "Landstuhl, Gleis 2";

const INV = [
  { id: "i1", name: "ATWS-Signalgeber", kategorie: "atws", bestand: 12, mindest: 4,
    preis: 850, standort: "Lager Halle A", einzelStueck: true },
  { id: "i2", name: "Leitkegel 75 cm", kategorie: "absperrung", bestand: 200, mindest: 50,
    preis: 12, standort: "Lager Hof" },
  { id: "i3", name: "Handlampe", kategorie: "werkzeug", bestand: 6, mindest: 2,
    preis: 45, standort: "Lager Halle A" },
];

const BEW = [
  { id: "b1", artikelId: "i1", typ: "ausgabe", menge: 4, baustelle: B1, empfaenger: "Anna",
    ts: "2026-08-10T06:00:00Z", uebergabeArt: "direkt", empfangBestaetigt: true },
  { id: "b2", artikelId: "i2", typ: "ausgabe", menge: 40, baustelle: B1, empfaenger: "Anna",
    ts: "2026-08-10T06:00:00Z", uebergabeArt: "direkt", empfangBestaetigt: true },
  { id: "b3", artikelId: "i1", typ: "rueckgabe", menge: 2, baustelle: B1,
    ts: "2026-08-12T15:00:00Z", zustand: "ok" },
  { id: "b4", artikelId: "i1", typ: "ausgabe", menge: 2, baustelle: B2, empfaenger: "Bertan",
    ts: "2026-08-12T16:00:00Z", uebergabeArt: "direkt", empfangBestaetigt: true },
  { id: "b5", artikelId: "i3", typ: "ausgabe", menge: 2, baustelle: B1, empfaenger: "Carlos",
    ts: "2026-07-31T06:00:00Z", uebergabeArt: "depot", empfangBestaetigt: false },
];

const P = (x) => JSON.stringify(x);

describe("G07", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));

    // le plan de la semaine, utile des la section 2
    const weekVor = { tag: "KW33", monday: "2026-08-10", blocks: [{
      titles: [B1, B1, B1, "", "", "", ""],
      days: [{ uhrzeit: "07:00-16:00", anr: "A-4712" }, { uhrzeit: "07:00-16:00", anr: "A-4712" },
        { uhrzeit: "07:00-16:00", anr: "A-4712" }, {}, {}, {}, {}],
      pers: [{ perDay: [{ gemeldet: "Anna" }, { gemeldet: "Anna" }, { gemeldet: "Anna" }, {}, {}, {}, {}] }],
      mat: [{ name: "ATWS-Signalgeber", menge: 4, artikelId: "i1", status: "auf Baustelle" },
        { name: "Leitkegel 75 cm", menge: 40, artikelId: "i2", status: "auf Baustelle" }] }] };
    const weekStorno2 = JSON.parse(JSON.stringify(weekVor));
    for (let d = 0; d < 3; d++) weekStorno2.blocks[0].days[d].status = "Storniert";

    // ---------- 1. L'INVENTAIRE ----------
    say("kategorien", MAT_KATEGORIEN);
    say("lager", MAT_LAGER.map((x) => x.join("=")));
    for (const a of INV) say("artikel." + a.name,
      `${a.bestand} Stueck · Mindest ${a.mindest} · ${a.preis} EUR · ${matKategorieLabel(a.kategorie)} · Lager ${matLagerLabel(artikelLager(a))} · Code ${matArtikelCode(a)}`);
    say("statusListe", MAT_STATUS.filter(Boolean).slice(0, 18));
    say("draussenStatus", DRAUSSEN_STATUS);
    say("radarTage", RADAR_TAGE);
    say("mengeZahl", `"12" -> ${mengeZahl("12")} · "12,5" -> ${mengeZahl("12,5")} · "viele" -> ${mengeZahl("viele")} · leer -> ${mengeZahl("")}`);
    say("normName", `gleich? ${normName("ATWS-Signalgeber") === normName("ATWS Signalgeber")}`);
    say("fehler.ohneName", inventarArtikelFehler({ bestand: 5 }));
    say("fehler.negativ", inventarArtikelFehler({ name: "X", bestand: -3 }));
    say("fehler.ok", inventarArtikelFehler(INV[0]));

    // ---------- 2. OÙ EST QUOI ----------
    for (const a of INV) {
      const st = artikelStand(a, BEW);
      say("stand." + a.name, `Bestand ${st.bestand} · im Lager ${st.imLager} · draussen ${st.draussen} · je Baustelle ${P(st.jeBaustelle)}`);
    }
    say("bestandJeBaustelle", P(bestandJeBaustelle(materialVerlauf([weekVor]))).slice(0, 220));
    say("mengeDraussen", P(mengeDraussen(materialVerlauf([weekVor]))).slice(0, 160));
    const angereichert = lagerInventar(INV, materialVerlauf([weekVor]), { bewegungen: BEW });
    say("lagerInventar", angereichert.map((a) => `${a.name}: verfuegbar ${a.verfuegbar} · draussen ${a.draussen} · unterMindest ${a.unterMindest}`));
    say("kennzahlen", P(inventarKennzahlen(angereichert)));
    const echt = echtzeitUebersicht({ inventar: INV, bewegungen: BEW });
    say("echtzeit.zeilen", echt.length);
    say("echtzeit", echt.map((r) => `${r.material} | ${r.menge} | ${r.standort} | ${r.baustelle} | ${r.empfaenger} | ${r.letzteBewegung} | ${r.status}`));

    // ---------- 3. LE SEUIL ET LE RADAR ----------
    say("nachbestell.normal", nachbestellRadar(INV.map((a) => ({ name: a.name, menge: artikelStand(a, BEW).imLager })),
      Object.fromEntries(INV.map((a) => [a.name, a.mindest]))).map((x) => `${x.name}: ${x.menge}/${x.min} — fehlt ${x.fehlt}`));
    say("nachbestell.knapp", nachbestellRadar(
      [{ name: "ATWS-Signalgeber", menge: 3 }, { name: "Leitkegel 75 cm", menge: 160 }],
      { "ATWS-Signalgeber": 4, "Leitkegel 75 cm": 50 }).map((x) => `${x.name}: ${x.menge}/${x.min} — fehlt ${x.fehlt}`));
    say("nachbestell.ohneSchwelle", nachbestellRadar([{ name: "X", menge: 1 }], {}).length);
    say("inventarRadar", inventarRadar(angereichert).map((a) => `${a.name}: fehlt ${a.fehlt}`));
    say("inventarRadar.knapp", inventarRadar(lagerInventar(
      INV.map((a) => (a.id === "i3" ? { ...a, bestand: 1 } : a)), materialVerlauf([weekVor]),
      { bewegungen: BEW })).map((a) => `${a.name}: fehlt ${a.fehlt}`));
    say("engpass", P(materialEngpass(INV, BEW, [weekVor])).slice(0, 260));

    // ---------- 4. LE MATÉRIEL JAMAIS RENTRÉ ----------
    say("fehlgeschlagen.20Tage", fehlgeschlageneKandidaten(BEW, HEUTE, 14).map((b) => `${b.artikelId} x${b.menge} an ${b.empfaenger} seit ${b.ts.slice(0, 10)}`));
    say("fehlgeschlagen.30TageGrenze", fehlgeschlageneKandidaten(BEW, HEUTE, 30).length);
    say("fehlgeschlagen.schonStorniert", fehlgeschlageneKandidaten(
      BEW.map((b) => (b.id === "b5" ? { ...b, storniert: true } : b)), HEUTE, 14).length);
    say("fehlgeschlagen.bestaetigt", fehlgeschlageneKandidaten(
      BEW.map((b) => (b.id === "b5" ? { ...b, empfangBestaetigt: true } : b)), HEUTE, 14).length);
    const week = { tag: "KW33", monday: "2026-08-10", blocks: [{
      titles: [B1, B1, B1, "", "", "", ""],
      days: [{ uhrzeit: "07:00-16:00", anr: "A-4712" }, { uhrzeit: "07:00-16:00", anr: "A-4712" },
        { uhrzeit: "07:00-16:00", anr: "A-4712" }, {}, {}, {}, {}],
      pers: [{ perDay: [{ gemeldet: "Anna" }, { gemeldet: "Anna" }, { gemeldet: "Anna" }, {}, {}, {}, {}] }],
      mat: [{ name: "ATWS-Signalgeber", menge: 4, artikelId: "i1" },
        { name: "Leitkegel 75 cm", menge: 40, artikelId: "i2" }] }] };
    say("baustelleEnde", baustelleEnde([week], B1));
    say("baustelleEnde.unbekannt", baustelleEnde([week], "Nirgendwo"));
    const offen = offeneRueckgaben(INV, BEW, [week], HEUTE);
    say("offeneRueckgaben", offen.map((o) => `${o.name} x${o.menge} auf ${o.baustelle} · ueberfaellig ${o.ueberfaellig}`));
    say("verfolgung", P(verfolgungKennzahlen(INV, BEW, [week], HEUTE)));
    say("letzterEmpfaenger.B1", P(letzterEmpfaenger(BEW, "i1", B1) || null).slice(0, 100));
    say("letzterEmpfaenger.B2", P(letzterEmpfaenger(BEW, "i1", B2) || null).slice(0, 100));

    // ---------- 5. LE RETOUR EN VÉRIFICATION ----------
    const rueck = [
      { id: "r1", artikelId: "i2", baustelle: B1, menge: 15, status: "pruefung", maName: "Anna" },
      { id: "r2", artikelId: "i2", baustelle: B1, menge: 10, status: "freigegeben", maName: "Anna" },
    ];
    say("rueckgabe.inPruefung", offeneRueckgabeMenge(rueck, { artikelId: "i2", baustelle: B1 }));
    say("rueckgabe.andererArtikel", offeneRueckgabeMenge(rueck, { artikelId: "i1", baustelle: B1 }));
    say("rueckgabe.jeMA", offeneRueckgabeMenge(rueck, { maName: "Anna" }));
    say("offeneRueckgaben.mitPruefung", offeneRueckgaben(INV, BEW, [week], HEUTE, rueck)
      .map((o) => `${o.name} x${o.menge} · inPruefung ${o.inPruefung}`));
    say("verfolgung.mitPruefung", P(verfolgungKennzahlen(INV, BEW, [week], HEUTE, rueck)));

    // ---------- 6. LE STATUT AUTOMATIQUE DANS LE PLAN ----------
    for (const m of week.blocks[0].mat)
      say("planStatus." + m.name, P(materialPlanStatus(m, B1, INV, BEW, [])));
    say("planStatus.inPruefung", P(materialPlanStatus(week.blocks[0].mat[1], B1, INV, BEW, rueck)));
    say("planStatus.depotOffen", P(materialPlanStatus({ name: "Handlampe", menge: 2 }, B1, INV, BEW, [])));
    say("planStatus.unbekannt", P(materialPlanStatus({ name: "Kettensaege", menge: 1 }, B1, INV, BEW, [])));

    // ---------- 7. LE QR ----------
    say("qr.code", INV.map((a) => `${a.name} -> ${matArtikelCode(a)}`));
    const e1 = qrEinheiten({ ...INV[0], qrAnzahl: 12 }), e2 = qrEinheiten(INV[1]);
    say("qr.einzelStueck", `${e1.length} Etiketten · erste: ${P(e1.slice(0, 3))}`);
    say("qr.lose", `${e2.length} Etikett(en) · ${P(e2)}`);
    say("qr.scanEinheit", P(scanArtikel("https://josan.app/qr?mat=" + matArtikelCode(INV[0]) + "&unit=7", INV)));
    say("qr.scanUrl", P(scanArtikel("https://josan.app/qr?mat=" + matArtikelCode(INV[1]), INV)));
    say("qr.scanCode", P(scanArtikel(matArtikelCode(INV[0]), INV) || null).slice(0, 90));
    say("qr.scanId", P(scanArtikelId("i2", INV) || null).slice(0, 90));
    say("qr.scanUnbekannt", P(scanArtikel("MAT-XXXX", INV) || null));
    const zweimal = [...BEW, { ...BEW[0], id: "b1bis", ts: "2026-08-10T06:00:30Z" }];
    say("qr.zweimalGescannt", P(artikelStand(INV[0], zweimal)));

    // ---------- 8. LE PLAN ET LA SORTIE PRÉVUE ----------
    const verlauf = materialVerlauf([week]);
    say("verlauf", verlauf.map((v) => `${v.name} x${v.menge} · ${v.baustelle} · ${v.dateIso || "?"}`));
    say("bestandAusVerlauf", materialBestand(verlauf).map((v) => `${v.name} x${v.menge}`));
    for (const a of INV.slice(0, 2)) {
      const g = geplanteAusgabe(a, [week], BEW, new Date("2026-08-10T05:00:00"));
      say("geplant." + a.name, g ? `noch ${g.menge} auszugeben auf ${g.baustelle} (${g.dateIso})` : "nichts geplant");
    }
    const weekStorno = JSON.parse(JSON.stringify(week));
    weekStorno.blocks[0].days[0].status = "Storniert";
    weekStorno.blocks[0].days[1].status = "Storniert";
    weekStorno.blocks[0].days[2].status = "Storniert";
    say("geplant.beiStorno", (() => { const g = geplanteAusgabe(INV[0], [weekStorno], [], new Date("2026-08-10T05:00:00"));
      return g ? `${g.menge} am ${g.dateIso}` : "nichts"; })());
    const weekAusfall = JSON.parse(JSON.stringify(week));
    for (let d = 0; d < 3; d++) weekAusfall.blocks[0].days[d].status = "Ausfallschicht unbezahlt";
    say("geplant.beiAusfall", (() => { const g = geplanteAusgabe(INV[0], [weekAusfall], [], new Date("2026-08-10T05:00:00"));
      return g ? `${g.menge}` : "nichts"; })());

    // ---------- 9. STORNO ET MATÉRIEL DÉJÀ SORTI ----------
    say("keinAusgang", `Storniert ${keinMaterialAusgang("Storniert")} · Ausfall ${keinMaterialAusgang("Ausfallschicht unbezahlt")} · normal ${keinMaterialAusgang("")}`);
    say("stornoMaterial", stornoMaterial(materialVerlauf([weekStorno2])).map((v) => `${v.name} x${v.menge} (${v.dayStatus})`));

    // ---------- 10. LES PROPOSITIONS ET LE MA ----------
    say("vorschlaege", materialVorschlaege(INV, BEW, [week], { now: HEUTE })
      .map((v) => `${v.typ} (${v.prioritaet}): ${v.titel} — ${v.detail}`));
    say("vorschlaege.mitPruefung", materialVorschlaege(INV, BEW, [week],
      { now: HEUTE, rueckgaben: rueck }).map((v) => `${v.typ} (${v.prioritaet}): ${v.titel} — ${v.detail}`));
    say("vorschlaege.schonEntschieden", materialVorschlaege(INV, BEW, [week],
      { now: HEUTE, entscheidungen: Object.fromEntries(materialVorschlaege(INV, BEW, [week], { now: HEUTE }).map((v) => [v.key, "erledigt"])) }).length);
    say("vorschlaege.nachbestellen", materialVorschlaege(
      INV.map((a) => (a.id === "i3" ? { ...a, bestand: 1 } : a)), BEW, [week], { now: HEUTE })
      .filter((v) => v.typ === "nachbestellen").map((v) => `${v.titel} — ${v.detail}`));
    say("meinMaterial.Anna", P(meinMaterial(INV, BEW, "Anna")).slice(0, 300));
    say("meinMaterial.Carlos", P(meinMaterial(INV, BEW, "Carlos")).slice(0, 300));
    say("meinMaterial.Unbekannt", P(meinMaterial(INV, BEW, "Zoe")));
    say("wochenBericht", P(materialWochenBericht(INV, BEW)).slice(0, 320));
    say("kachel", P(materialKachel([weekVor], { inventar: INV, bewegungen: BEW, now: HEUTE })));
    say("kachel.ohneInventar", P(materialKachel([weekVor], { matmin: { "ATWS-Signalgeber": 10 }, now: HEUTE })));

    // ---------- 11. L'APP AUTOUR ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    wk.blocks[0].mat = [{ name: "ATWS-Signalgeber", menge: 4, artikelId: "i1" }];
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2,
      material: { inventar: INV, bewegungen: BEW, rueckgaben: rueck } });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ---------- 12. LES DROITS ----------
    say("recht.material", rechte("material"));
    say("recht.plan", rechte("plan"));

    console.log("###G07###\n" + L.join("\n") + "\n###END###");
    expect(INV.length).toBe(3);
  });
});
