// ============================================================
//  §14.1 / §14.2 — L'ARCHITECTURE, VÉRIFIÉE.
//
//  Ce banc ne teste pas une règle métier : il teste que la STRUCTURE tient.
//  Deux promesses, et elles ne valent que si elles échouent quand on les
//  trahit :
//   · une commande à laquelle il manque une des sept étapes ne peut pas
//     exister — l'erreur tombe au chargement du module, pas au premier
//     clic en production ;
//   · un moteur transversal du registre pointe vers un fichier qui existe.
//
//  C'est tout l'objet du §14.1 : « j'ai oublié » et « il n'y a rien à
//  faire » se ressemblent de l'extérieur. Ici ils ne se ressemblent plus.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import {
  befehlDefinieren, befehlsListe, befehlDefinition, SCHRITTE, OHNE, BefehlFehler,
} from "../lib/befehle.js";
import { DIENSTE, rechteDienst, verlaufDienst, meldungsDienst,
  invalidierungsDienst, wirkungsDienst } from "../lib/dienste.js";
import { SCHREIB_BEREICHE } from "../lib/roles.js";
// charge les commandes du dépôt : leur seul import les enregistre
import "../modules/bestaetigung/befehle.js";
import "../lib/befehle.metier.js";

const vollstaendig = {
  bereich: "plan", titel: "Test",
  rechte: () => null, pruefen: () => null, schreiben: () => "ok",
  auswirkungen: () => [], verlauf: () => null,
  meldungen: OHNE("Test"), invalidieren: () => [],
};

describe("§14.1 · une commande incomplète n'existe pas", () => {
  for (const fehlend of SCHRITTE) {
    it(`sans l'étape « ${fehlend} », la définition est refusée`, () => {
      const def = { ...vollstaendig };
      delete def[fehlend];
      expect(() => befehlDefinieren("test-fehlt-" + fehlend, def))
        .toThrow(new RegExp(fehlend));
    });
  }

  it("une étape vide se DÉCLARE vide, avec sa raison", () => {
    expect(() => OHNE("")).toThrow(/Grund/);
    expect(OHNE("rien à invalider")).toMatchObject({ __ohne: true, grund: "rien à invalider" });
  });

  it("sans domaine, personne ne peut vérifier les droits — refusé", () => {
    const def = { ...vollstaendig }; delete def.bereich;
    expect(() => befehlDefinieren("test-ohne-bereich", def)).toThrow(/bereich/);
  });

  it("deux VRAIES commandes différentes sous un même nom : refusé", () => {
    befehlDefinieren("test-doppelt", vollstaendig);
    expect(() => befehlDefinieren("test-doppelt",
      { ...vollstaendig, titel: "etwas ganz anderes" })).toThrow(/doppelt/);
  });

  // Défaut trouvé au NAVIGATEUR, jamais par un banc : un banc n'évalue
  // chaque module qu'une fois. Le rechargement à chaud, lui, réévalue —
  // et le refus faisait planter tout le fichier, donc tous les écrans qui
  // l'importent. Le même acte ré-enregistré doit simplement reprendre sa
  // place.
  it("le MÊME acte ré-enregistré (module réévalué) reprend sa place", async () => {
    befehlDefinieren("test-neu-geladen", vollstaendig);
    const wieder = befehlDefinieren("test-neu-geladen", { ...vollstaendig });
    expect(typeof wieder).toBe("function");
    expect((await wieder({})).ergebnis).toBe("ok");
    expect(befehlsListe().filter((b) => b.name === "test-neu-geladen")).toHaveLength(1);
  });
});

describe("§14.1 · les sept étapes s'exécutent dans l'ordre", () => {
  it("l'ordre est celui du concept, et l'écriture est au milieu", async () => {
    const spur = [];
    const cmd = befehlDefinieren("test-reihenfolge", {
      bereich: "plan", titel: "Reihenfolge",
      rechte: () => { spur.push("rechte"); return null; },
      pruefen: () => { spur.push("pruefen"); return null; },
      schreiben: () => { spur.push("schreiben"); return { id: "x" }; },
      auswirkungen: () => { spur.push("auswirkungen"); return [{ was: "test" }]; },
      verlauf: () => { spur.push("verlauf"); return null; },
      meldungen: () => { spur.push("meldungen"); return []; },
      invalidieren: () => { spur.push("invalidieren"); return [["test"]]; },
    });
    const res = await cmd({});
    expect(spur).toEqual(SCHRITTE);
    expect(res.ergebnis).toEqual({ id: "x" });
    expect(res.auswirkungen).toEqual([{ was: "test" }]);
    expect(res.invalidiert).toEqual([["test"]]);
    expect(res.fehlerNachher).toEqual([]);
  });

  it("un refus de DROIT n'écrit rien — le fait n'a pas eu lieu", async () => {
    let geschrieben = false;
    const cmd = befehlDefinieren("test-recht-nein", {
      ...vollstaendig,
      rechte: () => "dieses Profil darf das nicht",
      schreiben: () => { geschrieben = true; return "ok"; },
    });
    await expect(cmd({})).rejects.toThrow(/darf das nicht/);
    expect(geschrieben, "rien n'a été écrit").toBe(false);
  });

  it("un refus de VALIDATION n'écrit rien non plus, et dit quelle étape a parlé", async () => {
    let geschrieben = false;
    const cmd = befehlDefinieren("test-pruefung-nein", {
      ...vollstaendig,
      pruefen: () => "der Monat ist abgeschlossen",
      schreiben: () => { geschrieben = true; return "ok"; },
    });
    await expect(cmd({})).rejects.toMatchObject({
      name: "BefehlFehler", schritt: "pruefen", befehl: "test-pruefung-nein" });
    expect(geschrieben).toBe(false);
    expect(new BefehlFehler("x", "rechte", "y")).toBeInstanceOf(Error);
  });

  it("ce qui rate APRÈS l'écriture est signalé, jamais avalé — et ne défait rien", async () => {
    const cmd = befehlDefinieren("test-nachher-kaputt", {
      ...vollstaendig,
      schreiben: () => ({ id: "geschrieben" }),
      verlauf: () => { throw new Error("Verlauf-Speicher weg"); },
      invalidieren: () => { throw new Error("Cache weg"); },
    });
    const res = await cmd({});
    // le fait tient
    expect(res.ergebnis).toEqual({ id: "geschrieben" });
    // et les échecs se lisent, au lieu de disparaître
    expect(res.fehlerNachher.map((f) => f.schritt)).toEqual(["verlauf", "invalidieren"]);
  });
});

describe("§14.1 · le registre est l'inventaire des actes du métier", () => {
  it("chaque commande enregistrée déclare ses sept étapes et son domaine", () => {
    const liste = befehlsListe();
    expect(liste.length).toBeGreaterThan(0);
    for (const { name } of liste) {
      const d = befehlDefinition(name);
      expect(d.bereich, `${name}: bereich`).toBeTruthy();
      for (const s of SCHRITTE)
        expect(typeof d[s] === "function" || (d[s] && d[s].__ohne), `${name}: ${s}`).toBe(true);
    }
  });

  it("le domaine d'une commande existe dans la matrice des droits", () => {
    for (const { name, bereich } of befehlsListe()) {
      if (bereich === "plan") continue; // domaine de test réutilisé ci-dessus
      expect(SCHREIB_BEREICHE[bereich], `${name}: bereich „${bereich}“`).toBeTruthy();
    }
  });

  it("les commandes de la Bestätigung sont là, nommées", () => {
    const namen = befehlsListe().map((b) => b.name);
    for (const n of ["schichtBestaetigen", "wocheBestaetigen",
      "rueckmeldungErfassen", "rueckmeldungValidieren"])
      expect(namen, n).toContain(n);
  });

  // §14.1 nomme dix actes. Ils existent tous, sous leur nom exact — sinon
  // « c'est fait » ne veut rien dire de vérifiable.
  it("les DIX actes nommés par le concept existent, sous leur nom", () => {
    const namen = befehlsListe().map((b) => b.name);
    for (const n of ["schichtAendern", "schichtBestaetigen", "durchfuehrungAbschliessen",
      "fahrgemeinschaftBestaetigen", "tankAnfrageEinreichen", "materialAusgeben",
      "unterkunftZuordnen", "nachtragEinreichen", "kostenZuordnen", "entscheidungUmsetzen"])
      expect(namen, n).toContain(n);
  });
});

describe("§14.2 · les moteurs transversaux, un chacun", () => {
  it("les dix du concept sont nommés, et chacun pointe vers un fichier qui existe", () => {
    expect(DIENSTE).toHaveLength(10);
    for (const d of DIENSTE) {
      const p = path.resolve(process.cwd(), d.wo);
      expect(fs.existsSync(p), `${d.name} → ${d.wo}`).toBe(true);
    }
  });

  it("les cinq moteurs exposés ici répondent", () => {
    expect(rechteDienst.darf("plan", "master")).toBe(true);
    // 01.10.2026 · clause 310 ④ : le refus nomme le domaine par le NOM de son écran (libellé de la matrice), plus par son identifiant technique.
    expect(rechteDienst.fehler("plan", "lohn")).toContain("„Einsatztabelle“");
    expect(rechteDienst.fehler("plan", "master")).toBe(null);
    expect(typeof verlaufDienst.schreibe).toBe("function");
    expect(typeof meldungsDienst.zurueckziehen).toBe("function");
    expect(invalidierungsDienst.invalidiere([["a"], null, []])).toEqual([["a"]]);
    expect(wirkungsDienst.beschreibe({ bestaetigungenZurueck: 2 }).text).toMatch(/2 Bestätigung/);
  });

  it("un refus de droit nomme le profil ET le domaine — sinon il faut deviner", () => {
    expect(rechteDienst.fehler("bestaetigung", "lohn"))
      .toBe("Lohnbuchhaltung darf im Bereich „Bestätigungen (stellvertretend)“ nicht schreiben");
  });
});
