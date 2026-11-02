// ============================================================
//  BANC · SMART lot C partie 1 — LE CATALOGUE NE MENT PAS.
//
//  07.10.2026, clauses 380 et 381. Le catalogue est montré à l'écran comme la
//  liste de tout ce qu'on peut demander à Josan : s'il nomme une vue qui
//  n'existe pas, une famille que le Faktenraum ne connaît pas, ou s'il promet
//  « lisible » ce que le code ne sait pas lire, alors l'écran ment à la place
//  de l'app. Ce banc mesure exactement cela, et rien d'autre.
//
//  Il ne fige AUCUN compte : il vérifie des FORMES et des règles. Une phrase
//  ajoutée demain ne doit pas le faire rougir sans raison.
// ============================================================
import { AUFTRAG_IDS } from "../../assistent/auftragKatalog.js";
import { describe, it, expect } from "vitest";
import {
  SMART_KATALOG, SMART_DOMAENEN, ART, STAND, MA_PROFIL,
  katalogFuer, katalogStand, profileFuerSatz, saetzeVonDomaene,
} from "../katalog.js";
import { DISPO_ALLOW, ansichtenVon } from "../../roles.js";
import { FRAGE } from "../../assistent/faktenraum.js";

const PROFILE = [...Object.keys(DISPO_ALLOW), MA_PROFIL];
const VUES = new Set(Object.values(DISPO_ALLOW).flat());
const FAMILIEN = new Set(Object.values(FRAGE));
const MA_DOMAENE = "mitarbeiter";

describe("UNITÉ · ① la table se tient elle-même", () => {
  it("chaque identifiant est unique", () => {
    const ids = SMART_KATALOG.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("chaque phrase est unique", () => {
    const saetze = SMART_KATALOG.map((e) => e.satz);
    const doppelt = saetze.filter((s, i) => saetze.indexOf(s) !== i);
    expect(doppelt).toEqual([]);
  });

  it("chaque phrase est une vraie phrase : elle finit par un point ou un point d'interrogation", () => {
    const schlecht = SMART_KATALOG.filter((e) => !/[.?]$/.test(e.satz));
    expect(schlecht.map((e) => e.id)).toEqual([]);
  });

  it("aucune phrase ne porte un nombre — une phrase qui porte un nombre n'est pas une clé", () => {
    const mitZahl = SMART_KATALOG.filter((e) => /[0-9]/.test(e.satz));
    expect(mitZahl.map((e) => `${e.id}: ${e.satz}`)).toEqual([]);
  });

  it("chaque entrée est une question ou un ordre, et rien d'autre", () => {
    const arten = new Set(SMART_KATALOG.map((e) => e.art));
    expect([...arten].sort()).toEqual([ART.AUFTRAG, ART.FRAGE].sort());
  });

  it("chaque domaine de la table est un domaine déclaré, et chaque domaine déclaré porte des phrases", () => {
    const erklaert = new Set(SMART_DOMAENEN.map((d) => d.id));
    const benutzt = new Set(SMART_KATALOG.map((e) => e.domaene));
    expect([...benutzt].filter((d) => !erklaert.has(d))).toEqual([]);
    expect([...erklaert].filter((d) => saetzeVonDomaene(d).length === 0)).toEqual([]);
  });
});

describe("UNITÉ · ② le catalogue ne nomme que ce qui existe", () => {
  it("chaque vue citée est une vue du menu", () => {
    const unbekannt = SMART_KATALOG.filter((e) => e.ansicht && !VUES.has(e.ansicht));
    expect(unbekannt.map((e) => `${e.id}: ${e.ansicht}`)).toEqual([]);
  });

  it("seul le domaine du Mitarbeiter porte des phrases sans vue", () => {
    const ohne = SMART_KATALOG.filter((e) => !e.ansicht);
    expect(ohne.every((e) => e.domaene === MA_DOMAENE)).toBe(true);
    expect(ohne.length).toBeGreaterThan(0);
  });

  it("chaque famille citée existe dans le Faktenraum", () => {
    const unbekannt = SMART_KATALOG.filter((e) => e.familie && !FAMILIEN.has(e.familie));
    expect(unbekannt.map((e) => `${e.id}: ${e.familie}`)).toEqual([]);
  });

  it("« lesbar » se dit si et seulement si une famille porte la phrase", () => {
    // 07.10.2026 — ou un ORDRE du catalogue des ordres : un ordre ne se lit
    // pas, il se prépare, et c'est son entrée qui le prouve (cas suivant).
    const falsch = SMART_KATALOG.filter((e) =>
      (e.stand === STAND.LESBAR) !== Boolean(e.familie || e.auftrag));
    expect(falsch.map((e) => e.id)).toEqual([]);
  });

  it("chaque ordre cité existe au catalogue des ordres, et ne porte qu'une phrase AUFTRAG", () => {
    const mitAuftrag = SMART_KATALOG.filter((e) => e.auftrag);
    expect(mitAuftrag.length, "TÉMOIN : des phrases portent un ordre").toBeGreaterThan(0);
    expect(mitAuftrag.filter((e) => !AUFTRAG_IDS.includes(e.auftrag)).map((e) => e.id)).toEqual([]);
    expect(mitAuftrag.filter((e) => e.art !== ART.AUFTRAG).map((e) => e.id)).toEqual([]);
  });

  it("le compte des deux états se rend, et il additionne la table entière", () => {
    const s = katalogStand();
    expect(s.gesamt).toBe(SMART_KATALOG.length);
    expect(s.lesbar + s.geplant).toBe(s.gesamt);
    expect(s.lesbar).toBeGreaterThan(0);
  });
});

describe("UNITÉ · ③ le droit se juge par roles.js, jamais par une liste d'ici", () => {
  it("les seize profils ont chacun au moins une phrase autorisée", () => {
    const leer = PROFILE.filter((p) => katalogFuer(p).erlaubt.length === 0);
    expect(leer).toEqual([]);
    expect(PROFILE.length).toBe(16);
  });

  it("une phrase autorisée porte une vue que le profil a vraiment", () => {
    for (const p of Object.keys(DISPO_ALLOW)) {
      const vues = ansichtenVon(p);
      const faux = katalogFuer(p).erlaubt.filter((e) => !vues.includes(e.ansicht));
      expect(`${p}: ${faux.map((e) => e.id).join(",")}`).toBe(`${p}: `);
    }
  });

  it("le Mitarbeiter ne reçoit que son domaine, et il le reçoit en entier", () => {
    const { erlaubt, gesperrt } = katalogFuer(MA_PROFIL);
    expect(erlaubt.every((e) => e.domaene === MA_DOMAENE)).toBe(true);
    expect(erlaubt.length).toBe(saetzeVonDomaene(MA_DOMAENE).length);
    expect(gesperrt.some((e) => e.domaene === MA_DOMAENE)).toBe(false);
  });

  it("aucun profil de bureau ne reçoit les phrases du Mitarbeiter", () => {
    for (const p of Object.keys(DISPO_ALLOW)) {
      expect(katalogFuer(p).erlaubt.some((e) => e.domaene === MA_DOMAENE)).toBe(false);
    }
  });

  it("une phrase interdite dit QUI la peut, et ne se cache pas", () => {
    const { gesperrt } = katalogFuer("material");
    expect(gesperrt.length).toBeGreaterThan(0);
    const ohneTraeger = gesperrt.filter((e) => !Array.isArray(e.profile) || e.profile.length === 0);
    expect(ohneTraeger.map((e) => e.id)).toEqual([]);
    const lohnSatz = gesperrt.find((e) => e.id === "lohn-f1");
    expect(lohnSatz.profile).toContain("lohn");
    expect(lohnSatz.profile).not.toContain("material");
  });

  it("chaque phrase du catalogue a au moins un porteur", () => {
    const verwaist = SMART_KATALOG.filter((e) => profileFuerSatz(e).length === 0);
    expect(verwaist.map((e) => e.id)).toEqual([]);
  });

  it("autorisé et interdit font ensemble le catalogue entier, pour chaque profil", () => {
    for (const p of PROFILE) {
      const { erlaubt, gesperrt } = katalogFuer(p);
      expect(erlaubt.length + gesperrt.length).toBe(SMART_KATALOG.length);
    }
  });

  it("un profil inconnu n'ouvre rien, et ne rend pas non plus une liste vide sans raison", () => {
    const { erlaubt, gesperrt } = katalogFuer("hausmeister");
    expect(erlaubt).toEqual([]);
    expect(gesperrt.length).toBe(SMART_KATALOG.length);
    expect(gesperrt.every((e) => Array.isArray(e.profile))).toBe(true);
  });
});
