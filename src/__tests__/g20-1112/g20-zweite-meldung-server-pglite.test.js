// ============================================================
//  G20 · 12.11.2026 (M1.ba-15) — LA SECONDE MELDUNG DU MITARBEITER COMPLÈTE LE DOSSIER OUVERT, AU SERVEUR
//  (migration 20261113432270, trg_14_nk_zweite_meldung ; décision du propriétaire, choix A).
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
const MIG = "20261113432270_g20_nk_zweite_meldung_ergaenzt.sql";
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
    expect(v[0].ergaenzungen.at(-1)).toEqual({ von: "Anna Arndt", rolle: "mitarbeiter", am: "2026-10-30T09:00:00Z", beschreibung: "Absperrung fehlt", ref: null, sid: "s-anna-1", meldung: MELDUNG() });
    const { ergaenzungen, ...rest } = v[0]; const { ergaenzungen: alt, ...restAlt } = NK1();
    expect(rest, "le reste du dossier d'autrui est intact").toEqual(restAlt);
    expect(ergaenzungen.slice(0, alt.length), "les Ergänzungen d'avant, intactes").toEqual(alt);
  });
  it("③ CONFIDENTIALITÉ : la part du MA ne porte que SA Meldung ; la réponse de la porte ne dit que { version }", async () => {
    await schalter(true);
    await setzen(db, K, [NK1()]);
    const r = await maMeldet(MELDUNG());
    expect(Object.keys(r).sort(), JSON.stringify(r)).toEqual(["version"]);
    expect(JSON.stringify(r)).not.toMatch(/NK-1|Lili|Otto|Kabel/);
    const teil = JSON.stringify((await eigenLesen(db, "anna", K)).value);
    expect(teil, "le MA ne lit rien du dossier d'autrui").not.toMatch(/NK-1"|Lili|Otto|Kabel liegt|auch am Tor/);
    expect(JSON.parse(teil), "il ne lit que SA Meldung, telle qu'il l'a écrite").toEqual([MELDUNG()]);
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
  it("⑤ le double clic : sa Meldung déjà rangée (même nom, même texte) → rien de plus, et il la voit une fois", async () => {
    await schalter(true);
    await setzen(db, K, [NK1()]);
    await maMeldet(MELDUNG());
    const einmal = await stand();
    await maMeldet(MELDUNG({ id: "NK-20261030-0003", sid: "s-anna-2", erfasstAm: "2026-10-30T09:01:00Z" }));
    expect(await stand()).toEqual(einmal);
    expect((await eigenLesen(db, "anna", K)).value).toEqual([MELDUNG()]);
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

  // ---- M2 15:05Z (…el4k) : la projection de SES Meldungen rangées, sans oracle --------------------
  /** Un monde : la valeur de départ, la Meldung du MA ; rend la réponse (relative) et sa part. */
  async function welt(start, fiche = MELDUNG()) {
    await setzen(db, K, start);
    const vor = (await lesen(db, K)).version;
    const r = await maMeldet(fiche);
    return { antwort: JSON.stringify({ ...r, version: Number(r.version) - vor }), teil: JSON.stringify((await eigenLesen(db, "anna", K)).value) };
  }
  const ANDERS = () => ({ ...NK1(), titel: "Licht defekt" });
  const EIGEN0 = () => MELDUNG({ id: "NK-20261029-0001", sid: "s-anna-0", titel: "Zaun fehlt", erfasstAm: "2026-10-29T09:00:00Z", beschreibung: "Zaun weg" });
  it("⑦ PAS D'ORACLE : « neuf » et « complété » donnent la même réponse et la même part, octet pour octet", async () => {
    await schalter(true);
    const neu = await welt([ANDERS()]);
    const erg = await welt([NK1()]);
    expect(erg.antwort).toBe(neu.antwort);
    expect(erg.teil).toBe(neu.teil);
    // avec une fiche à lui écrite APRÈS le dossier d'autrui : même ordre dans les deux mondes
    const neu2 = await welt([ANDERS(), EIGEN0()]);
    const erg2 = await welt([NK1(), EIGEN0()]);
    expect(erg2.teil).toBe(neu2.teil);
    expect(erg2.antwort).toBe(neu2.antwort);
  });
  // décision du propriétaire 16:05Z (…3654), option (a) : la suite donnée par le bureau (bewertung, ursache, abschluss)
  const bureau = (v) => v.map((d) => ({ ...d, bewertung: "hoch", ursache: "Absperrung vergessen", abschluss: { am: "2026-11-01", von: "Otto Ost" } }));
  async function weltBehandelt(start) {
    await welt(start);
    await setzen(db, K, bureau(await stand()));
    return JSON.stringify((await eigenLesen(db, "anna", K)).value);
  }
  it("⑦bis PAS D'ORACLE DIFFÉRÉ : après le traitement du bureau, « neuf » et « complété » donnent la même part, octet pour octet", async () => {
    await schalter(true);
    const neu = await weltBehandelt([ANDERS()]);
    const erg = await weltBehandelt([NK1()]);
    expect(erg).toBe(neu);
    expect(JSON.parse(erg)[0]).toMatchObject({ bewertung: "hoch", ursache: "Absperrung vergessen", abschluss: { am: "2026-11-01", von: "Otto Ost" } });
    expect(await weltBehandelt([NK1(), EIGEN0()])).toBe(await weltBehandelt([ANDERS(), EIGEN0()]));
  });
  it("⑮ du dossier d'autrui, il ne voit QUE bewertung, ursache, abschluss : jamais les massnahmen, ni contenu, ni auteur, ni id", async () => {
    await schalter(true);
    await setzen(db, K, [NK1()]);
    await maMeldet(MELDUNG());
    const v = await stand();
    v[0] = { ...v[0], bewertung: "mittel", ursache: "Kabelbinder fehlte", abschluss: null,
      massnahmen: [{ id: "NK-1-M01", text: "Lili Lang einweisen", verantwortlich: "Lili Lang", frist: "2026-11-05" }],
      sofortmassnahme: "Bereich gesperrt", wirksamkeit: { ok: true }, geheim: "nur Büro" };
    await setzen(db, K, v);
    const teil = (await eigenLesen(db, "anna", K)).value;
    expect(teil).toEqual([{ ...MELDUNG(), bewertung: "mittel", ursache: "Kabelbinder fehlte", abschluss: null }]);
    expect(JSON.stringify(teil)).not.toMatch(/NK-1|Lili|Otto|einweisen|Bereich gesperrt|nur Büro|Kabel liegt|auch am Tor|wirksamkeit/);
    expect(teil[0].massnahmen, "les massnahmen ne sont JAMAIS montrées").toEqual([]);
  });
  // ---- Train 37 (M1.ba-20, 13.11.2026) : L'ÉCART DÉCLARÉ — verdict de M2 (…kfv4 §3, option (i)) ---------------
  // « Monde neuf, le MA auteur voit ses massnahmen ; monde complété, jamais. Aucun droit retiré. »
  // ⑦/⑦bis tiennent « pas d'oracle » tant que le bureau n'écrit pas de massnahmen ; ce banc fige l'écart quand il en écrit.
  it("⑯ ÉCART DÉCLARÉ : massnahmen écrites par le bureau — monde neuf, il voit celles de SON dossier ; monde complété, jamais", async () => {
    await schalter(true);
    const M = [{ id: "M01", text: "Absperrung stellen", verantwortlich: "Otto Ost", frist: "2026-11-05" }];
    const mitMassnahmen = async (start) => {
      await welt(start);
      await setzen(db, K, (await stand()).map((d) => ({ ...d, massnahmen: M })));
      return (await eigenLesen(db, "anna", K)).value;
    };
    const neu = await mitMassnahmen([ANDERS()]);
    expect(neu.length).toBe(1);
    expect(neu[0].massnahmen, "monde neuf : son propre dossier, massnahmen comprises (aucun droit retiré)").toEqual(M);
    const erg = await mitMassnahmen([NK1()]);
    expect(erg.length).toBe(1);
    expect(erg[0].massnahmen, "monde complété : JAMAIS les massnahmen du dossier qui porte sa Meldung").toEqual([]);
    expect(JSON.stringify(erg)).not.toMatch(/Absperrung stellen|M01/);
    await schalter(false);
  });
  it("⑧ titre normalisé (bords, casse, espaces multiples) : trois variantes complètent le même dossier", async () => {
    await schalter(true);
    for (const t of ["  kabel   OFFEN ", "Kabel\toffen", "KABEL OFFEN"]) {
      await setzen(db, K, [NK1()]);
      await maMeldet(MELDUNG({ titel: t }));
      expect((await stand()).map((n) => n.id), JSON.stringify(t)).toEqual(["NK-1"]);
      expect((await eigenLesen(db, "anna", K)).value, "il voit SON titre exact").toEqual([MELDUNG({ titel: t })]);
    }
  });
  it("⑨ l'écho : sa part (avec sa Meldung rangée) renvoyée telle quelle → aucun dossier neuf, même jumeau clos entre-temps", async () => {
    await schalter(true);
    await setzen(db, K, [NK1()]);
    await maMeldet(MELDUNG());
    await maMeldet(EIGEN0());
    expect((await stand()).map((n) => n.id)).toEqual(["NK-1", "NK-20261029-0001"]);
    const v = await stand(); v[0] = { ...v[0], abschluss: { am: "2026-10-31T10:00:00Z" } };
    await setzen(db, K, v);
    const teil = (await eigenLesen(db, "anna", K)).value;
    expect(teil.map((n) => n.id), "dossier clos : SON texte").toEqual(["NK-20261029-0001", "NK-20261030-0002"]);
    expect(teil[1].abschluss, "décision du propriétaire (a), 16:05Z : il voit la suite donnée (abschluss)").toEqual({ am: "2026-10-31T10:00:00Z" });
    await maMeldet(MELDUNG({ id: "NK-20261031-0003", sid: "s-anna-3", titel: "Tor offen", erfasstAm: "2026-10-31T11:00:00Z" }));
    expect((await stand()).map((n) => n.id)).toEqual(["NK-1", "NK-20261029-0001", "NK-20261031-0003"]);
  });
  it("⑩ il complète SA Meldung rangée (le chemin « ergänzt » du client sur sa propre fiche) : comme dans le monde « neuf »", async () => {
    await schalter(true);
    const zu = { sid: "s-anna-9", von: "Anna Arndt", rolle: "mitarbeiter", am: "2026-10-30T10:00:00Z", beschreibung: "jetzt auch Zaun", ref: null };
    const teilNach = async (start) => {
      await setzen(db, K, start);
      await maMeldet(MELDUNG());
      const vor = await eigenLesen(db, "anna", K);
      await als("anna", () => db.query("select public.app_state_eigen_schreiben($1, $2, $3)",
        [K, JSON.stringify(vor.value.map((n) => (n.sid === "s-anna-1" ? { ...n, ergaenzungen: [...(n.ergaenzungen || []), zu] } : n))), vor.version]));
      return JSON.stringify((await eigenLesen(db, "anna", K)).value);
    };
    const neu = await teilNach([ANDERS()]);
    const erg = await teilNach([NK1()]);
    expect(erg).toBe(neu);
    expect((await stand()).map((n) => n.id), "toujours un seul dossier").toEqual(["NK-1"]);
    expect(JSON.parse(erg)[0].ergaenzungen).toEqual([zu]);
  });
  it("⑪ retour AUS : sa part redevient celle d'aujourd'hui ; l'écho de son ancienne part ne crée AUCUN dossier", async () => {
    await schalter(true);
    await setzen(db, K, [NK1()]);
    await maMeldet(MELDUNG());
    const alt = await eigenLesen(db, "anna", K);
    await schalter(false);
    expect((await eigenLesen(db, "anna", K)).value, "AUS : comme la prod").toEqual([]);
    const ids = (await stand()).map((n) => n.id);
    const ver = (await lesen(db, K)).version;
    await als("anna", () => db.query("select public.app_state_eigen_schreiben($1, $2, $3)",
      [K, JSON.stringify([...alt.value, EIGEN0()]), ver]));
    expect((await stand()).map((n) => n.id)).toEqual([...ids, "NK-20261029-0001"]);
  });
  it("⑫ AUS témoin du retrait : une fiche neuve qui porte par hasard le même id (autre sid) n'est PAS retirée", async () => {
    await schalter(true);
    await setzen(db, K, [NK1()]);
    await maMeldet(MELDUNG());
    await schalter(false);
    await maMeldet(MELDUNG({ sid: "s-anna-autre", titel: "Licht defekt" }));
    expect((await stand()).map((n) => n.id)).toEqual(["NK-1", "NK-20261030-0002"]);
  });
  it("⑬ l'écho n'est retiré que pour SA Meldung : un autre MA qui reprendrait id + sid d'Anna garde sa fiche (pas d'oracle d'existence)", async () => {
    await schalter(true);
    await setzen(db, K, [NK1()]);
    await maMeldet(MELDUNG());
    await schalter(false);
    const vor = await eigenLesen(db, "bert", K);
    const fremd = MELDUNG({ titel: "Licht defekt", erfasstVon: "Bert Brandt", beschreibung: "Lampe aus" });
    await als("bert", () => db.query("select public.app_state_eigen_schreiben($1, $2, $3)",
      [K, JSON.stringify([...(vor ? vor.value : []), fremd]), vor ? vor.version : null]));
    expect((await stand()).map((n) => [n.id, n.erfasstVon])).toEqual([["NK-1", "Lili Lang"], ["NK-20261030-0002", "Bert Brandt"]]);
  });
  it("⑭ trg_14 filtre la clé dans son WHEN (state:nichtkonformitaeten et demo:) : les autres écritures ne l'appellent pas", async () => {
    const r = (await db.query("select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_14_nk_zweite_meldung' and tgrelid = 'public.app_state'::regclass")).rows;
    expect(r.length, "le déclencheur existe (rouge sans la migration)").toBe(1);
    expect(r[0].d).toMatch(/new\.key = ANY \(ARRAY\['state:nichtkonformitaeten'::text, 'demo:state:nichtkonformitaeten'::text\]\)/);
  });
  it("⑰ nk_titel_norm (fonction NEUVE) : anon ne l'appelle pas — APPEL RÉEL → 42501 (verdict A.mig …ehk9, règle du 12.11 17:45Z)", async () => {
    let code = null;
    await db.exec("set role anon");
    try { await db.query("select public.nk_titel_norm('  Kabel  offen ')"); code = "aucun refus"; }
    catch (e) { code = e.code; }
    finally { await db.exec("reset role"); }
    expect(code, "anon appelle nk_titel_norm : il faut revoke execute … from public, anon").toBe("42501");
    // le déclencheur (security definer) l'appelle toujours : le chemin du MA reste vert (② et ⑧).
  });
});
