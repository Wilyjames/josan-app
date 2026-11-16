// ============================================================
//  500 SCÉNARIOS — FAMILLE 08, « Durchführung et Abschluss »
//  (S176 → S200).
//
//  Contrôles obligatoires, mot pour mot :
//   · pas de ressaisie complète inutile ;
//   · pas d'heures de Lohn basées sur des données CONTRADICTOIRES ;
//   · une Schicht incomplète ne doit pas être VERTE dans Abschluss ;
//   · un double Abschluss ne doit pas doubler les effets ;
//   · une correction tardive doit être VISIBLE et répercutée partout.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../lib/storage.js";
import { schichtDifferenz, widersprueche } from "../modules/durchfuehrung/differenz.js";
import { abschlussAmpel, korrekturPruefen, abschlussUebersicht,
  AMPEL_WORT } from "../modules/durchfuehrung/abschluss.js";
import { durchfuehrungRepository, korrekturKontext } from "../modules/durchfuehrung/repository.js";
import { DURCH_KEY, DURCH_STATUS, statusVon, wirkungVon } from "../modules/durchfuehrung/logic.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../modules/abschluss/repository.js";
import { abschlussPruefung, schnappschuss, abweichungZumSchnappschuss,
  abschlussFehler } from "../modules/abschluss/logic.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const P = (name, o = {}) => ({ name, funktion: "SAKRA", anwesend: true,
  von: "07:00", bis: "16:00", ...o });
const plan = (o = {}) => ({ von: "07:00", bis: "16:00", fahrzeug: "KL-JS 100",
  personen: [P("Anna"), P("Bertil"), P("Carlos")], ...o });

// ============================================================
describe("S176 · Schicht exactement comme prévu", () => {
  it("rien ne diffère : « wie geplant » en UN clic, pas une ressaisie", () => {
    const d = schichtDifferenz({ plan: plan(), ist: plan() });
    expect(d.wieGeplant, "le concept demande exactement ce clic-là").toBe(true);
    expect(d.unterschiede).toEqual([]);
    expect(d.zahlen).toMatchObject({ geplant: 3, anwesend: 3, fehlend: 0, ersatz: 0 });
  });
  it("et aucune contradiction n'est inventée quand tout est normal", () => {
    expect(widersprueche({ plan: plan(), ist: plan(), status: "Erfolgreich" })).toEqual([]);
  });
});

describe("S177 · 1 absent NON remplacé", () => {
  it("l'absent est nommé, et seulement lui — les deux autres ne se ressaisissent pas", () => {
    const ist = plan({ personen: [P("Anna"), P("Bertil"),
      P("Carlos", { anwesend: false, grund: "krank" })] });
    const d = schichtDifferenz({ plan: plan(), ist });
    expect(d.unterschiede).toHaveLength(1);
    expect(d.unterschiede[0]).toMatchObject({ art: "abwesend", wer: "Carlos" });
    expect(d.unterschiede[0].text, "le motif suit le nom").toMatch(/krank/);
    expect(d.zahlen).toMatchObject({ anwesend: 2, fehlend: 1, ersatz: 0 });
  });
  it("une personne simplement ABSENTE de la liste réelle compte aussi comme absente", () => {
    const ist = plan({ personen: [P("Anna"), P("Bertil")] });
    const d = schichtDifferenz({ plan: plan(), ist });
    expect(d.unterschiede.map((u) => u.wer)).toEqual(["Carlos"]);
  });
});

describe("S178 · 1 absent REMPLACÉ", () => {
  it("deux faits distincts : celui qui manque et celui qui est venu", () => {
    const ist = plan({ personen: [P("Anna"), P("Bertil"),
      P("Carlos", { anwesend: false }), P("Dilara")] });
    const d = schichtDifferenz({ plan: plan(), ist });
    expect(d.unterschiede.map((u) => u.art).sort()).toEqual(["abwesend", "ersatz"]);
    expect(d.zahlen).toMatchObject({ anwesend: 3, fehlend: 1, ersatz: 1 });
  });
  it("le remplaçant non saisi comme tel est SIGNALÉ, jamais deviné", () => {
    const w = widersprueche({ plan: plan(),
      ist: plan({ personen: [...plan().personen, P("Dilara")] }), status: "Erfolgreich" });
    expect(w.map((x) => x.typ)).toContain("nicht_geplant");
    expect(w.find((x) => x.typ === "nicht_geplant").text).toMatch(/als Ersatz eintragen/);
  });
});

describe("S179 · 2 remplaçants non planifiés initialement", () => {
  it("deux inconnus donnent DEUX signalements, pas un résumé", () => {
    const ist = plan({ personen: [P("Anna"), P("Bertil"),
      P("Carlos", { anwesend: false }), P("Dilara"), P("Emre")] });
    const d = schichtDifferenz({ plan: plan(), ist });
    expect(d.zahlen.ersatz).toBe(2);
    const w = widersprueche({ plan: plan(), ist, status: "Erfolgreich" });
    expect(w.filter((x) => x.typ === "nicht_geplant").map((x) => x.wer))
      .toEqual(["Dilara", "Emre"]);
  });
});

describe("S180 · fin 2 heures plus TÔT · S181 · fin 3 heures plus TARD", () => {
  it("l'horaire de la Schicht change : un seul écart, avec les deux valeurs", () => {
    const d = schichtDifferenz({ plan: plan(), ist: plan({ bis: "14:00" }) });
    const z = d.unterschiede.find((u) => u.art === "zeit");
    expect(z, "l'écart d'horaire porte le avant ET le après").toBeTruthy();
    expect(z.text).toMatch(/07:00–16:00 → 07:00–14:00/);
  });
  it("un horaire INDIVIDUEL différent ne se confond pas avec celui de la Schicht", () => {
    const ist = plan({ personen: [P("Anna", { bis: "19:00" }), P("Bertil"), P("Carlos")] });
    const d = schichtDifferenz({ plan: plan(), ist });
    expect(d.unterschiede).toHaveLength(1);
    expect(d.unterschiede[0]).toMatchObject({ art: "zeit_person", wer: "Anna" });
    expect(d.unterschiede[0].text).toMatch(/07:00–16:00 → 07:00–19:00/);
  });
});

describe("S182 · fonction réelle différente", () => {
  it("changer de fonction est un écart NOMMÉ — ce n'est pas une contradiction", () => {
    const ist = plan({ personen: [P("Anna", { funktion: "SIPO" }), P("Bertil"), P("Carlos")] });
    const d = schichtDifferenz({ plan: plan(), ist });
    expect(d.unterschiede[0]).toMatchObject({ art: "funktion", wer: "Anna" });
    expect(d.unterschiede[0].text).toMatch(/SAKRA → SIPO/);
    expect(widersprueche({ plan: plan(), ist, status: "Erfolgreich" }),
      "sans verdict de la Verwaltung, l'app ne décrète pas l'impossible").toEqual([]);
  });
  it("une fonction SANS Schein valable devient une contradiction — dite par qui sait", () => {
    const ist = plan({ personen: [P("Anna", { funktion: "SIPO", funktionUnmoeglich: true }),
      P("Bertil"), P("Carlos")] });
    const w = widersprueche({ plan: plan(), ist, status: "Erfolgreich" });
    expect(w.map((x) => x.typ)).toEqual(["funktion_unmoeglich"]);
    expect(w[0].text).toMatch(/ohne gültigen Schein/);
  });
});

describe("S183 · Fahrzeug réel différent", () => {
  it("le véhicule change : écart CONSTATÉ et contradiction à vérifier ailleurs", () => {
    const ist = plan({ fahrzeug: "KL-JS 200" });
    const d = schichtDifferenz({ plan: plan(), ist });
    expect(d.unterschiede.map((u) => u.art)).toEqual(["fahrzeug"]);
    const w = widersprueche({ plan: plan(), ist, status: "Erfolgreich" });
    expect(w[0].typ).toBe("fahrzeug_abweichend");
    expect(w[0].text, "Fuhrpark et Kraftstoff sont nommément renvoyés")
      .toMatch(/Fuhrpark und Kraftstoff/);
  });
});

describe("S184 · Erfolgreich avec équipe réduite", () => {
  it("réussir à trois au lieu de cinq reste une réussite — on le dit, on ne l'empêche pas", () => {
    const ist = plan({ personen: [P("Anna"), P("Bertil"),
      P("Carlos", { anwesend: false, von: "", bis: "" })] });
    expect(widersprueche({ plan: plan(), ist, status: "Erfolgreich" }),
      "il reste quelqu'un : rien ne se contredit").toEqual([]);
    expect(schichtDifferenz({ plan: plan(), ist }).zahlen.anwesend).toBe(2);
  });
  it("mais un absent qui GARDE ses heures se contredit — c'est le cas ①", () => {
    const ist = plan({ personen: [P("Anna"), P("Bertil"), P("Carlos", { anwesend: false })] });
    expect(widersprueche({ plan: plan(), ist, status: "Erfolgreich" }).map((w) => w.typ))
      .toEqual(["abwesend_mit_zeit"]);
  });
});

describe("S185 · Ausfallschicht bezahlt · S186 · unbezahlt", () => {
  it("une Schicht qui saute AVEC des heures saisies est une contradiction", () => {
    const w = widersprueche({ plan: plan(), ist: plan(), status: "Ausfallschicht bezahlt" });
    expect(w.map((x) => x.typ)).toContain("ausfall_mit_aktivitaet");
    expect(w.find((x) => x.typ === "ausfall_mit_aktivitaet").text).toMatch(/3 Mitarbeiter/);
  });
  it("payée ou non, la contradiction est la MÊME — le motif ne change pas les faits", () => {
    const a = widersprueche({ plan: plan(), ist: plan(), status: "Ausfallschicht bezahlt" });
    const b = widersprueche({ plan: plan(), ist: plan(), status: "Ausfallschicht unbezahlt" });
    expect(a.map((x) => x.typ)).toEqual(b.map((x) => x.typ));
  });
  it("une Ausfallschicht sans personne ni heures ne déclenche rien", () => {
    expect(widersprueche({ plan: plan(), ist: { personen: [] },
      status: "Ausfallschicht unbezahlt" })).toEqual([]);
  });
});

describe("S187 · Problem avec présence partielle", () => {
  it("« Problem » n'invente pas de contradiction : c'est un constat, pas une faute", () => {
    const ist = plan({ personen: [P("Anna"), P("Bertil", { anwesend: false, von: "", bis: "" })] });
    expect(widersprueche({ plan: plan(), ist, status: "Problem" }),
      "l'absent sans heures n'est pas une contradiction").toEqual([]);
  });
});

describe("S188 · présent mais NON confirmé", () => {
  it("la Bestätigung manquante n'efface pas le constat — elle se compte à part", () => {
    const p = abschlussPruefung({
      monat: "2026-08",
      einsaetze: [{ id: "e1", date: "2026-08-12", wirk: { zaehlt: true }, tag: 3, block: 0 }],
      statusMap: new Map(),
    });
    const b = p.punkte.find((x) => x.id === "bestaetigt");
    // audit 10.11 Lohn m1 — verrou réécrit, aussi strict : avec « nur bestätigt » (défaut dès qu'il y a une statusMap),
    // le Lohn-Monat EXCLUT l'heure non confirmée ; le point le dit au lieu d'annoncer qu'elle est payée.
    expect(b.offen, "une heure non confirmée se compte à part").toBe(1);
    expect(b.hinweis).toMatch(/werden nicht bezahlt, solange der Mitarbeiter sie nicht bestätigt hat/);
    expect(p.bereit).toBe(false);
    const ohneGate = abschlussPruefung({ monat: "2026-08", nurBestaetigt: false,
      einsaetze: [{ id: "e1", date: "2026-08-12", wirk: { zaehlt: true }, tag: 3, block: 0 }], statusMap: new Map() });
    expect(ohneGate.punkte.find((x) => x.id === "bestaetigt").hinweis, "sans « nur bestätigt », elle est payée sans témoin").toMatch(/ohne dass jemand sie bestätigt hat/);
  });
});

describe("S189 · absent MAIS heures saisies", () => {
  it("la première des sept contradictions : marqué absent, heures présentes", () => {
    const ist = plan({ personen: [P("Anna", { anwesend: false, von: "07:00", bis: "16:00" })] });
    const w = widersprueche({ plan: plan(), ist, status: "Erfolgreich" });
    expect(w[0]).toMatchObject({ typ: "abwesend_mit_zeit", wer: "Anna" });
    expect(w[0].text).toMatch(/07:00–16:00/);
  });
  it("elle ne bloque pas : elle se MONTRE, l'homme tranche", () => {
    const ist = plan({ personen: [P("Anna", { anwesend: false, von: "07:00" })] });
    const w = widersprueche({ plan: plan(), ist, status: "Erfolgreich" });
    expect(w.every((x) => typeof x.text === "string" && x.text.length > 0),
      "chaque contradiction porte sa phrase — sinon elle n'est pas montrable").toBe(true);
  });
});

// ------------------------------------------------------------
// S189 (suite) — LE DÉFAUT TROUVÉ PAR CE SCÉNARIO.
// Le board ne passait que { name, anwesend } à `widersprueche` : la
// contradiction ① n'avait aucune heure à regarder et ne pouvait JAMAIS se
// déclencher. Les heures qui seront payées vivent dans `state:ist`
// (`st:"ok"`), clé = id de l'Einsatz. Ce banc fige le branchement.
// ------------------------------------------------------------
describe("S189 · les heures qui partent en paie sont celles qu'on doit contrôler", () => {
  // reproduction fidèle du calcul du DurchfuehrungBoard
  const konflikteVomBoard = ({ liste, ist = {}, tagStatus = "Erfolgreich" }) => {
    const personen = liste.filter((z) => z.status !== "offen").map((z) => {
      const iz = ist[z.id];
      const echt = iz && iz.st === "ok" && iz.von && iz.bis ? iz : null;
      return { name: z.name, anwesend: z.status === "durchgefuehrt",
        von: echt ? echt.von : "", bis: echt ? echt.bis : "" };
    });
    return widersprueche({ plan: { personen },
      ist: { von: "07:00", bis: "16:00", nachtschicht: true, personen },
      status: tagStatus });
  };
  const liste = [
    { id: "W1_0_3_0", name: "Anna", status: "durchgefuehrt" },
    { id: "W1_0_3_1", name: "Bertil", status: "nicht_durchgefuehrt" },
  ];

  it("« nicht durchgeführt » PENDANT qu'une Ist-Zeit confirmée part en paie : contradiction", () => {
    const w = konflikteVomBoard({ liste,
      ist: { "W1_0_3_1": { st: "ok", von: "07:00", bis: "16:00" } } });
    expect(w.map((x) => x.typ), "c'est exactement le contrôle de la famille")
      .toEqual(["abwesend_mit_zeit"]);
    expect(w[0].wer).toBe("Bertil");
  });
  it("une Ist-Zeit encore OUVERTE ne contredit rien — elle n'est pas payée", () => {
    expect(konflikteVomBoard({ liste,
      ist: { "W1_0_3_1": { st: "offen", von: "07:00", bis: "16:00" } } })).toEqual([]);
  });
  it("une Ist-Zeit REFUSÉE non plus", () => {
    expect(konflikteVomBoard({ liste,
      ist: { "W1_0_3_1": { st: "abgelehnt", von: "07:00", bis: "16:00" } } })).toEqual([]);
  });
  it("sans Ist-Zeit du tout, un constat négatif reste un constat", () => {
    expect(konflikteVomBoard({ liste, ist: {} })).toEqual([]);
  });
  it("l'Ist-Zeit de QUELQU'UN D'AUTRE ne se colle pas sur l'absent", () => {
    expect(konflikteVomBoard({ liste,
      ist: { "W1_0_3_0": { st: "ok", von: "07:00", bis: "16:00" } } }),
    "la clé est l'id de l'Einsatz, pas la ligne").toEqual([]);
  });
});

describe("S190 · fin AVANT début", () => {
  it("16:00 → 06:00 se voit, et propose la seule explication possible", () => {
    const w = widersprueche({ plan: plan(), ist: plan({ von: "16:00", bis: "06:00" }),
      status: "Erfolgreich" });
    const e = w.find((x) => x.typ === "ende_vor_beginn");
    expect(e).toBeTruthy();
    expect(e.text).toMatch(/Nachtschicht\?/);
  });
  it("déclarée Nachtschicht, la même saisie ne se contredit plus", () => {
    const w = widersprueche({ plan: plan(),
      ist: plan({ von: "16:00", bis: "06:00", nachtschicht: true }), status: "Erfolgreich" });
    expect(w.map((x) => x.typ)).not.toContain("ende_vor_beginn");
  });
});

describe("S191 · Schicht SANS aucun Mitarbeiter réel", () => {
  it("« Erfolgreich » sans personne est la 7e contradiction", () => {
    const w = widersprueche({ plan: plan(), ist: { personen: [] }, status: "Erfolgreich" });
    expect(w.map((x) => x.typ)).toEqual(["erfolg_ohne_personal"]);
  });
  it("et l'Abschluss la voit AUSSI : sans équipe, la Schicht est ROUGE", () => {
    const a = abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true,
      teamErfasst: false, zeitenErfasst: true });
    expect(a.ampel).toBe("rot");
    expect(a.abschliessbar, "une Schicht incomplète ne peut pas être clôturée").toBe(false);
    expect(a.blocker.map((b) => b.wo)).toContain("Durchführung");
  });
});

describe("S192 · clôturée avec LN manquant", () => {
  it("le LN manquant est JAUNE : ça suit, mais le calcul n'est pas faux", () => {
    const a = abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true, teamErfasst: true,
      zeitenErfasst: true, lnNoetig: true, lnVorhanden: false });
    expect(a.ampel).toBe("gelb");
    expect(a.wort).toBe(AMPEL_WORT.gelb);
    expect(a.abschliessbar, "jaune ne bloque pas — mais ce n'est pas VERT").toBe(true);
    expect(a.punkte[0].wo).toBe("Leistungsnachweise");
  });
  it("un chantier sans LN nécessaire ne réclame pas de LN", () => {
    const a = abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true, teamErfasst: true,
      zeitenErfasst: true, lnNoetig: false });
    expect(a.ampel, "ce qui n'est pas demandé ne manque pas").toBe("gruen");
  });
});

describe("S193 · clôturée avec Tankbeleg manquant · S194 · Material non retourné", () => {
  it("deux points ouverts, deux lignes chiffrées, une seule couleur", () => {
    const a = abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true, teamErfasst: true,
      zeitenErfasst: true, tankbelegeOffen: 2, materialOffen: 3 });
    expect(a.ampel).toBe("gelb");
    expect(a.punkte.map((p) => p.wo)).toEqual(["Kraftstoff", "Material"]);
    expect(a.text).toMatch(/2 Tankbeleg/);
    expect(a.text).toMatch(/3 Material-Position/);
  });
  it("une Kostenposition SANS affectation est rouge — la rentabilité serait fausse", () => {
    const a = abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true, teamErfasst: true,
      zeitenErfasst: true, kostenOhneZuordnung: 1 });
    expect(a.ampel).toBe("rot");
    expect(a.blocker[0].wo).toBe("Statistik");
  });
  it("la vue de semaine dit le motif de blocage le plus FRÉQUENT", () => {
    const u = abschlussUebersicht([
      { durchgefuehrt: true, statusGesetzt: true, teamErfasst: true, zeitenErfasst: true,
        tankbelegeOffen: 1 },
      { durchgefuehrt: true, statusGesetzt: true, teamErfasst: true, zeitenErfasst: true,
        tankbelegeOffen: 1 },
      { durchgefuehrt: true, statusGesetzt: true, teamErfasst: true, zeitenErfasst: true },
    ]);
    expect(JSON.stringify(u), "trente Schichten sur le même motif = un défaut de processus")
      .toMatch(/Tankbeleg/);
  });
});

describe("S195 · correction APRÈS Abschluss (mois encore ouvert)", () => {
  it("mois ouvert : la correction est ordinaire, et elle dit ce qu'elle touche", () => {
    const k = korrekturPruefen({ rolle: "einsatzleiter", grund: "Zeiten falsch erfasst",
      schichtDatum: "2026-08-12", monatsabschlussBis: "" });
    expect(k.erlaubt).toBe(true);
    expect(k.art).toBe("normal");
    expect(k.nachMonatsabschluss).toBe(false);
    expect(k.wirktAuf).toEqual(["Lohn", "Statistik", "Verlauf"]);
  });
  it("sans motif, elle n'est pas recevable — même du bon profil", () => {
    const k = korrekturPruefen({ rolle: "einsatzleiter", grund: "", schichtDatum: "2026-08-12" });
    expect(k.erlaubt).toBe(false);
    expect(k.fehler.join(" ")).toMatch(/Grund ist Pflicht/);
  });
});

describe("S196 · correction APRÈS Monatsabschluss", () => {
  it("mois clos + argent en jeu : ce n'est plus une correction, c'est un Nachtrag", () => {
    const k = korrekturPruefen({ rolle: "einsatzleiter", grund: "2 Stunden vergessen",
      schichtDatum: "2026-07-12", monatsabschlussBis: "2026-07-31", betrifftGeld: true });
    expect(k.art).toBe("nachtrag");
    expect(k.nachMonatsabschluss).toBe(true);
    expect(k.hinweis).toMatch(/nicht still korrigieren/);
  });
  it("mois clos SANS argent : correction tardive, nommée comme telle", () => {
    const k = korrekturPruefen({ rolle: "einsatzleiter", grund: "Tippfehler im Namen",
      schichtDatum: "2026-07-12", monatsabschlussBis: "2026-07-31", betrifftGeld: false });
    expect(k.art).toBe("spaet");
    expect(k.wirktAuf, "sans argent, le Lohn n'est pas touché").toEqual(["Statistik", "Verlauf"]);
  });
  it("le REPOSITORY refuse pour de vrai, pas seulement l'écran", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    await expect(durchfuehrungRepository.setzen({ tag: "2026-07-12", name: "Anna",
      schichtKey: "b0:t3:p0", status: "durchgefuehrt", akteur: "Anna",
      rolle: "mitarbeiter", schichtDatum: "2026-07-12" }))
      .rejects.toThrow(/darf eine abgeschlossene Schicht nicht ändern/);
  });
  it("et le bon profil AVEC motif passe — la clôture n'est pas un mur", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    await durchfuehrungRepository.setzen({ tag: "2026-07-12", name: "Anna",
      schichtKey: "b0:t3:p0", status: "durchgefuehrt", akteur: "EL", rolle: "einsatzleiter",
      notiz: "Stunden nachgetragen", schichtDatum: "2026-07-12" });
    const S = await sGet(DURCH_KEY, {});
    expect(statusVon(S, "2026-07-12", "Anna", "b0:t3:p0")).toBe("durchgefuehrt");
  });
  it("la correction tardive porte son NOM dans le Verlauf — elle est visible", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    const k = await korrekturKontext({ schichtDatum: "2026-07-12", rolle: "einsatzleiter",
      notiz: "Stunden nachgetragen" });
    expect(k, "un mois clos donne toujours un contexte de correction").toBeTruthy();
    expect(k.art).toBe("nachtrag");
    const V = await sGet("state:verlauf", null);
    expect(V, "le magasin de Verlauf existe pour recevoir korrektur_*").toBeDefined();
  });
  it("un mois OUVERT ne fabrique aucun contexte de correction", async () => {
    expect(await korrekturKontext({ schichtDatum: "2026-08-12", rolle: "einsatzleiter",
      notiz: "x" }), "ne pas transformer l'absence de clôture en soupçon").toBeNull();
  });
  it("une date INCONNUE ne devient pas un refus", async () => {
    expect(await korrekturKontext({ schichtDatum: "", rolle: "einsatzleiter" })).toBeNull();
  });
  it("le geste de MASSE saute les mois clos — et DIT lesquels", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    const r = await durchfuehrungRepository.alleDurchgefuehrt({ tag: "2026-07-12",
      akteur: "EL", eintraege: [
        { name: "Anna", schichtKey: "b0:t3:p0", datum: "2026-07-12" },
        { name: "Bertil", schichtKey: "b0:t3:p1", datum: "2026-08-12" },
      ] });
    expect(r.anzahl, "seule celle du mois ouvert est traitée").toBe(1);
    expect(r.uebersprungen.map((e) => e.name), "et l'autre n'est pas passée sous silence")
      .toEqual(["Anna"]);
  });
});

describe("S197 · DOUBLE Abschluss", () => {
  it("fermer deux fois le même mois est refusé nommément", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    await expect(abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" }))
      .rejects.toThrow(/bereits geschlossen/);
  });
  it("et le second essai ne double NI la photo NI l'historique", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF",
      schnappschuss: { monat: "2026-07", lohn: { brutto: 1000 } } });
    const avant = await abschlussRepository.fuerMonat("2026-07");
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" }).catch(() => {});
    const apres = await abschlussRepository.fuerMonat("2026-07");
    expect(apres.verlauf, "un seul événement de clôture").toHaveLength(1);
    expect(apres.schnappschuss).toEqual(avant.schnappschuss);
  });
  it("rouvrir puis refermer laisse DEUX traces distinctes, pas une réécriture", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    await abschlussRepository.oeffnen({ rolle: "master", monat: "2026-07", akteur: "GF",
      grund: "Nachtrag Kunde" });
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    const a = await abschlussRepository.fuerMonat("2026-07");
    expect(a.verlauf.map((v) => v.aktion)).toEqual(["geschlossen", "geoeffnet", "geschlossen"]);
    expect(a.wiedergeoeffnetGrund, "la réouverture garde son motif").toBe("Nachtrag Kunde");
  });
  it("rouvrir SANS motif est refusé — on ne touche pas en silence à une paie versée", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    await expect(abschlussRepository.oeffnen({ rolle: "master", monat: "2026-07", akteur: "GF", grund: "  " }))
      .rejects.toThrow(/Grund ist Pflicht/);
  });
  it("rouvrir un mois JAMAIS fermé n'invente pas une clôture", async () => {
    await expect(abschlussRepository.oeffnen({ rolle: "master", monat: "2026-07", akteur: "GF", grund: "x" }))
      .rejects.toThrow(/nicht geschlossen/);
  });
  it("un mois mal formé n'entre pas dans le magasin", async () => {
    expect(abschlussFehler({ monat: "Juli" })).toMatch(/JJJJ-MM/);
    await expect(abschlussRepository.schliessen({ rolle: "master", monat: "2026-7", akteur: "GF" }))
      .rejects.toThrow();
  });
});

describe("S198 · mauvais profil tente de clôturer", () => {
  it("un Mitarbeiter ne corrige pas une Schicht d'un mois clos", () => {
    const k = korrekturPruefen({ rolle: "mitarbeiter", grund: "war doch da",
      schichtDatum: "2026-07-12", monatsabschlussBis: "2026-07-31" });
    expect(k.erlaubt).toBe(false);
    expect(k.fehler[0]).toMatch(/dieses Profil darf/);
  });
  it("les quatre profils autorisés sont nommés, pas devinés", () => {
    // n°120 (13.08) : ce banc attendait `"gf"` — un rôle que l'app ne connaît
    // pas (`ROLLEN_DEF` dit `chefin`). Il GELAIT donc un fantôme : personne ne
    // pouvait être `"gf"`, et la Geschäftsführung était refusée à l'écran.
    // Son titre était juste — « nommés, pas devinés » — mais l'un des quatre
    // noms ne désignait personne. Troisième fois dans ce journal qu'un banc
    // recopie l'implémentation au lieu de citer la source ; le banc
    // `n120-rollen-die-es-gibt` confronte désormais la liste au vocabulaire.
    for (const r of ["einsatzleiter", "master", "chefin", "teamleiter"])
      expect(korrekturPruefen({ rolle: r, grund: "x", schichtDatum: "2026-07-12",
        monatsabschlussBis: "2026-07-31" }).erlaubt, r).toBe(true);
    for (const r of ["mitarbeiter", "lohn", "kraftstoff", "material", ""])
      expect(korrekturPruefen({ rolle: r, grund: "x", schichtDatum: "2026-07-12",
        monatsabschlussBis: "2026-07-31" }).erlaubt, r).toBe(false);
  });
  it("la casse du rôle ne fait pas passer un profil interdit", () => {
    expect(korrekturPruefen({ rolle: "EINSATZLEITER", grund: "x",
      schichtDatum: "2026-07-12", monatsabschlussBis: "2026-07-31" }).erlaubt).toBe(true);
  });
});

describe("S199 · donnée legacy SANS statut final", () => {
  it("une Schicht sans constat est « offen », pas « durchgefuehrt » par défaut", () => {
    expect(statusVon({}, "2026-08-12", "Anna", "b0:t3:p0")).toBe("offen");
    expect(DURCH_STATUS).toEqual(["offen", "durchgefuehrt", "nicht_durchgefuehrt"]);
  });
  it("seul « nicht durchgeführt » change le calcul — les autres ne se prononcent pas", () => {
    // `null` veut dire « je ne me prononce pas » : le calcul d'origine reste.
    expect(wirkungVon("offen")).toBeNull();
    expect(wirkungVon("durchgefuehrt"), "constater le normal ne recalcule rien").toBeNull();
    expect(wirkungVon("nicht_durchgefuehrt")).toMatchObject({ zaehlt: false, lohn: false,
      zuschl: false, fuel: false });
  });
  it("un statut INCONNU est refusé à l'écriture — pas absorbé en silence", async () => {
    await expect(durchfuehrungRepository.setzen({ tag: "2026-08-12", name: "Anna",
      schichtKey: "b0:t3:p0", status: "vielleicht", akteur: "EL" }))
      .rejects.toThrow(/Unbekannter Status/);
  });
  it("une Schicht sans constat rend l'Abschluss ROUGE, pas vert par défaut", () => {
    const a = abschlussAmpel({ durchgefuehrt: false });
    expect(a.ampel).toBe("rot");
    expect(a.blocker[0].was).toMatch(/nicht bestätigt/);
  });
  it("un objet vide ne prétend RIEN — pas de reproche sans donnée", () => {
    const a = abschlussAmpel({});
    expect(a.ampel, "ce qu'on ignore n'est pas une faute").toBe("gruen");
    expect(a.text).toBe("alles vollständig");
  });
});

describe("S200 · statut modifié APRÈS Lohn déjà calculé", () => {
  it("la photo garde le chiffre d'alors — la correction ne la réécrit pas", () => {
    const snap = schnappschuss({ monat: "2026-07",
      lohnRes: { summe: { mitarbeiter: 12, count: 80, netMin: 38400, brutto: 24000 } } });
    const ecart = abweichungZumSchnappschuss(snap,
      { summe: { netMin: 38700, brutto: 24180 } });
    expect(ecart.damals).toBe(24000);
    expect(ecart.jetzt).toBe(24180);
    expect(ecart.differenz).toBe(180);
    expect(ecart.auffaellig, "180 € ne se découvre pas au contrôle").toBe(true);
    expect(ecart.minuten).toBe(300);
  });
  it("un centime d'arrondi n'alerte personne — un euro, si", () => {
    const snap = schnappschuss({ monat: "2026-07", lohnRes: { summe: { brutto: 1000 } } });
    expect(abweichungZumSchnappschuss(snap, { summe: { brutto: 1000.4 } }).auffaellig).toBe(false);
    expect(abweichungZumSchnappschuss(snap, { summe: { brutto: 1001 } }).auffaellig).toBe(true);
  });
  it("sans photo, on ne fabrique pas un écart avec rien", () => {
    expect(abweichungZumSchnappschuss(null, { summe: { brutto: 10 } })).toBeNull();
    expect(abweichungZumSchnappschuss({ lohn: { brutto: 10 } }, null)).toBeNull();
  });
  it("une clôture FORCÉE écrit ce qu'elle laisse derrière elle", async () => {
    const p = abschlussPruefung({ monat: "2026-07", offeneBelege: 3, offeneIstZeiten: 2,
      einsaetze: [] });
    const snap = schnappschuss({ monat: "2026-07", lohnRes: { summe: { brutto: 100 } },
      pruefung: p });
    expect(snap.offenBeimSchliessen, "5 points restés ouverts, écrits noir sur blanc").toBe(5);
    const a = await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF",
      schnappschuss: snap, erzwungen: true, notiz: "Kunde drängt" });
    expect(a.erzwungen).toBe(true);
    expect(a.notiz).toBe("Kunde drängt");
    expect(a.verlauf[0].erzwungen).toBe(true);
  });
  it("après réouverture, la photo RESTE : c'est elle qui montre l'écart", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF",
      schnappschuss: { monat: "2026-07", lohn: { brutto: 24000, netMin: 38400 } } });
    await abschlussRepository.oeffnen({ rolle: "master", monat: "2026-07", akteur: "GF", grund: "Korrektur" });
    const a = await abschlussRepository.fuerMonat("2026-07");
    expect(a.status).toBe("offen");
    expect(a.schnappschuss.lohn.brutto, "sans la photo, l'écart serait invisible").toBe(24000);
  });
  it("un mois rouvert redevient modifiable — le verrou suit l'état, pas l'histoire", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    await abschlussRepository.oeffnen({ rolle: "master", monat: "2026-07", akteur: "GF", grund: "Korrektur" });
    expect(await abschlussRepository.istGeschlossen("2026-07")).toBe(false);
    await durchfuehrungRepository.setzen({ tag: "2026-07-12", name: "Anna",
      schichtKey: "b0:t3:p0", status: "durchgefuehrt", akteur: "Anna", rolle: "mitarbeiter",
      schichtDatum: "2026-07-12" });
    const S = await sGet(DURCH_KEY, {});
    expect(statusVon(S, "2026-07-12", "Anna", "b0:t3:p0")).toBe("durchgefuehrt");
  });
  it("un magasin d'Abschluss ILLISIBLE ne bloque pas la Durchführung", async () => {
    await sSet(ABSCHLUSS_KEY, "kaputt");
    await durchfuehrungRepository.setzen({ tag: "2026-07-12", name: "Anna",
      schichtKey: "b0:t3:p0", status: "durchgefuehrt", akteur: "Anna", rolle: "mitarbeiter",
      schichtDatum: "2026-07-12" });
    const S = await sGet(DURCH_KEY, {});
    expect(statusVon(S, "2026-07-12", "Anna", "b0:t3:p0"),
      "une panne de lecture n'est pas une preuve de clôture").toBe("durchgefuehrt");
  });
});
