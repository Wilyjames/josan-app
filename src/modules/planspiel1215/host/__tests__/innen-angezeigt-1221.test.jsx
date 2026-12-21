// C2-INTERIEURS-2 · 21.12.2026 — BANC DU CHEMIN AFFICHÉ des intérieurs : innenMotorBauen#lesen (le vrai pont de la ville) → ansichtFuer
// (vue « nur Bild » : concept:planspiel_innen_univers_1220 + fix:planspiel_innen_nur_bild_1220) → HTML rendu. Les clés 1220 des
// intérieurs sont AN (état de la prod) ; des lectures INJECTÉES (Meldungen, Sperren, Material du Wochenplan, LN, Einweisungen).
// 1) Clé fix:planspiel_innen_bild_quellen_1221 AUS : le banc PROUVE la perte — la source est dans le modèle, pas dans le dessin
//    (matériel de la Baustelle, LN du Mitarbeiter ; profils : le tableau du catalogue au lieu de leurs objets).
// 2) Clé AN : chaque source lue est dessinée ; les profils montrent les objets de leurs domaines ; rien d'inventé.
// Données inventées et neutres (aucun nom réel, aucun montant). La scène : _angezeigtSzene1221.jsx.
import { afterEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { BILD_QUELLEN_SCHALTER, PROFIL_DOMAENEN } from "../../../../lib/fixPlanspielInnenBild1221.js";
import { HANDELN_SCHALTER } from "../../../../lib/fixPlanspielInnenHandeln1221.js";
import { szene } from "./_angezeigtSzene1221.jsx";

afterEach(() => schalterLeserSetzen(null));

describe("clé AUS (la prod d'aujourd'hui) : le chemin affiché PERD des sources lues", () => {
  it("Baustelle : le matériel est dans le modèle, pas dans le dessin", async () => {
    const S = await szene();
    const B = await S.zeigen("baustelle", S.quellen.baustellen[0].id);
    expect(B.r.art).toBe("innen");
    expect(JSON.stringify(B.m.objekte.schichten)).toContain("Testkabel");
    expect(B.html).toContain("pu-");   // la vue « nur Bild »
    expect(B.text).not.toContain("Testkabel");
  });
  it("Mitarbeiter : le LN est dans le modèle, pas dans le dessin", async () => {
    const S = await szene();
    const M = await S.zeigen("mitarbeiter", "m1");
    expect(JSON.stringify(M.m.objekte)).toContain("eingereicht");
    expect(M.text).not.toContain("Leistungsnachweis");
  });
  it("Profile : le tableau du catalogue, aucun objet lu", async () => {
    const S = await szene();
    for (const p of ["chefin", "einsatzleiter", "fuhrpark"]) {
      const P = await S.zeigen("profil", p);
      expect(P.text).toContain("Zusammenarbeit laut Ablauf");
      expect(P.text).toContain("Objekte: nicht gelesen.");
    }
  });
  it("déjà dessinés : Sperren (Wochenplan), Signale, Einweisungen (QM)", async () => {
    const S = await szene();
    expect((await S.zeigen("wochenplan")).text).toContain("Abwesend");
    expect((await S.zeigen("signale")).text).toContain("Tankbeleg eingereicht");
    expect((await S.zeigen("baustelle", S.quellen.baustellen[0].id)).text).toContain("Material nicht bereit");
    expect((await S.zeigen("qm")).text).toContain("Einweisung");
  });
});

describe("clé AN : chaque source lue est dessinée", () => {
  it("Baustelle : le matériel de chaque Schicht, sa date TT.MM.JJJJ", async () => {
    const S = await szene([BILD_QUELLEN_SCHALTER]);
    const B = await S.zeigen("baustelle", S.quellen.baustellen[0].id);
    expect(B.text).toContain("Material der Schichten");
    expect(B.text).toMatch(/Testkabel · 3 m · 14\.12\.2026/);
    expect(B.text).toContain("Material nicht bereit");
  });
  it("Mitarbeiter : LN dessiné ; source non lue : aucune maison inventée", async () => {
    const S = await szene([BILD_QUELLEN_SCHALTER]);
    const M = await S.zeigen("mitarbeiter", "m1");
    expect(M.text).toContain("Leistungsnachweis · 14.12.2026");
    expect(M.m.objekte[0].tagesberichte).toBe("nicht gelesen");
    expect(M.text).not.toContain("Tagesbericht ·");
  });
  it("les 15 profils servis : les objets de leurs domaines, plus le tableau du catalogue", async () => {
    const S = await szene([BILD_QUELLEN_SCHALTER]);
    for (const p of Object.keys(PROFIL_DOMAENEN)) {
      const P = await S.zeigen("profil", p);
      expect(P.r.art, p).toBe("innen");
      expect(P.text, p).not.toContain("Zusammenarbeit laut Ablauf");
      expect(P.text, p).toContain("Aus den Bereichen:");
      expect(P.m.bild1221.domaenen.map((x) => x.domaene), p).toEqual([...PROFIL_DOMAENEN[p]]);
      for (const x of P.m.bild1221.domaenen) if (x.zustand === "gelesen") expect(P.text, p).toContain(`${x.titel}: ${x.anzahl}`);
    }
    const C = await S.zeigen("profil", "chefin");
    expect(C.m.bild1221.objekte.some((o) => o.handelnId === "einweisung:e1" && o.handelnQuelle.domaene === "qm")).toBe(true);
    expect(C.text).toContain("Einweisung");
  });
  it("Kraftstoff (le 16e) : inchangé, déjà réel", async () => {
    const S0 = await szene(); const a = (await S0.zeigen("profil", "kraftstoff")).html;
    const S1 = await szene([BILD_QUELLEN_SCHALTER]); const b = (await S1.zeigen("profil", "kraftstoff")).html;
    expect(b).toBe(a);
  });
});

describe("« In der App erledigen » sur le chemin affiché (paquets 2 à 4)", () => {
  it("Baustelle : une Schicht ouvre son Kasten dans le Wochenplan ; un Tagesbericht a ses gestes (id de l'Ablauf)", async () => {
    const S = await szene([BILD_QUELLEN_SCHALTER, HANDELN_SCHALTER]);
    const B = await S.zeigen("baustelle", S.quellen.baustellen[0].id);
    const f = S.fiche(B.m, "baustelle", (it) => it.o.art === "schicht");
    expect(f).toContain("In der App erledigen");
    expect(f).toContain("Kasten im Wochenplan öffnen");
    const mat = S.fiche(B.m, "baustelle", (it) => it.o.art === "material");
    expect(mat).toContain("Kasten im Wochenplan öffnen");
    for (const h of B.m.objekte.ln.length ? ["ln"] : []) {
      const s = S.fiche(B.m, "baustelle", (it) => it.o.art === h);
      expect(s).not.toContain("gerade kein Schritt offen");
    }
  });
  it("Profil : la maison d'une Meldung porte les gestes de l'intérieur Signale", async () => {
    const S = await szene([BILD_QUELLEN_SCHALTER, HANDELN_SCHALTER]);
    const C = await S.zeigen("profil", "chefin");
    const f = S.fiche(C.m, "profil", (it) => it.o.handelnId === "meldung:n1");
    expect(f).toContain("In der App erledigen");
    expect(f).toMatch(/href="\/\?ort=%2F/);
    const sch = S.fiche(C.m, "profil", (it) => it.o.art === "schirm");
    if (sch) expect(sch).toMatch(/öffnen<span aria-hidden="true"> →/);
  });
  it("AUS (handeln) : aucune fiche n'a le bloc", async () => {
    const S = await szene([BILD_QUELLEN_SCHALTER]);
    const B = await S.zeigen("baustelle", S.quellen.baustellen[0].id);
    expect(S.fiche(B.m, "baustelle", (it) => it.o.art === "schicht")).not.toContain("In der App erledigen");
  });
});
