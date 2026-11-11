// MOD-UNTERKUNFT-1111 — les règles des écrans, mesurées (schirmRegeln.js).
import { describe, it, expect } from "vitest";
import { festgehaltenFuer, mobilitaetVon, fallMerkmale, waechterSignatur, auswahlOffen, einmal,
  rufFuerInhalt, zahlungVerteilen, telefonLink, zahlDe, fallFuerEntscheidung, unterkunftSeite, laufZeile,
  quellenText, offeneSignatur } from "../schirmRegeln.js";
import { neubewertung } from "../neubewertung.js";
import { kandidatSchluessel } from "../pruefung.js";

describe("① la carte retrouve la décision du séjour, quelle que soit la semaine d'où elle fut posée", () => {
  const d = { baustelle: "Mannheim Hbf", mitarbeiterName: "Tobias Kern",
    tageInFolge: { von: "2026-11-16", bis: "2026-11-20", laenge: 5,
      bloecke: [{ von: "2026-11-16", bis: "2026-11-20", laenge: 5 }, { von: "2026-11-23", bis: "2026-11-27", laenge: 5 }] } };
  const e = (von, x = {}) => ({ id: "e-" + von, baustelle: "mannheim hbf", mitarbeiterName: "TOBIAS KERN", von, ...x });
  it("posée depuis le Kasten de la semaine 2 : la carte la montre", () => {
    expect(festgehaltenFuer([e("2026-11-23")], d).id).toBe("e-2026-11-23");
  });
  it("le même premier jour gagne, comme avant", () => {
    expect(festgehaltenFuer([e("2026-11-23"), e("2026-11-16")], d).id).toBe("e-2026-11-16");
  });
  it("une décision reprise, d'un autre homme, d'un autre chantier ou hors période ne compte pas", () => {
    expect(festgehaltenFuer([e("2026-11-16", { zurueckgenommen: true })], d)).toBe(null);
    expect(festgehaltenFuer([e("2026-11-16", { mitarbeiterName: "Anderer Mann" })], d)).toBe(null);
    expect(festgehaltenFuer([e("2026-11-16", { baustelle: "Speyer" })], d)).toBe(null);
    expect(festgehaltenFuer([e("2026-12-07")], d)).toBe(null);
    expect(festgehaltenFuer([e("2026-11-21")], d)).toBe(null);   // le samedi entre les deux blocs
  });
  it("un dossier sans blocs garde la règle d'avant ; rien de lu rend null", () => {
    const alt = { ...d, tageInFolge: { von: "2026-11-16" } };
    expect(festgehaltenFuer([e("2026-11-16")], alt).id).toBe("e-2026-11-16");
    expect(festgehaltenFuer([e("2026-11-17")], alt)).toBe(null);
    expect(festgehaltenFuer(null, d)).toBe(null);
  });
});

describe("② une décision de nuit venue du plan ne se dit pas « Schichtzeiten geändert » quand rien n'a bougé", () => {
  const ent = { id: "e1", wahl: "unterkunft", schritt: "bedarf_bestaetigt", baustelle: "Mannheim Hbf",
    mitarbeiterName: "Tobias Kern", von: "2026-11-16", bis: "2026-11-20", nachtSchicht: true, mobilitaet: "mitfahrer" };
  const dossier = { baustelle: "Mannheim Hbf", mitarbeiterName: "Tobias Kern",
    tageInFolge: { von: "2026-11-16", bis: "2026-11-20", laenge: 5 } };
  const arten = (fall) => ((neubewertung({ entscheidung: ent, fall, unterkuenfte: [], heute: "2026-11-11" }) || {}).aenderungen || []).map((a) => a.art);
  it("avec les champs du cas : aucune « schichtzeit », aucune « mobilitaet »", () => {
    const f = { nachtSchicht: true, fgRolle: { gemessen: true, nurMitfahrer: true } };
    expect(fallMerkmale(f)).toEqual({ nachtSchicht: true, fgRolle: f.fgRolle });
    const a = arten({ ...dossier, ...fallMerkmale(f) });
    expect(a).not.toContain("schichtzeit");
    expect(a).not.toContain("mobilitaet");
  });
  it("sans eux (l'écran d'avant) : la fausse alerte — c'est la faute corrigée", () => {
    expect(arten(dossier)).toContain("schichtzeit");
  });
  it("et un vrai changement se dit toujours", () => {
    expect(arten({ ...dossier, ...fallMerkmale({ nachtSchicht: false, fgRolle: { gemessen: true, nurMitfahrer: false } }) }))
      .toEqual(expect.arrayContaining(["schichtzeit", "mobilitaet"]));
  });
  it("la mobilité non mesurée ne s'enregistre pas", () => {
    expect(mobilitaetVon(null)).toBe(null);
    expect(mobilitaetVon({ gemessen: false, nurMitfahrer: true })).toBe(null);
    expect(mobilitaetVon({ gemessen: true, nurMitfahrer: true })).toBe("mitfahrer");
    expect(mobilitaetVon({ gemessen: true, nurMitfahrer: false })).toBe("fahrer");
  });
});

describe("③ le veilleur repasse quand un candidat automatique est écarté à la main", () => {
  const k = { id: "k1", mitarbeiterName: "Andrei Beispiel", baustelle: "BÜ Musterloch", von: "2026-11-16", quelle: "automatisch" };
  const lauf = { anlegen: [], entfernen: [], bericht: [] };
  it("la signature change : le balayage tourne et la cloche part", () => {
    const vor = waechterSignatur(lauf, [k], kandidatSchluessel);
    const nach = waechterSignatur(lauf, [{ ...k, entfernt: true }], kandidatSchluessel);
    expect(nach).not.toBe(vor);
  });
  it("rien n'a bougé : la même signature (pas de boucle), et jamais l'heure", () => {
    expect(waechterSignatur(lauf, [k], kandidatSchluessel)).toBe(waechterSignatur(lauf, [{ ...k }], kandidatSchluessel));
    expect(waechterSignatur(lauf, [{ ...k, quelle: "manuell" }], kandidatSchluessel)).toBe(waechterSignatur(lauf, [], kandidatSchluessel));
    expect(waechterSignatur(null, null, kandidatSchluessel)).toBe("###");
    expect(offeneSignatur([k, { ...k, id: "k2", entfernt: true }, null], kandidatSchluessel)).toBe(kandidatSchluessel(k));
  });
});

describe("④ seuls les cochés encore ouverts partent au Sammel-Zuweisen", () => {
  it("B coché en KW 46, « versorgt » en KW 47 : il ne part plus", () => {
    const eintraege = [{ id: "a", status: "offen" }, { id: "b", status: "versorgt" }, { id: "c", status: "pruefen" }, { id: "x", status: "offen" }];
    expect(auswahlOffen(eintraege, new Set(["a", "b", "c"]), ["offen", "pruefen"]).map((p) => p.id)).toEqual(["a", "c"]);
  });
});

describe("⑤ un geste, une fois", () => {
  it("le second appui pendant le premier ne fait rien ; après, le geste revient", async () => {
    const ref = { current: null };
    let n = 0, los;
    const warten = new Promise((r) => { los = r; });
    const a = einmal(ref, "k", async () => { n += 1; await warten; return "eins"; });
    const b = einmal(ref, "k", async () => { n += 1; return "zwei"; });
    const andere = einmal(ref, "autre", async () => "drei");
    los();
    expect(await a).toBe("eins");
    expect(await b).toBe(undefined);
    expect(await andere).toBe("drei");
    expect(n).toBe(1);
    expect(await einmal(ref, "k", async () => "wieder")).toBe("wieder");
  });
  it("un échec libère le geste", async () => {
    const ref = { current: null };
    await expect(einmal(ref, "k", async () => { throw new Error("nein"); })).rejects.toThrow("nein");
    expect(await einmal(ref, "k", async () => "ok")).toBe("ok");
  });
});

describe("⑥ la clef d'un envoi est liée à son contenu", () => {
  it("même contenu : même clef (le rejeu reste idempotent)", () => {
    const ref = { current: null };
    const a = rufFuerInhalt(ref, "ukv-neu-", { betrag: 650 });
    expect(a.startsWith("ukv-neu-")).toBe(true);
    expect(rufFuerInhalt(ref, "ukv-neu-", { betrag: 650 })).toBe(a);
  });
  it("contenu corrigé après un échec : clef neuve — 700 € n'est plus avalé par 650 €", () => {
    const ref = { current: null };
    const a = rufFuerInhalt(ref, "ukv-neu-", { betrag: 650 });
    expect(rufFuerInhalt(ref, "ukv-neu-", { betrag: 700 })).not.toBe(a);
  });
  it("reposée à null au succès : l'acte suivant a sa clef", () => {
    const ref = { current: null };
    const a = rufFuerInhalt(ref, "ukz-neu-", { geplant: 2 });
    ref.current = null;
    expect(rufFuerInhalt(ref, "ukz-neu-", { geplant: 2 })).not.toBe(a);
  });
});

describe("⑦ un versement du mois se pose sur les échéances du mois", () => {
  const z = (id, soll, ist = 0, x = {}) => ({ id, unterkunftId: "u1", monat: "2026-11", betragSoll: soll, betragIst: ist, ...x });
  it("deux baux à 98 €, 196 € versés : 98 + 98 — plus « Bezahlt +98 » à côté de « Überfällig 98 »", () => {
    expect(zahlungVerteilen([z("z1", 98), z("z2", 98)], "u1", "2026-11", 196)).toEqual([{ id: "z1", betrag: 98 }, { id: "z2", betrag: 98 }]);
  });
  it("un acompte remplit la première ; le solde suivant reprend où elle en est", () => {
    expect(zahlungVerteilen([z("z1", 98), z("z2", 98)], "u1", "2026-11", 50)).toEqual([{ id: "z1", betrag: 50 }]);
    expect(zahlungVerteilen([z("z1", 98, 50), z("z2", 98)], "u1", "2026-11", 146)).toEqual([{ id: "z1", betrag: 48 }, { id: "z2", betrag: 98 }]);
  });
  it("une seule échéance : tout sur elle, comme avant — surplus compris", () => {
    expect(zahlungVerteilen([z("z1", 900)], "u1", "2026-11", 900)).toEqual([{ id: "z1", betrag: 900 }]);
    expect(zahlungVerteilen([z("z1", 900)], "u1", "2026-11", 950)).toEqual([{ id: "z1", betrag: 950 }]);
    expect(zahlungVerteilen([z("z1", 900, 900)], "u1", "2026-11", 20)).toEqual([{ id: "z1", betrag: 20 }]);
  });
  it("un surplus sur deux échéances reste lisible sur la dernière ; au cent", () => {
    expect(zahlungVerteilen([z("z1", 33.33), z("z2", 33.34)], "u1", "2026-11", 70)).toEqual([{ id: "z1", betrag: 33.33 }, { id: "z2", betrag: 36.67 }]);
  });
  it("aucune échéance ce mois ou autre maison : rien (la porte legacy reste) ; un montant nul va à la porte, qui le refuse", () => {
    expect(zahlungVerteilen([z("z1", 98, 0, { monat: "2026-10" })], "u1", "2026-11", 98)).toEqual([]);
    expect(zahlungVerteilen([z("z1", 98, 0, { unterkunftId: "u2" })], "u1", "2026-11", 98)).toEqual([]);
    expect(zahlungVerteilen([z("z1", 98)], "u1", "2026-11", 0)).toEqual([{ id: "z1", betrag: 0 }]);
  });
});

describe("⑧ « Kontakt (Tel./E-Mail) » n'est un lien d'appel que pour un numéro", () => {
  it("numéro : lien propre", () => {
    expect(telefonLink("+49 000 0000099")).toBe("tel:+490000000099");
    expect(telefonLink("0621 / 123-456")).toBe("tel:0621123456");
  });
  it("courriel, nom + numéro, vide : pas de lien", () => {
    expect(telefonLink("vermieter@pension.example")).toBe("");
    expect(telefonLink("Frau Beispiel 0621 123456")).toBe("");
    expect(telefonLink("")).toBe("");
    expect(telefonLink("12")).toBe("");
  });
});

describe("⑨ la virgule allemande", () => {
  it("72,5 — et un entier reste nu, un vide reste vide", () => {
    expect(zahlDe(72.5)).toBe("72,5");
    expect(zahlDe(400)).toBe("400");
    expect(zahlDe(null)).toBe("");
  });
});

describe("⑩ la décision d'un autre bloc se compare à SON bloc — pas de faux « Zeitraum geändert »", () => {
  const d = { baustelle: "Mannheim Hbf", mitarbeiterName: "Tobias Kern",
    tageInFolge: { von: "2026-11-16", bis: "2026-11-20", laenge: 5,
      bloecke: [{ von: "2026-11-16", bis: "2026-11-20" }, { von: "2026-11-23", bis: "2026-11-26" }] } };
  const e = { id: "e2", wahl: "unterkunft", schritt: "bedarf_bestaetigt", baustelle: "Mannheim Hbf",
    mitarbeiterName: "Tobias Kern", von: "2026-11-23", bis: "2026-11-26" };
  const arten = (fall) => ((neubewertung({ entscheidung: e, fall, unterkuenfte: [], heute: "2026-11-11" }) || {}).aenderungen || []).map((a) => a.art);
  it("la vue porte le bloc de la décision, le dossier n'est pas modifié", () => {
    const f = fallFuerEntscheidung(d, e);
    expect([f.tageInFolge.von, f.tageInFolge.bis, f.tageInFolge.laenge]).toEqual(["2026-11-23", "2026-11-26", 4]);
    expect(d.tageInFolge.von).toBe("2026-11-16");
    expect(arten(f)).not.toContain("zeitraum");
    expect(arten(d)).toContain("zeitraum");   // sans la vue : la fausse alerte
  });
  it("même premier jour, ou hors de tout bloc : le dossier tel quel", () => {
    expect(fallFuerEntscheidung(d, { von: "2026-11-16" })).toBe(d);
    expect(fallFuerEntscheidung(d, { von: "2026-12-07" })).toBe(d);
  });
  it("et un plan réellement raccourci se dit toujours", () => {
    const kurz = { ...d, tageInFolge: { ...d.tageInFolge, bloecke: [d.tageInFolge.bloecke[0], { von: "2026-11-23", bis: "2026-11-24" }] } };
    expect(arten(fallFuerEntscheidung(kurz, e))).toContain("zeitraum");
  });
});

describe("⑪ le coût que la carte montre est celui qui part", () => {
  it("homme déjà logé (dossier sans côté Unterkunft) : l'offre calculée part", () => {
    expect(unterkunftSeite({ unterkunft: null }, () => ({ betrag: 240, formel: "4 × 60" }))).toEqual({ betrag: 240, formel: "4 × 60" });
    expect(unterkunftSeite({ unterkunft: { betrag: null } }, () => ({ betrag: 240 })).betrag).toBe(240);
  });
  it("dossier complet : son côté Unterkunft, comme avant", () => {
    const u = { betrag: 300, formel: "5 × 60" };
    expect(unterkunftSeite({ unterkunft: u }, () => ({ betrag: 1 }))).toBe(u);
  });
});

describe("⑫ la ligne du dernier tour parle la langue de l'écran", () => {
  it("rien de lu : les sources par leur nom, jamais « unterkuenfte »", () => {
    const z = laufZeile({ gelesen: false, fehlt: ["plan", "unterkuenfte", "tank-anfragen", "distanz-matrix"] });
    expect(z).toBe("nicht gelesen: Plan, Unterkünfte, Tank-Anfragen, Entfernungen");
    expect(quellenText(["inconnue"])).toBe("inconnue");
  });
  it("lu en entier : le compte, comme avant", () => {
    expect(laufZeile({ gelesen: true, fehlt: [], faelle: 7, angelegt: 1, entfernt: 2 })).toBe("7 Fälle geprüft · 1 neu · 2 entfernt");
  });
  it("lu en partie : le compte ET ce qui manque — « 0 entfernt » ne ment plus", () => {
    expect(laufZeile({ gelesen: true, fehlt: ["unterkuenfte"], faelle: 7, angelegt: 0, entfernt: 0 }))
      .toBe("7 Fälle geprüft · 0 neu · 0 entfernt · unvollständig gelesen: Unterkünfte — nichts wird entfernt");
  });
});
