// ============================================================
//  W2 (suite) · 26.10.2026 — LE PLANFOLGER ET L'ÉCRAN RANGENT LA MÊME FASSUNG.
//
//  Mesuré sur Staging : le planFolger composait le LN sans le matériel, la
//  Sakra du jour, les quantités déclarées ni les numéros du Kasten ; l'écran
//  avec. Les deux passaient par `nachfuehren`, et chaque passage remplaçait
//  la fassung de l'autre (les mètres de la FA et leurs Pflichtangaben
//  apparaissaient puis disparaissaient).
//
//  Et la règle des heures, de le propriétaire (26.10.2026) : « le Ln-vorbereitung doit
//  suivre les heures mit ds le wochenplan..mais le ln manager peut les changer
//  a sa guise...le istzeiten n a erstmal rien avoir avec..on doit peut etre ds
//  la mesure du possible avoir un parametre qui verbunden ca avec les istzeit
//  si on veut ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../storage.js");
S.setDemo(true);
const { demoData } = await import("../demoData.js");
const { checklisteGrappen, gruppenKaesten } = await import("../checkliste.js");
const { gruppeAusBaustelleKey } = await import("../../modules/phasec/gruppe.js");
const { planAbleiten } = await import("../dokument/planFolger.js");
const { lnwPlanGrundlage, lnwPlanVorbereitenArgs } = await import("../lnwPlanEingaben.js");
const { lnwVorbereiten, lnwZeile } = await import("../lnw.js");
const { kundeEntscheidung, normKunde, LNW_FWD } = await import("../kunden.js");
const { lnwPlanErgaenztAlle } = await import("../../modules/ln/pflichtHilfe.js");
const { dokumentAblage } = await import("../dokument/ablage.js");

const data = demoData();
const inhalt = (e) => JSON.stringify([e.zeitraum, e.felder, e.tabellen, e.zuErgaenzen]);

/** Ce que l'écran (LnwTab → LnwVorbereitung) compose pour une grappe. */
function schirmFassung(gruppe) {
  const g = lnwPlanGrundlage(data, gruppe);
  if (!g) return null;
  const ent = kundeEntscheidung(data.stammdaten, g.kundeName);
  if (!ent.geregelt) return null;
  const r = lnwVorbereiten({ ...lnwPlanVorbereitenArgs(g, ent.kunde), ist: null, befund: null, akte: null });
  return lnwPlanErgaenztAlle(r, g.offen);
}

const grappen = checklisteGrappen({ weeks: data.weeks });
const verglichen = grappen.map((gr) => ({ gr, schirm: schirmFassung(gr), plan: planAbleiten(data, gr) }))
  .filter((x) => x.schirm && x.schirm.vorbereitungen.length && x.plan.ln.length);

describe("W2 · une seule fassung", () => {
  it("le banc a de quoi comparer (des grappes à Kunde réglé, avec LN)", () => {
    expect(verglichen.length).toBeGreaterThan(0);
  });

  it("pour CHAQUE grappe, le planFolger compose exactement le brouillon de l'écran", () => {
    for (const { gr, schirm, plan } of verglichen) {
      expect(plan.ln.map((v) => inhalt(v.entwurf)), gr.baustelle).toEqual(schirm.vorbereitungen.map((v) => inhalt(v.entwurf)));
      expect(plan.ln.map((v) => v.entwurf.baustelle)).toEqual(schirm.vorbereitungen.map((v) => v.entwurf.baustelle));
    }
  });

  it("l'écran retrouve la grappe par la clé d'un Kasten (gruppeAusBaustelleKey) : même Kunde, même brouillon", () => {
    for (const { gr, plan } of verglichen) {
      const key = gruppenKaesten(data.weeks, gr)[0].kasten.key;
      const vomSchirm = gruppeAusBaustelleKey(data.weeks, key);
      expect(lnwPlanGrundlage(data, vomSchirm).kundeName, gr.baustelle).toBe(lnwPlanGrundlage(data, gr).kundeName);
      expect(schirmFassung(vomSchirm).vorbereitungen.map((v) => inhalt(v.entwurf))).toEqual(plan.ln.map((v) => inhalt(v.entwurf)));
    }
  });

  beforeEach(() => { S.MEM && S.MEM.clear && S.MEM.clear(); });

  it("l'écran range, puis le planFolger passe : « unveraendert », aucune version neuve", async () => {
    const { gr, schirm } = verglichen[0];
    const g = lnwPlanGrundlage(data, gr);
    const e = schirm.vorbereitungen[0].entwurf;
    const a = await dokumentAblage.nachfuehren({ ...e, baustellen: g.baustellen, von: "LN Muster" });
    expect(["angelegt", "neue_version"]).toContain(a.art);
    const p = planAbleiten(data, gr).ln[0].entwurf;
    const b = await dokumentAblage.nachfuehren({ ...p, baustellen: g.baustellen, von: "Disposition" });
    expect(b.art).toBe("unveraendert");
  });
});

describe("W2 · les heures du LN sont celles du Wochenplan", () => {
  const e = { id: "E-W2", name: "Zora Muster", funktion: "150 SA", datum: "2026-10-20", von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00" };
  const ist = { "E-W2": { st: "ok", von: "06:30", bis: "16:00" } };
  const kunde = normKunde({ name: "Muster Bahn", lnwTyp: LNW_FWD });

  it("sans réglage : l'Ist confirmé ne change rien, et la ligne ne porte aucune marque « geplant »", () => {
    const { zeile } = lnwZeile(e, { kunde, ist });
    expect([zeile.von, zeile.bis]).toEqual(["07:00", "15:00"]);
    expect(zeile.geplant).toBe(false);
    expect(zeile.marke || "").not.toContain("geplant");
  });

  it("avec le réglage du Kunde `lnwMitIstzeiten` : l'Ist confirmé entre dans le LN", () => {
    const { zeile } = lnwZeile(e, { kunde: { ...kunde, lnwMitIstzeiten: true }, ist });
    expect([zeile.von, zeile.bis]).toEqual(["06:30", "16:00"]);
  });

  it("le réglage survit à la normalisation des Stammdaten (sinon il se perdrait à l'enregistrement)", () => {
    expect(normKunde({ name: "X", lnwTyp: LNW_FWD, lnwMitIstzeiten: true }).lnwMitIstzeiten).toBe(true);
    expect(normKunde({ name: "X", lnwTyp: LNW_FWD }).lnwMitIstzeiten).toBe(false);
  });
});
