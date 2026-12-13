// N4 (13.12) · app-B MOYEN + BAS — postfachDomaenen :
//  ① logik.js:9-13 / quellen.js:83-95 : le Lohn-Postfach ne montre montant ni nom à un profil sans
//     `sonder.verdienst_je_person` (qm) — affichage seul, aucune lecture ni calcul changé ;
//  ② logik.js:96-99 : une source qui jette ne montre plus le texte technique brut ;
//  ③ quellen.js:37,49,86 : plus de code de statut brut dans les titres.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DomaenenPostfachInhalt } from "../../modules/postfachDomaenen/DomaenenPostfach.jsx";
import { quellenLesen, DOMAENEN } from "../../modules/postfachDomaenen/logik.js";
import { lohnEintraege, kraftstoffEintraege } from "../../modules/postfachDomaenen/quellen.js";
import { siehtLohnJePerson } from "../../lib/roles.js";

const LOHN = DOMAENEN.find((d) => d.id === "lohn");
const abzuege = [{ id: "z1", status: "vorgeschlagen", betrag: 123.45, maName: "Ana Muster", monat: "2026-12", createdAt: "2026-12-10" }];
const erg = async () => quellenLesen([LOHN], { lohn: async () => ({ ok: true, eintraege: lohnEintraege(abzuege) }) });
const html = async (drole) => renderToStaticMarkup(createElement(DomaenenPostfachInhalt, { drole, ansichten: ["lohn"], jetzt: new Date("2026-12-13T10:00:00Z"), ergebnisseStart: await erg(), quellen: {} }));

describe("① Lohn-Postfach : montant et nom selon le droit par personne", () => {
  it("qm (sans verdienst_je_person) : ni « 123,45 € » ni le nom ; l'entrée reste (« Lohnabzug prüfen »)", async () => {
    expect(siehtLohnJePerson("qm")).toBe(false);
    const h = await html("qm");
    expect(h).not.toContain("123,45");
    expect(h).not.toContain("Ana Muster");
    expect(h).toContain("Lohnabzug prüfen");
  });
  it("chefin (verdienst_je_person) : montant et nom, comme avant", async () => {
    expect(siehtLohnJePerson("chefin")).toBe(true);
    const h = await html("chefin");
    expect(h).toContain("123,45");
    expect(h).toContain("Ana Muster");
  });
});

describe("② une source qui jette : pas de texte technique", () => {
  it("TypeError → phrase allemande", async () => {
    const [r] = await quellenLesen([LOHN], { lohn: async () => { throw new TypeError("Cannot read properties of undefined (reading 'map')"); } });
    expect(r.ok).toBe(false);
    expect(r.grund).not.toMatch(/Cannot read|TypeError|undefined/);
    expect(r.grund).toMatch(/Fehler|Verbindung/);
  });
});

describe("③ statuts en mots", () => {
  it("Tankgeld abgelehnt/abgeschlossen, Beleg eingereicht, Lohnabzug bestaetigt/storniert : pas de code brut", () => {
    const k = kraftstoffEintraege({ anfragen: [
      { id: "a", status: "abgeschlossen" }, { id: "b", status: "abgelehnt" },
      { id: "c", status: "beleg_erhalten", beleg: { status: "eingereicht" } } ] });
    const titel = k.map((e) => e.titel).join(" | ");
    expect(titel).not.toMatch(/beleg_erhalten|_/);
    expect(titel).toContain("Tankbeleg prüfen (eingereicht)");
    const l = lohnEintraege([{ id: "x", status: "bestaetigt", betrag: 5 }, { id: "y", status: "storniert", betrag: 5 }]).map((e) => e.titel);
    expect(l[0]).toBe("Lohnabzug 5,00 € bestätigt");
    expect(l[1]).toBe("Lohnabzug 5,00 € storniert");
    expect(lohnEintraege([{ id: "w", status: "irgendwas_neu", betrag: 1 }])[0].titel).not.toContain("irgendwas_neu");
  });
});

describe("① bis · qm : des retenues masquées identiques forment UNE ligne « n × … »", () => {
  it("3 retenues du même jour → « 3 × Lohnabzug prüfen », sans montant ni nom", async () => {
    const drei = ["A Muster", "B Muster", "C Muster"].map((n, i) => ({ id: "q" + i, status: "vorgeschlagen", betrag: 10 + i, maName: n, monat: "2026-12", createdAt: "2026-12-10" }));
    const ergebnisse = await quellenLesen([LOHN], { lohn: async () => ({ ok: true, eintraege: lohnEintraege(drei) }) });
    const h = renderToStaticMarkup(createElement(DomaenenPostfachInhalt, { drole: "qm", ansichten: ["lohn"], jetzt: new Date("2026-12-13T10:00:00Z"), ergebnisseStart: ergebnisse, quellen: {} }));
    expect((h.match(/data-postfach-eintrag=/g) || []).length).toBe(1);
    expect(h).toContain("3 × Lohnabzug prüfen");
    expect(h).not.toMatch(/Muster|€/);
  });
});
