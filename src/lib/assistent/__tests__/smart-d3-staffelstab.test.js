// ============================================================
//  BANC · SMART §7.3 — LE RELAIS TRANSFORME UN MUR EN PORTE, SANS RIEN ENVOYER.
//
//  07.10.2026. Quatre choses se mesurent : un relais n'est proposé que pour
//  une affaire de DROIT ; le porteur vient de `roles.js` et de la file, jamais
//  d'une liste écrite ici ; personne ne reçoit un message sans un oui ; et
//  quand personne ne peut, on le dit au lieu d'envoyer dans le vide.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  relaisVorschlagen, relaisAntworten, relaisAlsAuftrag, traegerFuer,
  istRechtsfrage, istRelaisAntwort, ohneRecht, profilWort, RELAIS_TYP, RELAIS_TEXT,
} from "../staffelstab.js";
import { auftragAusfuehren } from "../auftragLauf.js";
import { lesen } from "../grammatik.js";
import { STUFE, brauchtJa } from "../auftraege.js";
import { DISPO_ALLOW, DROLE_LABEL } from "../../roles.js";

const lire = (t) => lesen(t, { woerter: { baustellen: ["Kandel"], personen: ["Alain Nguemnang"] } });

describe("UNITÉ · ① un relais ne se propose que pour une affaire de droit", () => {
  it("un droit manquant est une affaire de droit", () => {
    expect(istRechtsfrage(["recht"])).toBe(true);
    expect(istRechtsfrage(["ansicht"])).toBe(true);
    expect(istRechtsfrage(["tuer:planSchreiben"])).toBe(true);
    expect(istRechtsfrage([], { code: "kein_recht", text: "…" })).toBe(true);
  });

  it("une date ou un nom qui manque n'en est pas une : c'est une précision", () => {
    expect(istRechtsfrage(["zeit"])).toBe(false);
    expect(istRechtsfrage(["person", "objekt"])).toBe(false);
    expect(relaisVorschlagen(lire("Wer kann die SA machen?"), { profil: "material", fehlt: ["zeit"] })).toBeNull();
  });
});

describe("UNITÉ · ② le porteur vient de la maison, jamais d'ici", () => {
  it("les profils qui portent la vue sont ceux de roles.js", () => {
    const traeger = traegerFuer({ ansicht: "lohnmonat", profil: "material" });
    expect(traeger.length).toBeGreaterThan(0);
    for (const p of traeger) expect(DISPO_ALLOW[p].includes("lohnmonat")).toBe(true);
    expect(traeger).not.toContain("material");
  });

  it("le responsable nommé par la file passe devant les autres", () => {
    const traeger = traegerFuer({ ansicht: "lohnmonat", besitzer: "verwaltung", profil: "material" });
    expect(traeger[0]).toBe("verwaltung");
  });

  it("on ne se passe pas le témoin à soi-même", () => {
    expect(traegerFuer({ ansicht: "lohnmonat", besitzer: "lohn", profil: "lohn" })).not.toContain("lohn");
  });

  it("le nom affiché est celui de la maison", () => {
    expect(profilWort("verwaltung")).toBe(DROLE_LABEL.verwaltung);
    expect(profilWort("inconnu")).toBe("inconnu");
  });

  it("« ce profil ne porte pas cette vue » se mesure, il ne se suppose pas", () => {
    expect(ohneRecht("material", "lohnmonat")).toBe(true);
    expect(ohneRecht("lohn", "lohnmonat")).toBe(false);
    expect(ohneRecht("material", "")).toBe(false);
  });
});

describe("UNITÉ · ③ le relais est préparé, et il ne part pas tout seul", () => {
  const vorschlag = relaisVorschlagen(lire("Prüfe den Monat."), {
    profil: "material", fehlt: ["recht"], ansicht: "lohnmonat", besitzer: "lohn",
    fakten: ["Keine Ist-Zeiten für zwei Personen"],
  });

  it("il nomme qui peut, et dit pourquoi lui", () => {
    expect(vorschlag.an[0]).toBe("lohn");
    expect(vorschlag.anLabel[0]).toBe(DROLE_LABEL.lohn);
    expect(vorschlag.text).toBe(RELAIS_TEXT.FRAGE);
    expect(vorschlag.grund).toBe(RELAIS_TEXT.KEIN_RECHT_GRUND);
  });

  it("le message porte la question d'origine et les faits déjà réunis", () => {
    expect(vorschlag.meldung.typ).toBe(RELAIS_TYP);
    expect(vorschlag.meldung.text).toMatch(/Monat/);
    expect(vorschlag.meldung.fakten).toEqual(["Keine Ist-Zeiten für zwei Personen"]);
    expect(vorschlag.meldung.von).toBe("material");
    expect(vorschlag.meldung.ziel).toEqual({ view: "assistent" });
  });

  it("il exige un oui : son niveau est « vorbereiten »", () => {
    expect(vorschlag.stufe).toBe(STUFE.VORBEREITEN);
    expect(brauchtJa(vorschlag.stufe)).toBe(true);
  });

  it("préparé, il n'ouvre aucune porte ; c'est le livre qui l'envoie, après le clic", async () => {
    const rufe = [];
    const tueren = {
      sende: async (args) => { rufe.push(args); return { id: "m-9" }; },
      logEreignis: async () => {},
    };
    //  La préparation seule : rien n'a bougé.
    expect(rufe).toEqual([]);
    const auftrag = relaisAlsAuftrag(vorschlag);
    expect(auftrag.schritte[0].porte).toBe("sende");
    const lauf = await auftragAusfuehren(auftrag, {
      akteur: { name: "le propriétaire", rolle: "material" }, tueren, speicher: null, frage: "Prüfe den Monat.",
    });
    expect(lauf.ok).toBe(true);
    expect(rufe).toHaveLength(1);
    expect(rufe[0].an).toBe("dispo:lohn");
  });
});

describe("UNITÉ · ④ quand personne ne peut, on le dit", () => {
  it("un relais sans porteur ne fabrique aucun message", () => {
    const v = relaisVorschlagen(lire("Prüfe den Monat."), {
      profil: "master", fehlt: ["recht"], ansicht: "schirm-der-nicht-existiert",
    });
    expect(v.an).toEqual([]);
    expect(v.meldung).toBeNull();
    expect(v.text).toBe(RELAIS_TEXT.OHNE_TRAEGER);
    expect(relaisAlsAuftrag(v)).toBeNull();
  });
});

describe("UNITÉ · ⑤ la réponse revient dans le fil de celui qui a demandé", () => {
  const meldung = { id: "rel-1", typ: RELAIS_TYP, von: "material", text: "Prüfe den Monat." };

  it("elle repart par la même porte, vers le demandeur, avec sa référence", () => {
    const a = relaisAntworten(meldung, "Der Monat ist geprüft, zwei Punkte offen.", { profil: "lohn" });
    expect(a.an).toBe("dispo:material");
    expect(a.ref.relais).toBe("rel-1");
    expect(a.ref.frage).toBe("Prüfe den Monat.");
    expect(a.vonLabel).toBe(DROLE_LABEL.lohn);
  });

  it("une réponse vide ne part pas, et une demande sans demandeur non plus", () => {
    expect(relaisAntworten(meldung, "  ")).toBeNull();
    expect(relaisAntworten({ ...meldung, von: "" }, "Antwort")).toBeNull();
    expect(relaisAntworten(null, "Antwort")).toBeNull();
  });

  it("l'écran reconnaît une réponse de relais, et ne confond pas une demande avec elle", () => {
    const a = relaisAntworten(meldung, "Fertig.", { profil: "lohn" });
    expect(istRelaisAntwort(a)).toBe(true);
    expect(istRelaisAntwort({ typ: RELAIS_TYP })).toBe(false);
    expect(istRelaisAntwort({ typ: "mitteilung", ref: { relais: "rel-1" } })).toBe(false);
  });
});
