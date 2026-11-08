// ============================================================
//  LOGOUT-FIX — LA PORTE DE CAMPAGNE CHOISIT SON ONGLET.
//
//  LE DÉFAUT QU'ELLE RÉPARE, mesuré le 25.10 (lot postfach-profile,
//  `oeil-logout-diagnose.mjs`) : la connexion d'un compte de Disposition
//  réussissait (token 200), l'app démarrait et lisait la base sept secondes,
//  puis appelait elle-même `POST /auth/v1/logout?scope=local`. Cause : depuis
//  le 14.10 (Wortlaut 550) l'onglet du formulaire LIE la session à son monde,
//  « Mitarbeiter » est allumé d'avance, et cette porte — écrite le 14.09 —
//  n'en choisissait jamais. Le compte entrait par la mauvaise porte, son
//  monde était refusé, et le refus sortait la session.
//
//  CE QUE CE BANC GARDE, et pourquoi chaque cas vaut d'être gardé :
//   ① chaque compte de campagne tombe du bon côté — un profil en Disposition,
//      un homme en Mitarbeiter — et c'est l'AUTORITÉ des comptes
//      (`rollen-konten.mjs`, celle qui les crée) qui tranche, jamais un
//      préfixe de nom deviné ;
//   ② l'adresse complète et le nom court disent la même chose : la porte
//      reçoit l'une, les appelants manient l'autre ;
//   ③ un compte INCONNU ne reçoit aucun onglet. C'est le cœur du correctif :
//      un mauvais onglet est précisément le défaut qu'on répare, donc on
//      préfère ne pas cliquer plutôt que cliquer au hasard ;
//   ④ les quinze hommes et les quinze profils y passent, pour qu'un compte
//      ajouté demain sans monde se voie ici et non à l'écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { weltFuerKonto } from "../vt2609-anmeldung.mjs";
import { ALLE_ROLLEN, VT2609_KONTEN } from "../rollen-konten.mjs";

const kurz = (m) => String(m).split("@")[0];

describe("LOGOUT-FIX · le monde de la porte se déduit de l'autorité des comptes", () => {
  it("① un compte de profil entre par la Disposition", () => {
    expect(weltFuerKonto("p-rolle-lohn")).toBe("disposition");
    expect(weltFuerKonto("p-rolle-master")).toBe("disposition");
  });

  it("① bis un compte de Mitarbeiter entre par les Mitarbeiter", () => {
    expect(weltFuerKonto("p-vt2609-m01")).toBe("mitarbeiter");
    expect(weltFuerKonto("p-vt2609-m15")).toBe("mitarbeiter");
  });

  it("② l'adresse entière et le nom court tombent du même côté", () => {
    for (const r of ALLE_ROLLEN.slice(0, 3)) {
      expect(weltFuerKonto(r.mail)).toBe("disposition");
      expect(weltFuerKonto(kurz(r.mail))).toBe("disposition");
    }
    expect(weltFuerKonto("P-VT2609-M02@JOSAN-TEST.INVALID")).toBe("mitarbeiter");
  });

  it("③ un compte que l'autorité ne connaît pas ne reçoit AUCUN onglet", () => {
    for (const rien of ["p-inconnu", "quelquun@ailleurs.test", "", null, undefined])
      expect(weltFuerKonto(rien), `« ${rien} » ne doit pas se voir attribuer un monde`).toBe(null);
  });

  it("④ les quinze hommes et tous les profils ont un monde, et un seul", () => {
    for (const k of VT2609_KONTEN) expect(weltFuerKonto(k.mail), k.mail).toBe("mitarbeiter");
    for (const r of ALLE_ROLLEN) expect(weltFuerKonto(r.mail), r.mail).toBe("disposition");
    // aucun compte ne peut être des deux mondes : les deux listes sont disjointes
    const hommes = new Set(VT2609_KONTEN.map((k) => kurz(k.mail).toLowerCase()));
    const profils = ALLE_ROLLEN.map((r) => kurz(r.mail).toLowerCase()).filter((m) => hommes.has(m));
    expect(profils, "un compte à la fois profil et homme rendrait la déduction arbitraire").toEqual([]);
  });
});
