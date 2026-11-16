// ============================================================
//  QCM LOS-N2 · Q-144 (ID ABW.6) — « Cloches des demandes selon l'écran
//  Droits ». Antwort des Inhabers: « a) Oui, lot suivant pour tous les types ».
//
//  DER BEFUND AUF DER BASIS. Die Glocken des Antrags-Kreislaufs trugen ihre
//  Empfänger FEST IM CODE (`antraege/repository.js`): `dispo:verwaltung` für
//  jeden neuen Antrag, dazu `dispo:lohn` und `dispo:chefin` beim Vorschuss,
//  und `dispo:einsatzleiter` für „beide einverstanden“ und „jetzt eintragen“.
//  Der Rechte-Schirm (`role_permissions`) sagt aber längst etwas anderes:
//  `sonder.antrag_tausch` liegt im Standard auch beim Teamleiter, bei der GF
//  und beim Master, `antraege.vorschuss_entscheiden` auch beim Master. Wer
//  entscheiden darf, erfuhr nichts; wer nichts mehr darf, läutete weiter.
//  Ein Recht am Schirm zu geben oder zu nehmen änderte an den Glocken nichts.
//
//  DIE REGEL. Die Glocke einer Demande geht an die Profile, die sie nach dem
//  Rechte-Schirm ENTSCHEIDEN (`kannBearbeiten`, dieselbe Frage, die der Knopf
//  am Schirm stellt und die der Server prüft) — für jeden Typ, auch für einen,
//  den es heute noch nicht gibt. Dazu die Verwaltung, die seit n°96 jede
//  Demande SIEHT: ihr Recht hat niemand entzogen, also bleibt ihre Glocke.
//
//  EIN SCHLÜSSEL JE LESER. Zwei Empfänger unter EINEM Schlüssel überschreiben
//  einander im Magazin (dieselbe Lehre wie `uk-bedarf:<leser>:<baustelle>`).
//  Die drei Schlüssel, die es schon gibt, bleiben bei ihren alten Lesern —
//  eine Glocke, die hängt, soll kein Zwilling werden.
//
//  KEINE ECHTEN NAMEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const GESENDET = [], ZURUECK = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setRechteZeilen, setRechteKatalog } = await import("../../lib/rechteSpeicher.js");
const L = await import("../../modules/antraege/logic.js");
const { sonstigeAntraegeRepository: repo } = await import("../../modules/antraege/repository.js");

const SCHICHT = { weekTag: "23.11-29.11.26", block: 0, tag: 1, pi: 0 };
/** Ein Tausch braucht einen benannten Kollegen (`antragFehler`), ein
 *  Vorschuss einen Betrag. Beide Male erfundene Personen. */
const tausch = (zus = {}) => repo.antragStellen({ mitarbeiterId: "ma1", name: "Anna Muster",
  typ: "tausch", zielMitarbeiterId: "ma2", grund: "Arzt", schichtRef: SCHICHT, ...zus });
const vorschuss = (zus = {}) => repo.antragStellen({ mitarbeiterId: "ma1", name: "Anna Muster",
  typ: "vorschuss", betrag: 200, grund: "Umzug", ...zus });
/** Der Weg bis zur Entscheidung: der Kollege sagt zu, dann wird genehmigt. */
const tauschGenehmigt = async () => {
  const a = await tausch();
  await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "ma2", antwort: "ja" });
  GESENDET.length = 0; ZURUECK.length = 0;
  await repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "Chef Test" });
  return a;
};
const anVon = (praefix) => GESENDET.filter((n) => String(n.id || "").startsWith(praefix)).map((n) => n.an).sort();

beforeEach(() => { setDemo(true); GESENDET.length = 0; ZURUECK.length = 0; for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => { setRechteZeilen([]); setRechteKatalog(null); });

// ============================================================
//  ① DIE REGEL, REIN
// ============================================================
describe("① antragEntscheider — die Profile aus dem Rechte-Schirm", () => {
  it("ohne Tabelle: der Standard des Rechts, Typ für Typ", () => {
    expect(L.antragEntscheider("tausch")).toEqual(["chefin", "einsatzleiter", "master", "teamleiter"]);
    expect(L.antragEntscheider("vorschuss")).toEqual(["chefin", "lohn", "master"]);
  });

  it("die Tabelle entscheidet: `sonder.antrag_tausch` nur beim Teamleiter", () => {
    setRechteZeilen([{ rolle: "teamleiter", permission: "sonder.antrag_tausch" }]);
    expect(L.antragEntscheider("tausch")).toEqual(["teamleiter"]);
  });

  it("ein Recht, das die Tabelle allen nimmt, nimmt auch die Glocke", () => {
    setRechteKatalog(["antraege.vorschuss_entscheiden", "sonder.antrag_sonstige"]);
    setRechteZeilen([{ rolle: "lohn", permission: "ansicht.lohn" }]);
    expect(L.antragEntscheider("vorschuss")).toEqual([]);
  });

  it("ein Typ, den der Code nicht kennt, fragt `sonder.antrag_sonstige`", () => {
    setRechteZeilen([{ rolle: "qualitaetsmanagement", permission: "sonder.antrag_sonstige" }]);
    // `kannBearbeiten` endet für einen unbekannten Typ auf `zustaendigFuer`
    // (Einsatzleitung) — dieselbe Antwort, die der Knopf am Schirm gibt. Die
    // Glocke fragt dieselbe Frage, sie erfindet keine zweite.
    expect(L.antragEntscheider("bildungsurlaub")).toEqual(["einsatzleiter", "qm"]);
  });

  it("die Verwaltung sieht jede Demande (n°96) und bleibt Empfängerin", () => {
    expect(L.antragGlockenEmpfaenger("tausch")).toContain("verwaltung");
    expect(L.antragGlockenEmpfaenger("vorschuss")).toContain("verwaltung");
    expect(L.antragGlockenEmpfaenger("tausch"))
      .toEqual([...new Set([...L.antragEntscheider("tausch"), "verwaltung"])].sort());
  });
});

describe("① b — ein Schlüssel je Leser, die alten bleiben, wo sie waren", () => {
  it("die drei bestehenden Schlüssel behalten ihre Leser", () => {
    expect(L.antragGlockenId("a7", "verwaltung")).toBe("antrag:a7");
    expect(L.antragGlockenId("a7", "lohn")).toBe("antrag:a7:lohn");
    expect(L.antragGlockenId("a7", "chefin")).toBe("antrag:a7:gf");
  });
  it("jeder weitere Leser bekommt einen eigenen, erkennbaren Schlüssel", () => {
    expect(L.antragGlockenId("a7", "teamleiter")).toBe("antrag:a7:p:teamleiter");
    expect(L.antragGlockenId("a7", "master")).toBe("antrag:a7:p:master");
  });
  it("kein Schlüssel doppelt — sonst löscht ein Leser die Glocke des anderen", () => {
    const ids = L.antragGlockenIds("a7");
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("antrag:a7");
    expect(ids).toContain("antrag:a7:gf");
  });
  it("der Kreis-Schlüssel: der alte Leser behält den kurzen", () => {
    expect(L.kreisGlockenId("tausch-entscheiden:a7", "einsatzleiter", "einsatzleiter")).toBe("tausch-entscheiden:a7");
    expect(L.kreisGlockenId("tausch-entscheiden:a7", "teamleiter", "einsatzleiter")).toBe("tausch-entscheiden:a7:p:teamleiter");
  });
});

// ============================================================
//  ② DER NEUE ANTRAG
// ============================================================
describe("② ein neuer Antrag läutet bei allen, die ihn entscheiden dürfen", () => {
  it("Tausch: Einsatzleitung, Teamleiter, GF, Master — und die Verwaltung", async () => {
    const a = await tausch();
    expect(anVon("antrag:" + a.id)).toEqual(["dispo:chefin", "dispo:einsatzleiter", "dispo:master",
      "dispo:teamleiter", "dispo:verwaltung"]);
  });

  it("Vorschuss: GF, Lohn, Master — und die Verwaltung; die alten Schlüssel bleiben", async () => {
    const v = await vorschuss();
    expect(anVon("antrag:" + v.id)).toEqual(["dispo:chefin", "dispo:lohn", "dispo:master", "dispo:verwaltung"]);
    const je = Object.fromEntries(GESENDET.filter((n) => String(n.id).startsWith("antrag:" + v.id))
      .map((n) => [n.an, n.id]));
    expect(je["dispo:verwaltung"]).toBe("antrag:" + v.id);
    expect(je["dispo:lohn"]).toBe("antrag:" + v.id + ":lohn");
    expect(je["dispo:chefin"]).toBe("antrag:" + v.id + ":gf");
    expect(je["dispo:master"]).toBe("antrag:" + v.id + ":p:master");
  });

  it("nimmt der Schirm dem Lohn das Recht, schweigt seine Glocke — ohne Codeänderung", async () => {
    setRechteZeilen([{ rolle: "geschaeftsfuehrung", permission: "antraege.vorschuss_entscheiden" }]);
    const v = await vorschuss();
    expect(anVon("antrag:" + v.id)).toEqual(["dispo:chefin", "dispo:verwaltung"]);
  });

  it("gibt der Schirm das Recht einem neuen Profil, läutet es sofort", async () => {
    setRechteZeilen([{ rolle: "qualitaetsmanagement", permission: "sonder.antrag_tausch" }]);
    const a = await tausch();
    expect(anVon("antrag:" + a.id)).toEqual(["dispo:qm", "dispo:verwaltung"]);
  });

  it("jede Zeile trägt denselben Text und dasselbe Ziel wie zuvor", async () => {
    const v = await vorschuss();
    for (const n of GESENDET.filter((x) => String(x.id).startsWith("antrag:" + v.id)))
      expect(n).toMatchObject({ typ: "antrag_neu", prioritaet: "wichtig",
        titel: "Neuer Vorschuss-Antrag", ziel: { view: "antr" } });
  });
});

// ============================================================
//  ③ DER KREISLAUF: Zusage, Umsetzung, Entfallen
// ============================================================
describe("③ die weiteren Glocken des Kreislaufs folgen denselben Rechten", () => {
  it("„beide sind einverstanden“ geht an alle Tausch-Entscheider", async () => {
    const a = await tausch();
    GESENDET.length = 0;
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "ma2", antwort: "ja" });
    expect(anVon("tausch-entscheiden:" + a.id))
      .toEqual(["dispo:chefin", "dispo:einsatzleiter", "dispo:master", "dispo:teamleiter"]);
  });

  it("„jetzt im Plan eintragen“ ebenso", async () => {
    const a = await tauschGenehmigt();
    expect(anVon("tausch-umsetzen:" + a.id))
      .toEqual(["dispo:chefin", "dispo:einsatzleiter", "dispo:master", "dispo:teamleiter"]);
  });

  it("die entfallene Demande meldet sich bei denselben Lesern", async () => {
    const a = await tausch();
    GESENDET.length = 0;
    await repo.mitarbeiterEntfernt("ma1", "Vera Klein");
    expect(anVon("antrag-entfallen:" + a.id + ":dispo"))
      .toEqual(["dispo:chefin", "dispo:einsatzleiter", "dispo:master",
        "dispo:teamleiter", "dispo:verwaltung"]);
  });
});

// ============================================================
//  ④ DER RÜCKZUG: keine Glocke überlebt ihren Antrag
// ============================================================
describe("④ was der Kreislauf gesät hat, zieht er auch zurück", () => {
  it("entfallen: jeder Profil-Schlüssel des Antrags wird zurückgezogen", async () => {
    const v = await vorschuss();
    await repo.mitarbeiterEntfernt("ma1", "Vera Klein");
    for (const id of L.antragGlockenIds(v.id)) expect(ZURUECK, id).toContain(id);
    // Und zwar ÜBER ALLE PROFILE, nicht nur über die drei alten Schlüssel:
    // ein Recht, das gestern galt, hat gestern eine Glocke gehängt. Diese
    // Schlüssel stehen hier wörtlich, damit die Regel nicht ihre eigene
    // Prüfung schreibt.
    for (const id of ["antrag:" + v.id, "antrag:" + v.id + ":lohn", "antrag:" + v.id + ":gf",
      "antrag:" + v.id + ":p:master", "antrag:" + v.id + ":p:teamleiter",
      "antrag:" + v.id + ":p:einsatzleiter", "antrag:" + v.id + ":p:qm"])
      expect(ZURUECK, id).toContain(id);
  });

  it("gelöscht: dazu die Schlüssel von „einverstanden“ und „eintragen“", async () => {
    const a = await tausch();
    ZURUECK.length = 0;
    await repo.antragLoeschen(a.id, "aus Versehen gestellt");
    for (const id of [...L.antragGlockenIds(a.id),
      ...L.kreisGlockenIds("tausch-entscheiden:" + a.id, "einsatzleiter"),
      ...L.kreisGlockenIds("tausch-umsetzen:" + a.id, "einsatzleiter")])
      expect(ZURUECK, id).toContain(id);
  });

  it("die Rücknahme der Genehmigung löscht „eintragen“ bei JEDEM Leser", async () => {
    const a = await tauschGenehmigt();
    ZURUECK.length = 0;
    await repo.genehmigungZuruecknehmen({ id: a.id, akteur: "Chef Test", rolle: "chefin",
      grund: "doch nicht" });
    for (const id of L.kreisGlockenIds("tausch-umsetzen:" + a.id, "einsatzleiter"))
      expect(ZURUECK, id).toContain(id);
  });
});

// ============================================================
//  ⑤ KEINE EMPFÄNGERLISTE MEHR IM CODE
// ============================================================
describe("⑤ die Abzugs-Glocke folgt dem Recht, das die Abzugs-Tür prüft", () => {
  it("„vom Lohn abziehen“ geht an die Schreiber von `lohn_abzuege`", async () => {
    const a = await vorschuss();
    GESENDET.length = 0;
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "Chef Test" });
    expect(anVon("antrag-lohn:" + a.id)).toEqual(["dispo:chefin", "dispo:lohn", "dispo:master"]);
    const je = Object.fromEntries(GESENDET.filter((n) => String(n.id).startsWith("antrag-lohn:" + a.id))
      .map((n) => [n.an, n.id]));
    expect(je["dispo:lohn"]).toBe("antrag-lohn:" + a.id);
    expect(je["dispo:master"]).toBe("antrag-lohn:" + a.id + ":p:master");
  });

  it("nimmt der Schirm `lohn_abzuege`, schweigt die Glocke dort", async () => {
    setRechteZeilen([{ rolle: "lohn", permission: "schreiben.lohn_abzuege" }]);
    const a = await vorschuss();
    GESENDET.length = 0;
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "Chef Test" });
    expect(anVon("antrag-lohn:" + a.id)).toEqual(["dispo:lohn"]);
  });
});

describe("⑥ Hausregel", () => {
  it("das Repository nennt kein Profil mehr als Glocken-Empfänger", async () => {
    const { readFileSync } = await import("node:fs");
    const q = readFileSync(new URL("../../modules/antraege/repository.js", import.meta.url), "utf8")
      .split("\n").filter((l) => !l.trim().startsWith("//") && !l.trim().startsWith("*")).join("\n");
    expect(q).not.toMatch(/an: *"dispo:(verwaltung|lohn|chefin|einsatzleiter)"/);
  });
});
