// ============================================================
//  Z1 · concept #253 (14.12.2026) — « Konto ohne Personalakte » mesuré (clé concept:konto_ohne_akte_1214).
//   ① AUS : la mesure rend null, le chargeur ne lit rien (aucun appel), le Leitstand rend l'objet d'hier à l'octet
//   ② AN : master:konto_akte compte chaque compte Mitarbeiter actif sans fiche (règle eigeneAkte), en plus des règles ;
//      compte de test, compte inactif, compte relié par id ou par e-mail : non comptés ; aucun nom dans un fait
//   ③ AN : la Verwaltung le voit aussi (verwaltung:stammdaten)
//   ④ chargeur AN : liste et fiches lues pour master / chefin / verwaltung seulement ; refus → undefined, jamais 0 cas
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { kontoOhneAkteAn, kontoOhneAkteMessen, kontoOhneAkteLesen, KONTO_OHNE_AKTE_1214 } from "../kontoOhneAkte1214.js";
import { profilZieleVoll } from "../../zwillingRegler/leitstand/ziele.js";
import { f2bQuellenLesen } from "../../zwillingRegler/leitstand/laden.js";

const an = () => schalterLeserSetzen(() => ({ [KONTO_OHNE_AKTE_1214]: "an" }));
afterEach(() => schalterLeserSetzen(null));

const MITARBEITER = [
  { id: "ma-1", name: "Erfunden Eins", email: "eins@beispiel.invalid", aktiv: true },
  { id: "ma-2", name: "Erfunden Zwei", email: "zwei@beispiel.invalid", aktiv: true },
];
const KONTEN = [
  { id: "k-verknuepft", email: "x@beispiel.invalid", role: "mitarbeiter", aktiv: true, mitarbeiter_id: "ma-1", last_sign_in_at: "2026-12-01T08:00:00Z" },
  { id: "k-per-mail", email: "zwei@beispiel.invalid", role: "mitarbeiter", aktiv: true, mitarbeiter_id: null, last_sign_in_at: "2026-12-01T08:00:00Z" },
  { id: "k-ohne-b", email: "ohne-b@beispiel.invalid", role: "mitarbeiter", aktiv: true, mitarbeiter_id: null, last_sign_in_at: null },
  { id: "k-ohne-a", email: "ohne-a@beispiel.invalid", role: "mitarbeiter", aktiv: true, mitarbeiter_id: "ma-geloescht", last_sign_in_at: "2026-12-02T08:00:00Z" },
  { id: "k-inaktiv", email: "alt@beispiel.invalid", role: "mitarbeiter", aktiv: false, mitarbeiter_id: null, last_sign_in_at: null },
  { id: "k-test", email: "probe@josan-test.invalid", role: "mitarbeiter", aktiv: true, mitarbeiter_id: null, last_sign_in_at: null },
  { id: "k-dispo", email: "buero@beispiel.invalid", role: "disposition", aktiv: true, mitarbeiter_id: null, last_sign_in_at: null },
];
const QUELLE = { konten: KONTEN, mitarbeiter: MITARBEITER, heute: "2026-12-14" };
const KOMPASS = { gelesen: true, stumm: [], aufgaben: [{ id: "f-dok-1", regel: "dokument_auffaelligkeit", seit: "2026-12-10" }] };
const CTX = (quellen) => ({ heute: "2026-12-14", quellen });
const ziel = (r, id) => r.ziele.find((z) => z.id === id);

describe("concept #253 · Konto ohne Personalakte", () => {
  it("① AUS : mesure null, Leitstand d'hier à l'octet, rien n'est lu", async () => {
    schalterLeserSetzen(null);
    expect(kontoOhneAkteAn()).toBe(false);
    expect(kontoOhneAkteMessen(QUELLE)).toBeNull();
    for (const p of ["master", "verwaltung"]) {
      expect(JSON.stringify(profilZieleVoll(p, KOMPASS, CTX({ konto_akte: QUELLE })))).toBe(JSON.stringify(profilZieleVoll(p, KOMPASS, CTX({}))));
    }
    let gerufen = 0;
    const sGet = async (k) => { gerufen += 1; return k === "app:stammdaten" ? { mitarbeiter: MITARBEITER } : null; };
    const q = await f2bQuellenLesen("verwaltung", { sGet, rpc: async () => [], kontenListe: async () => { gerufen += 1; return KONTEN; } });
    expect("konto_akte" in q).toBe(false);
    expect(gerufen).toBe(0);
    expect(await kontoOhneAkteLesen({ sGet, liste: async () => KONTEN })).toBeNull();
  });

  it("② AN : master:konto_akte compte les comptes sans fiche, en plus des Dubletten ; aucun nom", () => {
    an();
    const m = kontoOhneAkteMessen(QUELLE);
    expect(m.faelle.map((f) => f.id)).toEqual(["konto_ohne_akte:k-ohne-a", "konto_ohne_akte:k-ohne-b"]);
    const s = JSON.stringify(m);
    for (const verboten of ["@", "Erfunden", "ohne-a@", "probe"]) expect(s).not.toContain(verboten);
    const z = ziel(profilZieleVoll("master", KOMPASS, CTX({ konto_akte: QUELLE })), "konto_akte");
    expect(z.stand).toBe("abweichung");
    expect(z.faelle).toBe(3);   // 1 Dublette (règle d'hier) + 2 comptes sans Personalakte
    const vorher = ziel(profilZieleVoll("master", KOMPASS, CTX({})), "konto_akte");
    expect(vorher.faelle).toBe(1);
    const leer = ziel(profilZieleVoll("master", { gelesen: true, stumm: [], aufgaben: [] }, CTX({ konto_akte: { ...QUELLE, konten: KONTEN.slice(0, 2) } })), "konto_akte");
    expect(leer.stand).toBe("erreicht");
    expect(kontoOhneAkteMessen({ konten: null, mitarbeiter: MITARBEITER })).toBeNull();   // non lue : jamais « erreicht » par la source
  });

  it("③ AN : la Verwaltung le voit aussi (Stammdaten vollständig)", () => {
    an();
    const z = ziel(profilZieleVoll("verwaltung", { gelesen: true, stumm: [], aufgaben: [] }, CTX({ konto_akte: QUELLE })), "stammdaten");
    expect(z.stand).toBe("abweichung");
    expect(z.faelle).toBe(2);
  });

  it("④ chargeur AN : master / chefin / verwaltung seulement ; refus → undefined ; seuls les champs de la règle", async () => {
    an();
    const sGet = async (k) => (k === "app:stammdaten" ? { mitarbeiter: MITARBEITER } : null);
    const rpc = async () => [];
    let gesehen = null;
    const liste = async () => { gesehen = true; return KONTEN.map((k) => ({ ...k, name: "Erfunden", drole: "x" })); };
    for (const p of ["master", "chefin", "verwaltung"]) {
      const q = await f2bQuellenLesen(p, { sGet, rpc, kontenListe: liste });
      expect(q.konto_akte.konten).toHaveLength(KONTEN.length);
      expect(Object.keys(q.konto_akte.konten[0]).sort()).toEqual(["aktiv", "email", "id", "last_sign_in_at", "mitarbeiter_id", "role"]);
      expect(kontoOhneAkteMessen(q.konto_akte).faelle).toHaveLength(2);
    }
    expect(gesehen).toBe(true);
    gesehen = null;
    const qe = await f2bQuellenLesen("einsatzleiter", { sGet, rpc, kontenListe: liste });
    expect("konto_akte" in qe).toBe(false);
    expect(gesehen).toBeNull();
    const qr = await f2bQuellenLesen("verwaltung", { sGet, rpc, kontenListe: async () => { throw new Error("403"); } });
    expect(qr.konto_akte).toBeUndefined();
  });
});
