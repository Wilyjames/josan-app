// ============================================================
//  G20 · 12.11.2026 (M1.ba-15) — LA SECONDE MELDUNG DU MITARBEITER COMPLÈTE LE DOSSIER OUVERT, AU SERVEUR
//  (migration 20261112418630, trg_14_nk_zweite_meldung ; décision du propriétaire, choix A).
//  Le chemin RÉEL du MA : il lit SA part (vide, le dossier d'autrui y est caché) et écrit par
//  app_state_eigen_schreiben une fiche NEUVE (le client ne voit pas le jumeau : nichtkonformitaeten.js:555).
//   ① AUS (aucun read_from) : deux dossiers, comme aujourd'hui — banc TÉMOIN ;
//   ② AN : un seul dossier ; la Meldung est une Ergänzung du jumeau, en AJOUT seul ; rien d'autre ne bouge.
//      ROUGE sans la migration (doublon), VERT avec ;
//   ③ CONFIDENTIALITÉ : après l'ajout, la part du MA est toujours VIDE, et la réponse de la porte ne
//      porte que { version } (ni contenu, ni auteur, ni identifiant du dossier d'autrui) ;
//   ④ ce qui reste un dossier neuf : sans jumeau (autre titre), dossier clos, autre origine ;
//   ⑤ le double clic (même nom, même texte) n'ajoute rien deux fois ; ⑥ une session Dispo : intouchée.
//  MONDE INVENTÉ : « Otto Ost », « Lili Lang », « Anna Arndt ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, eigenLesen, U } from "../w4/_ma-schreiben.js";

const K = "state:nichtkonformitaeten";
const MIG = "20261112418630_g20_nk_zweite_meldung_ergaenzt.sql";
const OHNE = process.env.G20_OHNE_MIGRATION === "1";   // contre-épreuve : la base jouée SANS ce fichier
let db;

const NK1 = () => ({ id: "NK-1", titel: "Kabel offen", erfasstVon: "Lili Lang", erfasstRolle: "mitarbeiter", erfasstAm: "2026-10-30T07:00:00Z",
  herkunft: { art: "meldung", ref: null }, ziel: { art: "baustelle", id: "A-1" }, beschreibung: "Kabel liegt offen",
  bewertung: null, ursache: null, abschluss: null, massnahmen: [],
  ergaenzungen: [{ von: "Otto Ost", rolle: "einsatzleiter", am: "2026-10-30T08:00:00Z", beschreibung: "auch am Tor", ref: null }] });
const MELDUNG = (p = {}) => ({ id: "NK-20261030-0002", sid: "s-anna-1", titel: "Kabel offen", erfasstVon: "Anna Arndt", erfasstRolle: "mitarbeiter",
  erfasstAm: "2026-10-30T09:00:00Z", herkunft: { art: "meldung", ref: null }, ziel: { art: "baustelle", id: "A-1", bezeichnung: null },
  beschreibung: "Absperrung fehlt", bewertung: null, sofortmassnahme: null, ursache: null, abschluss: null, massnahmen: [], ...p });

async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], user_role: wer === "dispo" ? "einsatzleiter" : "mitarbeiter", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** Le geste du client du MA : SA part, plus sa fiche neuve, par la porte. Rend la réponse brute de la porte. */
async function maMeldet(fiche) {
  const vor = await eigenLesen(db, "anna", K);
  return als("anna", async () => (await db.query("select public.app_state_eigen_schreiben($1, $2, $3) r",
    [K, JSON.stringify([...(vor ? vor.value : []), fiche]), vor ? vor.version : null])).rows[0].r);
}
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"nk:zweite_meldung":"an"}')
       on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"nk:zweite_meldung":"an"}'`
  : "update public.app_config set value = value - 'nk:zweite_meldung' where key = 'read_from'");
const stand = async () => (await lesen(db, K)).value;

beforeAll(async () => {
  db = await baseAufbauen(OHNE ? { ohne: [MIG] } : {});
  await db.query("update public.app_state_ma_schalter set scharf = true");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("G20 · la seconde Meldung du Mitarbeiter (chemin réel : sa part, sa fiche neuve)", () => {
  it("le décor : la part du MA ne porte PAS le dossier d'autrui (le client ne peut pas voir le jumeau)", async () => {
    await setzen(db, K, [NK1()]);
    expect((await eigenLesen(db, "anna", K)).value).toEqual([]);
  });
  it("① AUS — TÉMOIN : deux dossiers pour un même fait, exactement comme aujourd'hui", async () => {
    await schalter(false);
    await setzen(db, K, [NK1()]);
    await maMeldet(MELDUNG());
    expect((await stand()).map((n) => n.id)).toEqual(["NK-1", "NK-20261030-0002"]);
    expect((await stand())[0]).toEqual(NK1());
  });
  it("② AN : UN dossier ; la Meldung est une Ergänzung du jumeau (ajout seul) ; rien d'autre du dossier ne bouge", async () => {
    await schalter(true);
    await setzen(db, K, [NK1()]);
    await maMeldet(MELDUNG());
    const v = await stand();
    expect(v.map((n) => n.id), "pas de second dossier").toEqual(["NK-1"]);
    expect(v[0].ergaenzungen.at(-1)).toEqual({ von: "Anna Arndt", rolle: "mitarbeiter", am: "2026-10-30T09:00:00Z", beschreibung: "Absperrung fehlt", ref: null, sid: "s-anna-1" });
    const { ergaenzungen, ...rest } = v[0]; const { ergaenzungen: alt, ...restAlt } = NK1();
    expect(rest, "le reste du dossier d'autrui est intact").toEqual(restAlt);
    expect(ergaenzungen.slice(0, alt.length), "les Ergänzungen d'avant, intactes").toEqual(alt);
  });
  it("③ CONFIDENTIALITÉ : la part du MA reste VIDE ; la réponse de la porte ne dit que { version }", async () => {
    await schalter(true);
    await setzen(db, K, [NK1()]);
    const r = await maMeldet(MELDUNG());
    expect(Object.keys(r).sort(), JSON.stringify(r)).toEqual(["version"]);
    expect(JSON.stringify(r)).not.toMatch(/NK-1|Lili|Otto|Kabel/);
    expect((await eigenLesen(db, "anna", K)).value, "le MA ne lit rien de plus").toEqual([]);
  });
  it("④ restent des dossiers neufs : un autre titre, un jumeau clos, une autre origine", async () => {
    await schalter(true);
    for (const [quoi, fiche, nk] of [
      ["autre titre", MELDUNG({ titel: "Zaun fehlt" }), NK1()],
      ["jumeau clos", MELDUNG(), { ...NK1(), abschluss: { am: "2026-10-30T10:00:00Z" } }],
      ["autre origine", MELDUNG({ herkunft: { art: "kontrolle", ref: null } }), NK1()],
    ]) {
      await setzen(db, K, [nk]);
      await maMeldet(fiche);
      expect((await stand()).map((n) => n.id), quoi).toEqual(["NK-1", "NK-20261030-0002"]);
    }
  });
  it("⑤ le double clic : même nom, même texte, déjà ajouté → rien de plus", async () => {
    await schalter(true);
    const deja = NK1(); deja.ergaenzungen.push({ von: "Anna Arndt", rolle: "mitarbeiter", am: "2026-10-30T08:30:00Z", beschreibung: "Absperrung fehlt", ref: null });
    await setzen(db, K, [deja]);
    await maMeldet(MELDUNG());
    expect(await stand()).toEqual([deja]);
  });
  it("⑥ une session Dispo n'est pas transformée (elle voit le jumeau, le client complète lui-même)", async () => {
    await schalter(true);
    await setzen(db, K, [NK1()]);
    const r = await als("dispo", async () => {
      const v = (await db.query("select version from public.app_state where key = $1", [K])).rows[0].version;
      return db.query("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version",
        [K, JSON.stringify([NK1(), MELDUNG({ erfasstVon: "Otto Ost", erfasstRolle: "einsatzleiter" })]), v]).then(() => "ok", (e) => e.code);
    });
    if (r === "ok") expect((await stand()).map((n) => n.id)).toEqual(["NK-1", "NK-20261030-0002"]);
    else expect(r, "un refus Dispo vient d'une autre garde, jamais de trg_14").toBe("42501");
    await schalter(false);
  });
});
