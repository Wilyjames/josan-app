// ============================================================
//  SIGNALE · ALLE SICHTBAR (18.12.2026) — signaleAlle.js, clé concept:v2_signale_alle_1218 (AUS par défaut).
//   ① clé AUS (absente, « aus », « AN ») : pour CHAQUE profil (15 du bureau + mitarbeiter), signaleFuerProfilAlle rend le MÊME
//      tableau que signaleFuerProfil, et meinZwillingSignale la même sortie à l'octet
//   ② la table des porteurs est la règle relue sur le catalogue des Abläufe (pas → nachfasser → « auch » sans GF/Admin →
//      chacun pour lui-même) ; elle couvre les 29 types adressés à un rôle, avec la liste SANS_BUERO_TRAEGER
//   ③ clé AN, profil par profil : chaque type « rôle » apparaît chez son porteur du bureau, et seulement là ; Lohn et un
//      Mitarbeiter : rien de plus ; GF et Admin : seulement « chacun pour lui-même » ; types sous clé propre : seulement clé AN
//   ④ une liste de TYPES : aucun champ de personne, aucun type de paie ajouté
//  Données : le catalogue du code. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect } from "vitest";
import KAT from "../../planspiel1215/lesen/ablaeufeV2_1216.gen.json";
import { SIGNALE, BUERO, SIGNALE_V2_SCHALTER, signaleFuerProfil } from "../signalPlan.js";
import { SIGNALE_ALLE_SCHALTER, BUERO_TRAEGER, SANS_BUERO_TRAEGER, KOORD_ENTSCHEIDUNG_1219, signaleAlleAn, signaleFuerProfilAlle } from "../signaleAlle.js";
import { meinZwillingSignale } from "../anbindung.js";

const AN = { [SIGNALE_V2_SCHALTER]: "an" };
const PROFILE = [...BUERO, "mitarbeiter"];
const alleAn = (k) => k === SIGNALE_ALLE_SCHALTER;
const schrittVon = (ref) => { if (!ref || ref === "*") return null; const [id, nr] = ref.split("#"); const a = KAT.ablaeufe.find((x) => x.id === id); return a ? a.schritte.find((s) => s.nr === Number(nr)) || null : null; };
const ROLLE = SIGNALE.filter((s) => !s.an.some((p) => BUERO.includes(p)) && s.ablauf !== "*");
const typen = (l) => (l || []).map((s) => s.typ);

describe("SIGNALE ALLE · ① clé AUS = même sortie", () => {
  it("pour chaque profil : même tableau ; meinZwillingSignale identique à l'octet", () => {
    for (const an of [() => false, (k) => (k === SIGNALE_ALLE_SCHALTER ? "aus" : false), () => { throw new Error("x"); }]) {
      expect(signaleAlleAn(an)).toBe(false);
      for (const p of PROFILE) {
        expect(JSON.stringify(signaleFuerProfilAlle(p, AN, an))).toBe(JSON.stringify(signaleFuerProfil(p, AN)));
      }
    }
    for (const p of PROFILE) {                                                    // l'hôte, carte réelle (clé absente)
      const m = meinZwillingSignale({ profil: p }, p, true);
      expect(m.signale.map((x) => x.typ)).toEqual(typen(signaleFuerProfil(p, AN)));
      expect(m.signale.map((x) => x.signalName)).toEqual(signaleFuerProfil(p, AN).map((x) => x.name));
    }
    expect(signaleFuerProfilAlle("einsatzleiter", {}, alleAn)).toBeNull();          // sans concept:signale_v2_1216 : rien
  });
});

describe("SIGNALE ALLE · ② la table = la règle sur le catalogue", () => {
  it("29 types « rôle » : chacun dans la table ou dans SANS_BUERO_TRAEGER, jamais les deux", () => {
    expect(ROLLE.length).toBe(29);   // + quelle_veraltet (C2-MAXALTER, compte 2) : porteur décidé par la coordination 19.12 (④, BUERO)
    for (const s of ROLLE) expect([s.typ, !!BUERO_TRAEGER[s.typ] !== SANS_BUERO_TRAEGER.includes(s.typ)]).toEqual([s.typ, true]);
    expect([...Object.keys(BUERO_TRAEGER), ...SANS_BUERO_TRAEGER].sort()).toEqual(ROLLE.map((s) => s.typ).sort());
  });
  it("chaque porteur est relu : pas du bureau → nachfasser → « auch » sans GF/Admin/Lohn → sans pas : chacun", () => {
    const OHNE = ["chefin", "master", "lohn"];
    for (const s of ROLLE) {
      const st = schrittVon(s.ablauf);
      let soll;
      if (st && BUERO.includes(st.profil)) soll = [st.profil];
      else if (s.nachfasser && BUERO.includes(s.nachfasser)) soll = [s.nachfasser];
      else if (st && (st.auch || []).some((p) => BUERO.includes(p) && !OHNE.includes(p))) soll = st.auch.filter((p) => BUERO.includes(p) && !OHNE.includes(p));
      else if (!s.ablauf) soll = BUERO.filter((p) => p !== "lohn");
      else soll = KOORD_ENTSCHEIDUNG_1219[s.typ] ? [...KOORD_ENTSCHEIDUNG_1219[s.typ]] : null;   // ⑤ Entscheidung der Koordination 19.12
      expect([s.typ, BUERO_TRAEGER[s.typ] ? [...BUERO_TRAEGER[s.typ]] : null]).toEqual([s.typ, soll]);
    }
  });
});

describe("SIGNALE ALLE · ③ clé AN, profil par profil", () => {
  const VOLL = { ...AN, "hotfix:signal_trous_1217": "an", "concept:v2_ausfuehrung_1218": "an" };
  for (const p of PROFILE) {
    it(`${p}`, () => {
      const vorher = typen(signaleFuerProfil(p, VOLL));
      const nachher = typen(signaleFuerProfilAlle(p, VOLL, alleAn));
      expect(nachher.slice(0, vorher.length)).toEqual(vorher);                      // rien ne bouge, rien ne part
      const plus = nachher.slice(vorher.length);
      const soll = ROLLE.filter((s) => (BUERO_TRAEGER[s.typ] || []).includes(p) && !vorher.includes(s.typ) && (!s.schalter || VOLL[s.schalter] === "an")).map((s) => s.typ);   // un type sous clé propre AUS ne sort pas
      expect(plus).toEqual(p === "lohn" || p === "mitarbeiter" ? [] : soll);
      if (["chefin", "master"].includes(p)) expect(plus).toEqual(["push_fehlt", "dauerauftrag", "nachricht"].filter((t) => plus.includes(t)));
      expect(plus.filter((t) => SANS_BUERO_TRAEGER.includes(t))).toEqual([]);
    });
  }
  it("les types sous clé propre : seulement clé AN", () => {
    expect(typen(signaleFuerProfilAlle("teamleiter", AN, alleAn))).not.toContain("assistent_relais");
    expect(typen(signaleFuerProfilAlle("einsatzleiter", AN, alleAn))).not.toContain("entscheidung_auftrag");
    expect(typen(signaleFuerProfilAlle("teamleiter", { ...AN, "hotfix:signal_trous_1217": "an" }, alleAn))).toContain("assistent_relais");
    expect(typen(signaleFuerProfilAlle("einsatzleiter", { ...AN, "concept:v2_ausfuehrung_1218": "an" }, alleAn))).toContain("entscheidung_auftrag");
    // quelle_veraltet (C2-MAXALTER) : seulement sous concept:v2_maxalter_1219 AN ; alors chaque profil du bureau sauf Lohn (④, coordination 19.12)
    for (const p of BUERO) {
      expect(typen(signaleFuerProfilAlle(p, AN, alleAn)), p).not.toContain("quelle_veraltet");
      const mit = typen(signaleFuerProfilAlle(p, { ...AN, "concept:v2_maxalter_1219": "an" }, alleAn));
      expect([p, mit.includes("quelle_veraltet")]).toEqual([p, p !== "lohn"]);
    }
  });
  it("chaque type « rôle » avec porteur est vu par au moins un profil du bureau", () => {
    const VOLL2 = { ...AN, "hotfix:signal_trous_1217": "an", "concept:v2_ausfuehrung_1218": "an", "concept:v2_maxalter_1219": "an" };
    const gesehen = new Set(BUERO.flatMap((p) => typen(signaleFuerProfilAlle(p, VOLL2, alleAn))));
    for (const t of Object.keys(BUERO_TRAEGER)) expect([t, gesehen.has(t)]).toEqual([t, true]);
  });
});

describe("SIGNALE ALLE · ⑤ Entscheidung der Koordination 19.12", () => {
  it("les 11 types de Mitarbeiter sans porteur dans le catalogue vont au profil qui les surveille ; plus aucun type sans porteur", () => {
    expect(SANS_BUERO_TRAEGER).toEqual([]);
    expect(KOORD_ENTSCHEIDUNG_1219).toEqual({
      schicht_zuweisung: ["einsatzleiter"], schicht_aenderung: ["einsatzleiter"], schicht_erfasst: ["einsatzleiter"],
      checkin_erinnerung: ["einsatzleiter"], anforderung_erinnerung: ["einsatzleiter"], vertretung_meldet: ["einsatzleiter"],
      fahrgemeinschaft_info: ["fuhrpark"], material_info: ["material"], psa_ausgabe: ["material"], unterweisung_faellig: ["qm"],
      antrag_entschieden: ["verwaltung"],
    });
    for (const [t, ps] of Object.entries(KOORD_ENTSCHEIDUNG_1219)) {
      const st = schrittVon(SIGNALE.find((s) => s.typ === t).ablauf);
      expect([t, st && BUERO.includes(st.profil)]).toEqual([t, false]);           // le catalogue ne nommait aucun porteur du bureau
      for (const p of ps) expect([t, p, typen(signaleFuerProfilAlle(p, AN, alleAn)).includes(t)]).toEqual([t, p, true]);
    }
  });
  it("antrag_entschieden chez Verwaltung : le TYPE seul (« Antrag entschieden »), aucun motif ni type d'absence", () => {
    const e = signaleFuerProfilAlle("verwaltung", AN, alleAn).find((s) => s.typ === "antrag_entschieden");
    expect(e.name).toBe("Antrag entschieden");
    expect(`${e.name} ${e.wann}`).not.toMatch(/urlaub|krank|grund|motiv|art der abwesenheit/i);
  });
});

describe("SIGNALE ALLE · ④ une liste de types, sans personne ni paie", () => {
  it("les entrées ajoutées sont celles de la source (même objet) ; aucun type de paie ; Lohn inchangé", () => {
    for (const p of BUERO) for (const s of signaleFuerProfilAlle(p, AN, alleAn)) expect(SIGNALE).toContain(s);
    const alle = new Set(BUERO.flatMap((p) => typen(signaleFuerProfilAlle(p, AN, alleAn))));
    for (const t of alle) expect([t, /lohn|gehalt|vorschuss|abwesenheitsgrund/i.test(t)]).toEqual([t, false]);
    expect(signaleFuerProfilAlle("lohn", AN, alleAn)).toEqual(signaleFuerProfil("lohn", AN));
    expect(signaleFuerProfilAlle("mitarbeiter", AN, alleAn)).toEqual(signaleFuerProfil("mitarbeiter", AN));
  });
});
