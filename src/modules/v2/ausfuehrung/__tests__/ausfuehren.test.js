// V2 · T-A vague 2 · Exécution sous contrôle : les trois bancs exigés (voiture confirmée puis lit refusé ; double demande de la
// même ressource ; réponse perdue) + R15, R18, R20, R33. Données fictives (ch. 09), porte métier simulée (_bank.js).
import { describe, it, expect } from "vitest";
import { ausfuehren, menschAntwort } from "../ausfuehren.js";
import { vorAnwendung } from "../vorpruefung.js";
import { teilStand, verzichten, alternativePlanen, wasRueckgaengig } from "../wiederaufnahme.js";
import { operationPlanen } from "../../dossier/entscheidung.js";
import { dossierBereit, modulTuer, LAGE, GELESEN, alleRechte } from "./_bank.js";

const lauf = (d, tuer, mehr = {}) => ausfuehren(d, {
  lage: LAGE, haende: { "res-fz-bedarf-zuordnen": tuer.hand, "res-uk-nachfassen": tuer.hand }, nachsehen: tuer.nachsehen,
  pruefung: vorAnwendung(d, { quellen: GELESEN }), rechte: alleRechte(d), ...mehr,
});
const op = (d, s) => d.operationen.find((o) => o.schritt === s);

describe("Banc 1 · voiture confirmée puis lit refusé (14.4, R17)", () => {
  it("garde la voiture, suspend la suite qui dépend du lit, propose une alternative ou le renoncement ; aucune double location", async () => {
    const tuer = modulTuer();
    let d = dossierBereit();
    const r1 = await lauf(d, tuer);
    d = r1.dossier;
    expect(op(d, "fahrzeug-c").status).toBe("bestaetigt");
    expect(r1.protokoll.find((p) => p.op === op(d, "bett-c").id).stand).toBe("mensch");          // l'hôtel : une demande humaine
    expect(r1.protokoll.find((p) => p.op === op(d, "nachfassen-c").id).stand).toBe("wartet");
    d = menschAntwort(d, op(d, "bett-c").id, { status: "abgelehnt", wer: "unterkunft", text: "Kein Bett frei." }).dossier;
    const t = teilStand(d);
    expect(t.phase).toBe("teilweise");
    expect(t.behalten).toEqual([op(d, "fahrzeug-c").id]);
    expect(t.ausgesetzt).toEqual([op(d, "nachfassen-c").id]);
    expect(t.vorschlaege[0]).toMatchObject({ art: "alternative", fuer: op(d, "bett-c").id });
    expect(t.vorschlaege[0].text).toContain("Suchlinks");
    expect(t.vorschlaege[1]).toMatchObject({ art: "verzicht", stornos: [op(d, "fahrzeug-c").id], bleibt: [] });
    const r2 = await lauf(d, tuer);                                                                // nouveau passage
    expect(tuer.aufrufe).toHaveLength(1);                                                          // la voiture n'est pas redemandée
    expect(tuer.effekte.size).toBe(1);
    expect(r2.protokoll.find((p) => p.op === op(d, "nachfassen-c").id).stand).toBe("wartet");      // suspendue : rien n'est tenté
    expect(op(r2.dossier, "nachfassen-c").status).toBe("geplant");
    const alt = alternativePlanen(r2.dossier, op(d, "bett-c").id);
    expect(alt.dossier.operationen.find((o) => o.schritt === "alternative:bett-c")).toMatchObject({ nurMensch: true, geste: "aufgabe" });
    const v = verzichten(r2.dossier);
    const storno = v.dossier.operationen.find((o) => o.schritt === "storno:fahrzeug-c");
    expect(storno).toMatchObject({ storniert: op(d, "fahrzeug-c").id, art: "zustimmungspflichtig", status: "geplant" });
    expect(wasRueckgaengig(op(d, "fahrzeug-c")).art).toBe("wieder_frei");
  });
});

describe("Banc 2 · double demande de la même ressource (R16)", () => {
  it("une seule réservation métier valide ; la seconde décision reçoit un conflit expliqué, avant ou pendant l'envoi", async () => {
    const tuer = modulTuer();
    const schritte = [{ schritt: "fahrzeug", modul: "fuhrpark", geste: "res-fz-bedarf-zuordnen", art: "umkehrbar", ziel: "fahrzeug:V-R" }];
    const d1 = dossierBereit({ objekt: "engagement:B", schritte });
    const d2 = dossierBereit({ objekt: "engagement:C", schritte });
    expect(op(d1, "fahrzeug").schluessel).not.toBe(op(d2, "fahrzeug").schluessel);
    const a = await lauf(d1, tuer);
    const b = await lauf(d2, tuer);                                                                // la relecture n'a pas encore vu la réservation
    expect(op(a.dossier, "fahrzeug").status).toBe("bestaetigt");
    expect(op(b.dossier, "fahrzeug").status).toBe("abgelehnt");
    expect(b.protokoll[0]).toMatchObject({ stand: "konflikt" });
    expect(tuer.effekte.size).toBe(1);
    const p = vorAnwendung(d2, { quellen: GELESEN, belegt: { "fahrzeug:V-R": d1.id } });           // relecture qui voit la réservation
    expect(p.konflikt).toHaveLength(1);
    expect(p.gueltig).toEqual([]);
    const c = await ausfuehren(d2, { lage: LAGE, haende: { "res-fz-bedarf-zuordnen": tuer.hand }, nachsehen: tuer.nachsehen, pruefung: p, rechte: alleRechte(d2) });
    expect(c.protokoll[0].stand).toBe("neu_freigeben");
    expect(tuer.aufrufe).toHaveLength(2);                                                          // rien de plus n'est parti
  });
  it("la même demande rejouée deux fois (même clé) ne produit qu'un effet", async () => {
    const tuer = modulTuer();
    const d = dossierBereit();
    await tuer.hand({ schluessel: op(d, "fahrzeug-c").schluessel, ziel: "fahrzeug:V-R" });
    await tuer.hand({ schluessel: op(d, "fahrzeug-c").schluessel, ziel: "fahrzeug:V-R" });
    expect(tuer.effekte.size).toBe(1);
  });
});

describe("Banc 3 · une réponse perdue ne renvoie pas l'opération (14.3, R18)", () => {
  it("coupure après l'écriture, avant la réponse : au passage suivant on relit, on confirme, on ne renvoie pas", async () => {
    let d = dossierBereit();
    const tuer = modulTuer({ verlierenBeim: new Set([op(d, "fahrzeug-c").schluessel]) });
    d = (await lauf(d, tuer)).dossier;
    expect(op(d, "fahrzeug-c").status).toBe("ohne_antwort");
    const r2 = await lauf(d, tuer);
    expect(r2.protokoll.find((p) => p.op === op(d, "fahrzeug-c").id).stand).toBe("bestaetigt_nachgesehen");
    expect(op(r2.dossier, "fahrzeug-c").status).toBe("bestaetigt");
    expect(tuer.aufrufe).toHaveLength(1);
    expect(tuer.effekte.size).toBe(1);
  });
  it("absente à la porte → renvoi avec la MÊME clé ; incertaine → personne ne renvoie, un humain vérifie", async () => {
    let d = dossierBereit();
    const tuer = modulTuer();
    const schluessel = op(d, "fahrzeug-c").schluessel;
    const kaputt = async () => { throw new Error("Netz weg"); };
    d = (await ausfuehren(d, { lage: LAGE, haende: { "res-fz-bedarf-zuordnen": kaputt }, nachsehen: tuer.nachsehen, pruefung: vorAnwendung(d, { quellen: GELESEN }), rechte: alleRechte(d) })).dossier;
    const unklar = await ausfuehren(d, { lage: LAGE, haende: { "res-fz-bedarf-zuordnen": tuer.hand }, nachsehen: async () => "unbekannt", pruefung: vorAnwendung(d, { quellen: GELESEN }), rechte: alleRechte(d) });
    expect(unklar.protokoll.find((p) => p.schluessel === schluessel).stand).toBe("unklar");
    expect(tuer.aufrufe).toHaveLength(0);
    const r = await lauf(d, tuer);
    expect(tuer.aufrufe).toEqual([schluessel]);
    expect(op(r.dossier, "fahrzeug-c").status).toBe("bestaetigt");
  });
});

describe("R15 · un véhicule retiré avant application invalide les actions qui en dépendent, le reste demeure", () => {
  it("V-L retiré : son opération et ses dépendantes demandent une nouvelle autorisation ; aucune réservation sur l'ancienne version", async () => {
    let d = dossierBereit({ schritte: [
      { schritt: "miete-vl", modul: "fuhrpark", geste: "res-anfrage-zuordnen", art: "umkehrbar", ziel: "fahrzeug:V-L" },
      { schritt: "fahrzeug-b", modul: "fuhrpark", geste: "res-fz-bedarf-zuordnen", art: "umkehrbar", ziel: "fahrzeug:V-R" },
    ] });
    const vl = op(d, "miete-vl");
    d = operationPlanen(d, { schritt: "fg-c", modul: "fahrgemeinschaft", geste: "res-fg-analyse", art: "vorbereitend", ziel: "team:C", abhaengig: [vl.id] }).dossier;
    const p = vorAnwendung(d, { quellen: GELESEN, aenderungen: [{ objekt: "fahrzeug:V-L", art: "verfuegbarkeit" }] });
    expect(p.ungueltig.map((u) => u.op).sort()).toEqual([vl.id, op(d, "fg-c").id].sort());
    expect(p.gueltig).toEqual([op(d, "fahrzeug-b").id]);
    expect(p.neueFreigabe).toBe(true);
    const tuer = modulTuer();
    const r = await ausfuehren(d, { lage: LAGE, haende: { "res-anfrage-zuordnen": tuer.hand, "res-fz-bedarf-zuordnen": tuer.hand, "res-fg-analyse": tuer.hand }, nachsehen: tuer.nachsehen, pruefung: p, rechte: alleRechte(d) });
    expect([...tuer.effekte.values()]).toEqual(["fahrzeug:V-R"]);
    expect(r.protokoll.find((x) => x.op === vl.id).stand).toBe("neu_freigeben");
  });
});

describe("R33 · clé V2 AUS et source non relue", () => {
  it("clé AUS : aucun geste neuf ne part, mais ce qui est déjà parti reste vérifiable", async () => {
    let d = dossierBereit();
    const tuer = modulTuer({ verlierenBeim: new Set([op(d, "fahrzeug-c").schluessel]) });
    d = (await lauf(d, tuer)).dossier;
    const aus = { ...LAGE, karte: { ...LAGE.karte, "concept:v2_ausfuehrung_1216": "aus" } };
    const r = await lauf(d, tuer, { lage: aus });
    expect(r.lauf).toBe("aus");
    expect(op(r.dossier, "fahrzeug-c").status).toBe("bestaetigt");
    expect(tuer.aufrufe).toHaveLength(1);
  });
  it("une source non relue juste avant : rien ne part", async () => {
    const d = dossierBereit();
    const tuer = modulTuer();
    const r = await lauf(d, tuer, { pruefung: vorAnwendung(d, { quellen: { ...GELESEN, fuhrpark: "nicht gelesen" } }) });
    expect(r.lauf).toBe("gesperrt");
    expect(r.protokoll[0].grund).toContain("fuhrpark");
    expect(tuer.aufrufe).toHaveLength(0);
  });
});

describe("R20 · reprendre le dossier sur un autre poste", () => {
  it("le dossier sérialisé et relu donne le même état ; la relecture métier fait foi, pas le clic", async () => {
    let d = dossierBereit();
    const tuer = modulTuer({ verlierenBeim: new Set([op(d, "fahrzeug-c").schluessel]) });
    d = (await lauf(d, tuer)).dossier;
    const anderer = JSON.parse(JSON.stringify(d));
    const r = await lauf(anderer, tuer);
    expect(op(r.dossier, "fahrzeug-c").status).toBe("bestaetigt");
    expect(tuer.aufrufe).toHaveLength(1);
  });
});
