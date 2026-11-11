// ============================================================
//  CLAUSE 407, LOT N3 — LA LOUPE OUVRE LA CHOSE TROUVÉE. (Concept §3.3 ;
//  clause 417 : 3A, « la loupe existante s'étend ».)
//
//  Étage 1, le moteur : les écrans du menu du profil, et seulement eux ;
//  l'Akte trouvée porte la clé de son Kasten ; la personne porte son id
//  quand le profil a la Personalakte ; une décision porte son dossier.
//  Étage 2, l'hôte : la coque passe le menu DU PROFIL, ouvre la chose,
//  passe la phrase à Josan ; la Personalakte se déclare dans l'adresse.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { sucheAlles, akteBaustelle } from "../../globalSuche.js";
import { adresseBauen, adresseLesen, empreinte, idZurEmpreinte } from "../adresse.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");

const WEEKS = [
  { tag: "28.09-04.10.26", monday: "2026-09-28", blocks: [{ titles: ["Rheinbrücke"], days: [{ anr: "A-1" }] }] },
  { tag: "05.10-11.10.26", monday: "2026-10-05", blocks: [{ titles: ["Germersheim Bf"], days: [] }, { titles: ["Rheinbrücke"], days: [{ anr: "A-1" }] }] },
];
const SCHIRME = [
  { view: "lohnmonat", label: "Lohn-Monat", gruppe: "VERWALTUNG" },
  { view: "lohn", label: "Lohnabrechnungen", gruppe: "VERWALTUNG" },
  { view: "plan", label: "Wochenplan", gruppe: "PLANUNG" },
];

describe("N3 · étage 1 : le moteur", () => {
  it("les écrans viennent en tête, et seulement ceux du profil", () => {
    const r = sucheAlles("lohn", { schirme: SCHIRME, allow: ["lohnmonat", "plan"] });
    const schirme = r.filter((x) => x.art === "Bildschirm");
    // TÉMOIN : « Lohnabrechnungen » est dans la liste reçue mais pas dans
    // `allow` ; un moteur qui ferait confiance à l'appelant l'afficherait.
    expect(schirme.map((x) => x.view)).toEqual(["lohnmonat"]);
    expect(r[0].art).toBe("Bildschirm");
  });

  it("le groupe aussi se cherche, et le nom est celui du menu", () => {
    // A.l-zero (11.11.2026, 020-F3) : « le groupe » est celui que la personne LIT dans la barre latérale — le
    // Ressort (`zentraleVon`, comme le fil d'Ariane) — et non le code interne NAV (« PLANUNG »), qui n'est plus
    // écrit nulle part à l'écran (parcours-020/lupe-gruppe-wie-menue). Concept navigation §3.3 : « avec leur groupe ».
    const r = sucheAlles("disposition", { schirme: SCHIRME, allow: ["plan"] });
    expect(r.map((x) => [x.titel, x.sub, x.view])).toEqual([["Wochenplan", "Disposition", "plan"]]);
  });

  it("l'Akte trouvée porte la clé du Kasten le plus récent qui la porte", () => {
    expect(akteBaustelle(WEEKS, ["n:rheinbrücke"])).toEqual({ baustelleKey: "05.10-11.10.26|1" });
    expect(akteBaustelle(WEEKS, ["a:a-1"])).toEqual({ baustelleKey: "05.10-11.10.26|1" });
    expect(akteBaustelle(WEEKS, ["n:ailleurs"])).toBeUndefined();
    expect(akteBaustelle(WEEKS, [])).toBeUndefined();
    const r = sucheAlles("AK-0001", {
      weeks: WEEKS, allow: ["postfach"],
      akten: { eintraege: [{ nummer: "AK-0001", schluessel: ["n:rheinbrücke"], baustelle: "Rheinbrücke" }] },
    });
    const akte = r.find((x) => x.art === "Akte");
    expect(akte.view).toBe("postfach");
    expect(akte.ziel).toEqual({ baustelleKey: "05.10-11.10.26|1" });
  });

  it("la personne s'ouvre sur sa Personalakte quand le profil l'a, sinon comme avant", () => {
    const sd = { mitarbeiter: [{ id: "m1", name: "Anna Probe", funktion: "SA" }] };
    const mit = sucheAlles("anna", { sd, allow: ["bestaetigungen", "stamm"] }).find((x) => x.art === "Mitarbeiter");
    expect(mit.view).toBe("bestaetigungen");
    expect(mit.ziel).toEqual({ personId: "m1" });
    const ohne = sucheAlles("anna", { sd, allow: ["stamm"] }).find((x) => x.art === "Mitarbeiter");
    expect(ohne.view).toBe("stamm");
    expect(ohne.ziel).toBeUndefined();
  });

  it("une décision de la file ouvre son dossier", () => {
    const r = sucheAlles("ruhe", { allow: ["lage"], entscheidungen: [{ id: "arbzg_ruhe:12", titel: "Weniger als elf Stunden Ruhe", sub: "Kaiserslautern Hbf" }] });
    expect(r).toHaveLength(1);
    expect(r[0].view).toBe("lage");
    expect(r[0].ziel).toEqual({ dossierId: "arbzg_ruhe:12" });
  });

  it("la Personalakte a une adresse par EMPREINTE, jamais par l'id ni par le nom", () => {
    // TÉMOIN, mesuré au navigateur le 07.10 : l'id d'un Mitarbeiter de la
    // démonstration est « dorian-hellmann », c'est-à-dire le nom lui-même.
    const pfad = adresseBauen({ view: "bestaetigungen", objekt: { art: "person", id: "dorian-hellmann" } });
    expect(pfad).toMatch(/^\/bestaetigungen\/person-[0-9a-z]{1,8}$/);
    expect(pfad).not.toMatch(/dorian|hellmann/);
    const o = adresseLesen(pfad).objekt;
    expect(o).toEqual({ art: "person", empreinte: empreinte("dorian-hellmann") });
    expect(idZurEmpreinte(["m1", "dorian-hellmann"], o.empreinte)).toBe("dorian-hellmann");
    expect(adresseLesen("/bestaetigungen/person-dorian-hellmann")).toBeNull();
  });
});

describe("N3 · étage 2 : l'hôte", () => {
  const APP = lire("legacy/App.jsx");
  const LUPE = lire("components/GlobalSearch.jsx");
  const VW = lire("modules/verwaltung/components/VerwaltungBereich.jsx");

  it("la coque passe le menu DU PROFIL (`NAV`), la file et le passage à Josan", () => {
    expect(APP).toMatch(/schirme=\{(\[\.\.\.)?NAV\.flatMap\(/);   // u-app1-g : 050-F8 — le menu reste la source, le Papierkorb s ajoute derrière
    expect(APP).toMatch(/entscheidungen=\{sucheEntscheidungen\}/);
    expect(APP).toMatch(/onFragen=\{\(satz\)=>\{setAssistentStart\(\{text:String\(satz\|\|""\),t:Date\.now\(\)\}\);go\("assistent"\);\}\}/);
  });

  it("la chose trouvée s'ouvre, après que `go` a ouvert l'écran", () => {
    // 16.10.2026 (BUGS-947 L01) — CETTE ANCRE EPINGLAIT LA LIGNE, et la ligne a
    // fusionne avec l'en-tete de `onNavigate` en se DURCISSANT : le gestionnaire
    // refuse desormais aussi un `v` vide, AVANT d'appeler `go`. Le FAIT garde est
    // le meme — un `go` qui echoue arrete tout, et rien ne s'ouvre apres lui — et
    // il est mesure ici par POSITION dans le corps du gestionnaire, plus par le
    // texte de sa premiere ligne.
    const NAV = (() => {
      const i = APP.indexOf("onNavigate={(v,z)=>{");
      expect(i, "le gestionnaire onNavigate doit exister").toBeGreaterThan(0);
      return APP.slice(i, APP.indexOf('<div className="content">', i));
    })();
    const iRefus = NAV.indexOf("return;");
    expect(iRefus, "onNavigate ne refuse plus rien").toBeGreaterThan(0);
    expect(NAV.slice(0, iRefus), "le refus ne juge plus `go`").toMatch(/!go\(v\)/);
    // et le coeur du titre : ce qui s'ouvre s'ouvre APRES ce refus, jamais avant.
    for (const ouverture of ['phaseCOeffnen({schirm:"akte"', "setSmartDossier(z.dossierId)"]) {
      expect(NAV.indexOf(ouverture), `${ouverture} n'est plus apres le refus`)
        .toBeGreaterThan(iRefus);
    }
    expect(APP).toMatch(/if\(z&&z\.baustelleKey\)phaseCOeffnen\(\{schirm:"akte",baustelleKey:z\.baustelleKey\}\)/);
    expect(APP).toMatch(/if\(z&&z\.dossierId\)setSmartDossier\(z\.dossierId\)/);
    expect(APP).toMatch(/personZiel=\{personZiel\}/);
  });

  it("quand rien ne répond, la loupe propose « Josan fragen », au clic et à Entrée", () => {
    expect(LUPE).toMatch(/data-anker="schale-suche-josan"/);
    expect(LUPE).toMatch(/else if \(onFragen && query\.length >= MIN_ZEICHEN\) fragen\(\);/);
  });

  it("la Personalakte ouverte se déclare dans l'adresse, et un id inconnu ne choisit personne", () => {
    expect(VW).toMatch(/ortMelden\("person", view === "bestaetigungen" && akteMaId \? akteMaId : null\)/);
    expect(VW).toMatch(/setAkteMaId\(id && ma\.some\(\(m\) => m && clean\(m\.id\) === id\) \? id : ""\)/);
  });

  });
