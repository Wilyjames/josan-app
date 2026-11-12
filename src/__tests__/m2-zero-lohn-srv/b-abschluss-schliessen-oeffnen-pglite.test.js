// ============================================================
//  M2 · ZÉRO LOHN SERVEUR · (b) le module Abschluss : qui clôt, qui rouvre,
//  la réouverture est-elle tracée — au serveur.
//
//  Ce que l'app écrit (abschluss/repository.js:340-358) : state:monatsabschluss
//  [mois] = { status, geschlossenVon/Am, wiedergeoeffnetVon/Am/Grund (motif
//  obligatoire côté client), verlauf: [... { aktion: "geoeffnet", grund }] }.
//  Ce que le serveur juge :
//   · écrire la clé : app_state_lesbar ∧ app_state_schreibbar → Admin, GF,
//     Lohn (= abschluss.write). Le Teamleiter (schreiben.abschluss) ne lit pas
//     la clé : UPDATE 0 ligne (sa création d'une clé absente = S-PAIE-02,
//     CONNUE, M2.s-droits — non recomptée ici) ;
//   · AUCUNE garde de transition : rouvrir sans motif, effacer le verlauf de
//     l'entrée, réécrire le nom du fermeur d'un mois clos passent ;
//   · aucune trace serveur d'une écriture de la clé (event_log ne reçoit rien) :
//     la seule trace est celle que le client veut bien écrire.
//  Tables de la reprise (non lues par l'app, read_from.lohn = 'kv') :
//   · monatsabschluesse : abschluss.write, DELETE fermé (policy RESTRICTIVE),
//     chaque écriture tracée par audit_zeile → event_log (append-only) : témoin ;
//   · monatsabschluss_verlauf (abschluss.write) et buero_abschluss_verlauf
//     (lohn.write) : le JOURNAL se réécrit (UPDATE permis), DELETE fermé.
//  Convention : voir _lohn-srv-basis.js (LOHN_SRV_SOLL=1 → rouge mesuré).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { SOLL, ZU, OFFEN, ABSCHLUSS, lohnWeltAufbauen, versuch, KV_UPDATE, geschlossen, kopie } from "./_lohn-srv-basis.js";

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
// lu HORS RLS (event_log ne se lit qu'avec verlauf.select) : on quitte le rôle le temps de compter
const alsPostgres = async (fn) => { await db.exec("reset role"); try { return await fn(); } finally { await db.exec("set role authenticated"); } };
const neueSpuren = (seit) => alsPostgres(async () => (await q("select typ, tabelle from public.event_log where id > $1 order by id", [seit])));
const letzteSpur = async () => (await q("select coalesce(max(id), 0)::bigint m from public.event_log"))[0].m;
const REFUS = "42501";
const mit = (f) => { const s = kopie(ABSCHLUSS); s[ZU].verlauf = [{ id: "h1", aktion: "geschlossen", akteur: "Lena Lohn", ts: "2026-10-03T09:00:00.000Z" }]; f(s); return JSON.stringify(s); };
const GESTE = {
  // rouvrir SANS motif et en effaçant le verlauf de l'entrée
  oeffnenOhneGrund: mit((s) => { s[ZU] = { status: "offen" }; }),
  // réécrire le fermeur d'un mois clos, sans le rouvrir
  schliesserFaelschen: mit((s) => { s[ZU].geschlossenVon = "Paul Platzhalter"; s[ZU].verlauf = []; }),
  // témoin : la réouverture telle que l'app l'écrit (motif + verlauf prolongé)
  oeffnenRichtig: mit((s) => { s[ZU] = { ...s[ZU], status: "offen", geschlossenVon: null, geschlossenAm: null, wiedergeoeffnetVon: "Lena Lohn", wiedergeoeffnetAm: "2026-11-12T08:00:00.000Z", wiedergeoeffnetGrund: "Korrektur Nachtzuschlag", verlauf: [...s[ZU].verlauf, { id: "h2", aktion: "geoeffnet", akteur: "Lena Lohn", ts: "2026-11-12T08:00:00.000Z", grund: "Korrektur Nachtzuschlag" }] }; }),
  // témoin : clore le mois ouvert
  schliessen: mit((s) => { s[OFFEN] = { status: "geschlossen", geschlossenVon: "Lena Lohn", geschlossenAm: "2026-11-12T08:00:00.000Z" }; }),
};

beforeAll(async () => {
  db = await lohnWeltAufbauen();
  await q("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [mit(() => {})]);
  await q("insert into public.monatsabschluss_verlauf (monat, aktion, akteur_name, grund) values ($1, 'geschlossen', 'Lena Lohn', 'fertig')", [ZU]);
  await q("insert into public.buero_monatsabschluss (monat, status, von, schnappschuss) values ($1, 'geschlossen', 'Lena Lohn', '{}'::jsonb)", [ZU]);
  await q("insert into public.buero_abschluss_verlauf (monat, aktion, akteur, grund) values ($1, 'geschlossen', 'Lena Lohn', 'fertig')", [ZU]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("(b) Abschluss — clore, rouvrir, tracer (serveur)", () => {
  it("témoins : Admin, GF, Lohn clôturent et rouvrent comme l'app ; les autres profils et le Mitarbeiter ne changent rien", async () => {
    for (const r of ["master", "chefin", "lohn"]) {
      expect([r, await versuch(db, r, KV_UPDATE, ["state:monatsabschluss", GESTE.schliessen])]).toEqual([r, "ok:1"]);
      expect([r, await versuch(db, r, KV_UPDATE, ["state:monatsabschluss", GESTE.oeffnenRichtig])]).toEqual([r, "ok:1"]);
    }
    for (const r of ["teamleiter", "einsatzleiter", "verwaltung", "qm", "statistiker", "ma"])
      expect([r, await versuch(db, r, KV_UPDATE, ["state:monatsabschluss", GESTE.oeffnenRichtig])]).toEqual([r, "0"]);
  }, 60000);

  it("FAUTE b-3 · un mois rouvert par l'app (la clé) reste CLOS pour les gardes serveur si la table de reprise dit « geschlossen »", async () => {
    // lohnmonat_geschlossen = table monatsabschluesse OU clé ; miroir éteint (prod) : la table ne suit pas la réouverture,
    // la garde Kraftstoff refuse alors la correction légitime du mois rouvert
    const zu = await versuch(db, "lohn", KV_UPDATE, ["state:monatsabschluss", GESTE.oeffnenRichtig], async () => geschlossen(db, ZU));
    expect(zu).toBe(SOLL ? false : true);
  }, 60000);

  for (const r of ["lohn", "chefin"]) {
    it(`FAUTE b-1 · ${r} : rouvrir un mois clos SANS motif et en effaçant son verlauf — doit être refusé`, async () => {
      expect(await versuch(db, r, KV_UPDATE, ["state:monatsabschluss", GESTE.oeffnenOhneGrund])).toBe(SOLL ? REFUS : "ok:1");
    }, 60000);
    it(`FAUTE b-1 · ${r} : réécrire le fermeur et vider le verlauf d'un mois clos — doit être refusé`, async () => {
      expect(await versuch(db, r, KV_UPDATE, ["state:monatsabschluss", GESTE.schliesserFaelschen])).toBe(SOLL ? REFUS : "ok:1");
    }, 60000);
  }

  it("FAUTE b-1 · aucune trace serveur d'une réouverture par la clé (event_log : 0 ligne)", async () => {
    const seit = await letzteSpur();
    const spuren = await versuch(db, "lohn", KV_UPDATE, ["state:monatsabschluss", GESTE.oeffnenOhneGrund], async () => neueSpuren(seit));
    expect(spuren.length > 0 ? "trace" : "rien").toBe(SOLL ? "trace" : "rien");
  }, 60000);

  describe("tables de la reprise", () => {
    it("témoins : monatsabschluesse — DELETE fermé pour tous ; UPDATE réservé à abschluss.write et tracé dans event_log", async () => {
      for (const r of ["master", "chefin", "lohn", "teamleiter", "ma"])
        expect([r, await versuch(db, r, "delete from public.monatsabschluesse where monat = $1 returning monat", [ZU])]).toEqual([r, "0"]);
      for (const r of ["teamleiter", "einsatzleiter", "ma"])
        expect([r, await versuch(db, r, "update public.monatsabschluesse set status = 'offen' where monat = $1 returning monat", [ZU])]).toEqual([r, "0"]);
      const seit = await letzteSpur();
      const spur = await versuch(db, "lohn", "update public.monatsabschluesse set status = 'offen' where monat = $1 returning monat", [ZU], async () => neueSpuren(seit));
      expect(spur).toEqual([{ typ: "monatsabschluesse.update", tabelle: "monatsabschluesse" }]);
    }, 60000);

    it("témoins : les journaux ne s'effacent pas (DELETE 0 ligne) et ne se lisent pas sans droit", async () => {
      for (const r of ["master", "chefin", "lohn"]) {
        expect([r, await versuch(db, r, "delete from public.monatsabschluss_verlauf returning id")]).toEqual([r, "0"]);
        expect([r, await versuch(db, r, "delete from public.buero_abschluss_verlauf returning id")]).toEqual([r, "0"]);
      }
      for (const r of ["ma", "unterkunft"]) expect([r, await versuch(db, r, "select id from public.monatsabschluss_verlauf")]).toEqual([r, "0"]);
    }, 60000);

    for (const r of ["lohn", "chefin", "master"]) {
      it(`FAUTE b-2 · ${r} : réécrit une ligne de monatsabschluss_verlauf (journal de clôture) — doit être refusé`, async () => {
        const ist = await versuch(db, r, "update public.monatsabschluss_verlauf set grund = 'umgeschrieben', akteur_name = 'Paul Platzhalter' returning id");
        expect(ist === "ok:1" ? "ok:1" : "refus").toBe(SOLL ? "refus" : "ok:1");
      }, 60000);
      it(`FAUTE b-2 · ${r} : réécrit une ligne de buero_abschluss_verlauf — doit être refusé`, async () => {
        const ist = await versuch(db, r, "update public.buero_abschluss_verlauf set grund = 'umgeschrieben' returning id");
        expect(ist === "ok:1" ? "ok:1" : "refus").toBe(SOLL ? "refus" : "ok:1");
      }, 60000);
    }
  });
});
