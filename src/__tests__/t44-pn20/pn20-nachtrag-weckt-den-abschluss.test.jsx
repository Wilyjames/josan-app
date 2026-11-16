// ============================================================
//  T44 · 42 PN-20 — L'AVERTISSEMENT EXISTAIT, PERSONNE NE LE RÉVEILLAIT.
//
//  « Der Monat hat sich seit dem Abschluss verändert » est écrit depuis
//  longtemps (MonatsAbschluss.jsx:415) et il est JUSTE. Mais après un Nachtrag
//  ou un Ist validé, aucun invalidateQueries(["abschluss"]) ne partait de
//  `projekte` ni de `zeitbefund` : l'onglet resté ouvert gardait les chiffres
//  d'avant, et l'avertissement ne paraissait qu'au rechargement. Celui qui
//  vient de changer le mois est justement celui qui devrait le lire.
//
//   ① AUS par défaut : la garde est fermée.
//   ② AUS : rien — aucune relecture de plus. L'app d'aujourd'hui.
//   ③ AN : la clé ["abschluss"] est réveillée.
//   ④ une relecture qui échoue ne fait pas échouer l'écriture qui a réussi.
//   ⑤ les DEUX entonnoirs appellent : zeitbefund et projekte.
//   ⑥ le lecteur existe toujours, et il n'a pas bougé : la phrase et sa clé
//     de lecture sont celles d'avant — ce lot ne fait que RÉVEILLER.
//  MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { abschlussWecken, monatVeraendertAn, monatVeraendertSetzen, MONAT_VERAENDERT_HINWEIS, ABSCHLUSS_QK }
  from "../../modules/abschluss/monatVeraendertSchalter.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const ZEIT = lies("../../modules/zeitbefund/repository.js");
const PROJ = lies("../../modules/projekte/repository.js");
const SCHIRM = lies("../../modules/abschluss/components/MonatsAbschluss.jsx");

/** Un client de banc : note ce qu'on lui demande de relire. */
const klient = (werfen = false) => { const rufe = []; return { rufe,
  invalidateQueries: (o) => { rufe.push(o); if (werfen) throw new Error("hors React"); } }; };

beforeEach(() => monatVeraendertSetzen(null));
afterEach(() => monatVeraendertSetzen(null));

describe("T44 · 42 PN-20 · le réveil de l'onglet Abschluss, sous sa clé", () => {
  it("① AUS par défaut : sans clé posée, la garde est fermée", () => {
    expect(MONAT_VERAENDERT_HINWEIS).toBe("abschluss:monat_veraendert_hinweis");
    expect(monatVeraendertAn()).toBe(false);
  });

  it("② AUS : aucune relecture de plus", () => {
    monatVeraendertSetzen(false);
    const k = klient();
    expect(abschlussWecken(k)).toBe(false);
    expect(k.rufe, "AUS : l'app d'aujourd'hui").toHaveLength(0);
  });

  it("③ AN : la clé [\"abschluss\"] est réveillée", () => {
    monatVeraendertSetzen(true);
    const k = klient();
    expect(abschlussWecken(k)).toBe(true);
    expect(k.rufe).toHaveLength(1);
    expect(k.rufe[0]).toEqual({ queryKey: ABSCHLUSS_QK });
    expect(ABSCHLUSS_QK).toEqual(["abschluss"]);
  });

  it("④ une relecture qui échoue ne fait pas échouer l'écriture qui a réussi", () => {
    monatVeraendertSetzen(true);
    const k = klient(true);
    let fehler = null;
    let r = null;
    try { r = abschlussWecken(k); } catch (e) { fehler = String((e && e.message) || e); }
    expect(fehler, "rien ne remonte").toBe(null);
    expect(r).toBe(false);
    //  Et sans client du tout : même silence.
    expect(abschlussWecken(null)).toBe(false);
    expect(abschlussWecken(undefined)).toBe(false);
  });

  it("⑤ les DEUX entonnoirs appellent — zeitbefund et projekte", () => {
    expect(ZEIT, "zeitbefund").toContain("abschlussWecken(queryClient);");
    expect(ZEIT).toContain("import { abschlussWecken } from \"../abschluss/monatVeraendertSchalter.js\"");
    expect(PROJ, "projekte").toContain("const invalidiere = () => { abschlussWecken(queryClient);");
    expect(PROJ).toContain("import { abschlussWecken } from \"../abschluss/monatVeraendertSchalter.js\"");
  });

  it("⑥ le lecteur n'a PAS bougé : la phrase et sa clé de lecture sont celles d'avant", () => {
    expect(SCHIRM).toContain("Der Monat hat sich seit dem Abschluss verändert");
    expect(SCHIRM).toContain("queryKey: [\"abschluss\", monat]");
    //  Ce lot ne touche NI au calcul de l'écart, NI à la clôture.
    expect(SCHIRM).not.toContain("monatVeraendertAn");
    expect(SCHIRM).not.toContain("abschlussWecken");
  });
});
