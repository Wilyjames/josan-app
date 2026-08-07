// ============================================================
//  G17 — DROITS & SÉCURITÉ.
//  Chaque profil essaie ce qui n'est pas à lui : le Mitarbeiter
//  ouvre le Lohn, le Kraftstoff modifie le Fuhrpark, le
//  Projektmanager décide son propre Nachtrag, la démo écrit en prod.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG } from "./_radiographie.js";
import {
  DROLE_ORDER, DROLE_LABEL, DISPO_ALLOW, STATS_BASE, droleListe,
  DISPO_PLAN_SCHREIBT, MATERIAL_SCHREIBT, FUHRPARK_SCHREIBT,
  SCHREIB_BEREICHE, DARF_RECHTE_AENDERN, schreibRollen, darfSchreiben,
  schreibRechteFehler, ROLE_TOPICS, TOPICS, msgTopic,
} from "../lib/roles.js";
import { kategorienFuer, ALLES_ROLLEN } from "../modules/datencenter/logic.js";
import { passtZuWho, zielErreichbar, wirdGeliefert, sicheresZiel } from "../modules/notifications/logic.js";
import { nachtragUebergangFehler } from "../modules/projekte/nachtrag.js";
import { belegverlustPruefung } from "../modules/kraftstoff/plausibilitaet.js";
import { MEM, setDemo, DEMO, sGet, sSet, istGlobalDemo } from "../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../modules/kraftstoff/repository.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { setBestaetigungsTor } from "../lib/woche.js";

const P = (x) => JSON.stringify(x);
const PROFILE = ["master", ...DROLE_ORDER];

describe("G17", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
    setBestaetigungsTor(null);

    // ---------- 1. QUI VOIT QUOI ----------
    say("profile", PROFILE.map((d) => `${d}=${DROLE_LABEL[d]}`));
    say("statsBase", STATS_BASE);
    for (const d of PROFILE) {
      const a = DISPO_ALLOW[d] || [];
      say("sieht." + d, `${a.length} Ansichten` + (d === "master" ? "" : ` :: ${a.slice(0, 14).join(",")}`));
    }
    const verboten = [["lohn", "material"], ["fuel", "lnb"], ["ln", "kraftstoff"],
      ["stamm", "material"], ["finanzen", "material"], ["antr", "kraftstoff"]];
    for (const [view, d] of verboten)
      say(`verboten.${d}_${view}`, (DISPO_ALLOW[d] || []).includes(view) ? "SIEHT ES" : "gesperrt");
    say("jederHatBasis", PROFILE.map((d) => `${d}:${STATS_BASE.every((v) => (DISPO_ALLOW[d] || []).includes(v))}`).join(" "));

    // ---------- 2. QUI ÉCRIT QUOI ----------
    say("bereiche", Object.entries(SCHREIB_BEREICHE).map(([k, v]) => `${k} (${v.label}): ${v.standard.join(",")}`));
    const tests = [
      ["plan", "material"], ["plan", "lohn"], ["plan", "kraftstoff"], ["plan", "einsatzleiter"],
      ["kraftstoff", "lnb"], ["kraftstoff", "kraftstoff"], ["kraftstoff", "chefin"],
      ["fuhrpark", "kraftstoff"], ["fuhrpark", "fuhrpark"],
      ["unterkunft", "einsatzleiter"], ["unterkunft", "material"],
      ["kosten", "statistiker"], ["kosten", "einsatzleiter"],
      ["abschluss", "lohn"], ["abschluss", "einsatzleiter"],
      ["nachtrag", "projektmanager"], ["nachtrag_entscheiden", "projektmanager"],
      ["nachtrag_entscheiden", "chefin"],
      ["durchfuehrung", "einsatzleiter"], ["durchfuehrung", "lohn"],
      ["bestaetigung", "einsatzleiter"], ["bestaetigung", "verwaltung"],
      ["material", "material"], ["material", "statistiker"],
    ];
    for (const [b, d] of tests) say(`darf.${d}_${b}`, darfSchreiben(b, d) ? "JA" : "nein");
    say("master.darfAlles", Object.keys(SCHREIB_BEREICHE).every((b) => darfSchreiben(b, "master")));

    // ---------- 3. LES SURCHARGES DE DROITS ----------
    say("rechteAendern", DARF_RECHTE_AENDERN);
    say("override.gueltig", schreibRollen("kraftstoff", { kraftstoff: ["kraftstoff", "lohn"] }));
    say("override.ohneMaster", `${P(schreibRollen("plan", { plan: ["einsatzleiter"] }))} — master wird immer ergaenzt`);
    say("override.leer", P(schreibRollen("plan", { plan: [] })) + " — Standard bleibt");
    say("override.unsinn", P(schreibRollen("plan", { plan: ["gibtsnicht", "auchnicht"] })) + " — Standard bleibt");
    say("override.unbekannterBereich", P(schreibRollen("gibtsnicht", {})));
    say("fehler.ohneRolle", schreibRechteFehler("plan", []));
    say("fehler.unbekannteRolle", schreibRechteFehler("plan", ["gibtsnicht"]));
    say("fehler.ok", schreibRechteFehler("plan", ["master", "einsatzleiter"]));

    // ---------- 4. LES DOCUMENTS CONFIDENTIELS ----------
    say("allesRollen", ALLES_ROLLEN);
    for (const d of PROFILE) {
      const k = kategorienFuer(d);
      say("dok." + d, `${k.length} Kategorien · au ${k.includes("au")} · ma_dokument ${k.includes("ma_dokument")} · lohn ${k.includes("lohn")}`);
    }
    say("medizin.nurDiese", PROFILE.filter((d) => kategorienFuer(d).includes("au")).join(","));
    say("lohnzettel.nurDiese", PROFILE.filter((d) => kategorienFuer(d).includes("lohn")).join(","));

    // ---------- 5. LA CLOCHE NE MÈNE PAS OÙ ON NE PEUT PAS ----------
    const notif = (an, view) => ({ id: "n", an, prioritaet: "wichtig", ziel: { view } });
    for (const d of ["material", "kraftstoff", "lnb", "statistiker", "einsatzleiter"]) {
      const who = { art: "dispo", drole: d };
      const n = notif("dispo", "lohn");
      say("cloche." + d, `Tronc mit ziel lohn: geliefert ${wirdGeliefert(n, who)} · erreichbar ${zielErreichbar(n, who)}`);
    }
    const gezielt = notif("dispo:kraftstoff", "lohn");
    const kf = { art: "dispo", drole: "kraftstoff" };
    say("cloche.gezieltTrotzdem", `geliefert ${wirdGeliefert(gezielt, kf)} · Klick landet auf ${P(sicheresZiel(gezielt, kf))}`);
    say("cloche.maFremd", passtZuWho({ an: "ma:m1" }, { art: "ma", id: "m2" }));
    say("cloche.maEigen", passtZuWho({ an: "ma:m1" }, { art: "ma", id: "m1" }));
    say("cloche.maBroadcast", passtZuWho({ an: "ma:*" }, { art: "ma", id: "m9" }));
    say("cloche.maSiehtDispo", passtZuWho({ an: "dispo" }, { art: "ma", id: "m1" }));
    say("cloche.dispoSiehtMa", passtZuWho({ an: "ma:*" }, { art: "dispo", drole: "master" }));

    // ---------- 6. LE DÉPÔT REFUSE MÊME QUAND LE BOUTON EST CACHÉ ----------
    const essai = async (nom, fn) => {
      try { const v = await fn(); say(nom, typeof v === "string" ? v : (v === undefined ? "DURCHGELASSEN" : P(v)).slice(0, 120)); }
      catch (e) { say(nom, "REFUS: " + e.message); }
    };
    await kraftstoffRepository.einreichen({ maId: "m1", name: "Anna", schichtId: "KW33_0_1_0",
      startAdresse: "A", zielAdresse: "B", kmBerechnet: 100, fahrzeugTyp: "auto", betragVorschlag: 30 });
    const st0 = await sGet(FUELREQ_KEY, {});
    const a0 = (st0.anfragen || [])[0];
    await kraftstoffRepository.annehmen({ anfrageId: a0.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: "KF" });
    const st1 = await sGet(FUELREQ_KEY, {});
    const tx = (st1.transaktionen || [])[0];
    for (const rolle of ["mitarbeiter", "lohn", "material", "einsatzleiter", "lnb", "kraftstoff"])
      await essai("belegverlust." + rolle, () => kraftstoffRepository.belegverlustErfassen(
        { transaktionId: tx.id, grund: "verloren" }, "X", rolle));
    say("belegverlust.regel", P(belegverlustPruefung({ maId: "m1", monat: "2026-08",
      verlauf: [], istTankManager: false })));
    await essai("vorschussFehlend.ohneRecht", () => kraftstoffRepository.vorschussFehlend(
      { transaktionId: tx.id, grund: "weg" }, "Verwaltung", "verwaltung"));
    await essai("vorschussFehlend.mitRecht", () => kraftstoffRepository.vorschussFehlend(
      { transaktionId: tx.id, grund: "weg" }, "Kraftstoff", "kraftstoff"));

    // ---------- 7. LE NACHTRAG NE SE DÉCIDE PAS SOI-MÊME ----------
    for (const gf of [false, true])
      for (const nach of ["genehmigt", "abgelehnt"])
        say(`nachtrag.${nach}${gf ? "_GF" : "_andere"}`,
          nachtragUebergangFehler("eingereicht", nach, { istGf: gf }) || "erlaubt");
    say("nachtrag.werReicht", schreibRollen("nachtrag"));
    say("nachtrag.werEntscheidet", schreibRollen("nachtrag_entscheiden"));
    say("nachtrag.pmDarfEinreichenNichtEntscheiden",
      `einreichen ${darfSchreiben("nachtrag", "projektmanager")} · entscheiden ${darfSchreiben("nachtrag_entscheiden", "projektmanager")}`);

    // ---------- 8. LE MOIS NE SE FERME PAS PAR N'IMPORTE QUI ----------
    say("abschluss.wer", schreibRollen("abschluss"));
    say("abschluss.einsatzleiterNicht", darfSchreiben("abschluss", "einsatzleiter"));
    for (const d of ["einsatzleiter", "material", "kraftstoff", "lohn", "chefin", "master"])
      await essai("abschluss.rolle_" + d, async () => (await abschlussRepository.schliessen(
        { monat: "2026-0" + (d.length % 9 + 1), schnappschuss: { monat: "2026-08" }, akteur: d, rolle: d })).status);
    await essai("abschluss.ohneRolle", async () => (await abschlussRepository.schliessen(
      { monat: "2026-12", schnappschuss: { monat: "2026-12" }, akteur: "alt" })).status);
    await essai("abschluss.oeffnenOhneRecht", () => abschlussRepository.oeffnen(
      { monat: "2026-12", grund: "x", akteur: "EL", rolle: "einsatzleiter" }));

    // ---------- 9. LES SUJETS DE MESSAGE ----------
    say("topics", P(TOPICS));
    for (const d of PROFILE) say("topic." + d, P(ROLE_TOPICS[d] || []));
    say("msgTopic", `lohn -> ${msgTopic("lohn")} · unbekannt -> ${msgTopic("gibtsnicht")}`);

    // ---------- 10. LA DÉMO N'ÉCRIT PAS EN PROD ----------
    say("demoAn", DEMO === undefined ? "?" : "setDemo(true) aktiv");
    say("globalDemo", istGlobalDemo());
    await sSet("state:prod_test", { geheim: true });
    say("demo.inMemory", P(MEM["state:prod_test"] || null));
    say("demo.window", typeof window === "undefined" ? "kein window im Test — window.storage unerreichbar" : "window da");
    say("demo.beweis", "sSet/sGet kehren VOR window.storage zurueck, wenn DEMO — der Code sagt: if(DEMO){meldeSchreiben(key);return;}");
    const alleKeys = Object.keys(MEM);
    say("demo.geschriebeneKeys", alleKeys.length + " Schluessel, alle nur im Speicher: " + alleKeys.slice(0, 6).join(","));

    // ---------- 11. L'APP AUTOUR, PROFIL PAR PROFIL ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2 });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ---------- 12. LA MATRICE COMPLÈTE ----------
    for (const b of Object.keys(SCHREIB_BEREICHE))
      say("matrix." + b, rechte(b));

    console.log("###G17###\n" + L.join("\n") + "\n###END###");
    expect(PROFILE.length).toBe(12);
  });
});
