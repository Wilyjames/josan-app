// ============================================================
//  M9 · 29.11.2026 — LE RANG D'UNE NK NEUVE, CALCULÉ SUR LA PART DU
//  MITARBEITER, SE DOUBLE D'UNE SESSION À L'AUTRE. BANC DE CONSTAT (aucun
//  correctif dans cette branche ; les options : nkrang/optionen.md).
//
//  LE CALCUL (lib/audit/nichtkonformitaeten.js:536 et :590) :
//    alt = nurListe(await sGet(NK_KEY))
//    id  = `NK-${kennungsTag(am)}-${String(alt.length + 1).padStart(4, "0")}`
//  Le commentaire de :590 dit « le rang est global […] : aucune collision ».
//  C'est vrai pour une session Dispo, qui lit la ligne entière. FAUX pour une
//  session Mitarbeiter : depuis KV-DROITS A10 (20261108100300, kvEigen.js:46)
//  la ligne lui est cachée, `sGet` passe par la porte du magasin
//  (supabase.js:211-228) et rend SA part, `app_state_eigen_lesen` →
//  `app_state_ma_kvd_nk_sicht` (20261108100300:102, redéfinie en
//  20261113432270:244) : les écarts qu'il a saisis, ou qui lui demandent une
//  explication. `alt.length + 1` est donc SON compte + 1.
//
//  CE QUE FAIT LE SERVEUR DE LA NAISSANCE EN DOUBLE (le chemin RÉEL, joué ici
//  sur PGlite avec toutes les migrations) : `app_state_eigen_schreiben`
//  (20261029180600:852) fond la part par `app_state_ma_einblenden`
//  (greffe S-PAIE-06, 20261111420100:85) — un élément CACHÉ que la part
//  renvoie « avec la même id » prend la valeur renvoyée : la fiche neuve de B
//  vient À LA PLACE du dossier de A. Puis trg_15 juge (20261027035900:496,
//  règle MA de state:nichtkonformitaeten corrigée en 20261027050000:661) :
//  « fremder Eintrag wird nicht verändert » → 42501. La Meldung de B n'entre
//  PAS au registre. Sous le levier documenté `app_state_ma_schalter.scharf =
//  false` (20261027035900:49), elle passe — et le dossier de A disparaît.
//
//  LE CLIENT EST LE VRAI : `nichtkonformitaetenRepository.erfassen`. Seule la
//  porte du magasin pour NK_KEY est remplacée par la porte de PGlite, comme
//  supabase.js le fait pour une clé « à part » : lecture par
//  app_state_eigen_lesen (MA) ou la ligne (Dispo), écriture par
//  app_state_eigen_schreiben (MA) ou CAS REST (Dispo). Rien d'autre n'est
//  simulé.
//
//  Les instants sont des instants UTC fixes ; le jour est celui de Berlin
//  (kennungsTag) : stable sous TZ=UTC comme sous TZ=Europe/Berlin.
//  MONDE INVENTÉ (le décor de src/__tests__/w4/_ma-schreiben.js) : « Anna
//  Arndt », « Bert Brandt », une Einsatzleitung sans nom. Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from "vitest";

const S = vi.hoisted(() => ({ wer: null, lesen: null, schreiben: null, gesendet: [] }));
vi.mock("../../storage.js", async (orig) => {
  const echt = await orig();
  const K = "state:nichtkonformitaeten";
  return {
    ...echt,
    sGet: async (k, ...r) => (k === K && S.wer ? S.lesen() : echt.sGet(k, ...r)),
    sSet: async (k, v, ...r) => (k === K && S.wer ? S.schreiben(v) : echt.sSet(k, v, ...r)),
  };
});

import { baseAufbauen, setzen, lesen, eigenLesen, schreiben, U } from "../../../__tests__/w4/_ma-schreiben.js";
import { MEM, setDemo, sGet } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo, KV_NOTIF_V2_KEY } from "../../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as REG, NK_KEY } from "../nichtkonformitaeten.js";

let db;
const NAME = { anna: "Anna Arndt", bert: "Bert Brandt", dispo: "Einsatzleitung Ost" };
const ROLLE = { anna: "mitarbeiter", bert: "mitarbeiter", dispo: "einsatzleiter" };

async function alsMa(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], user_role: "mitarbeiter", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

/** La session de `wer` : son acteur (lib/verlauf.js) et SA porte du magasin pour NK_KEY. */
function sitzung(wer) {
  let version = null;
  setVerlaufAkteur({ name: NAME[wer], drole: ROLLE[wer] });
  S.wer = wer;
  if (ROLLE[wer] === "mitarbeiter") {
    // la ligne lui est cachée : il lit SA part et écrit sur elle (supabase.js:211-228, :355)
    S.lesen = async () => { const t = await eigenLesen(db, wer, NK_KEY); version = t ? t.version : null; return t ? t.value : null; };
    S.schreiben = async (v) => {
      S.gesendet.push({ wer, wert: structuredClone(v) });
      return alsMa(wer, async () => (await db.query("select public.app_state_eigen_schreiben($1, $2, $3) r", [NK_KEY, JSON.stringify(v), version])).rows[0].r);
    };
  } else {
    // la Dispo lit la ligne entière et écrit par CAS (src/supabase.js `set`)
    S.lesen = async () => { const t = await lesen(db, NK_KEY); return t ? t.value : null; };
    S.schreiben = async (v) => {
      S.gesendet.push({ wer, wert: structuredClone(v) });
      const r = await schreiben(db, wer, NK_KEY, v);
      if (!r.ok) throw Object.assign(new Error(r.message), { code: r.code });
      return r;
    };
  }
}

/** Le geste de l'écran « Abweichung melden » (MaAbweichungMelden.jsx) : la porte réelle. */
async function melden(wer, titel, jetzt, ziel = "BS-1") {
  sitzung(wer);
  try {
    return await REG.erfassen({ herkunft: "meldung", ziel: { art: "baustelle", id: ziel }, titel, beschreibung: titel, jetzt });
  } catch (e) {
    return { wurf: { code: e.code, message: String(e.message || e) } };
  }
}
/** L'id que la session a CALCULÉE (la fiche neuve de son dernier envoi), qu'il ait abouti ou non. */
const berechnet = (wer, titel) => {
  const s = S.gesendet.filter((x) => x.wer === wer).at(-1);
  const f = s && s.wert.find((n) => n && n.titel === titel);
  return f ? f.id : null;
};
const register = async () => (await lesen(db, NK_KEY)).value;
const part = async (wer) => ((await eigenLesen(db, wer, NK_KEY)) || { value: null }).value;

// 00:30 à Berlin le 29.11 (hiver) = 23:30Z le 28.11 ; 09:00 à Berlin = 08:00Z
const NACHT = "2026-11-28T23:30:00.000Z";
const MORGEN = "2026-11-29T08:00:00.000Z";
// 01:30 à Berlin le 15.07 (été) = 23:30Z le 14.07
const SOMMER_A = "2026-07-14T23:30:00.000Z";
const SOMMER_B = "2026-07-15T10:00:00.000Z";

beforeAll(async () => {
  db = await baseAufbauen();
  await db.query("update public.app_state_ma_schalter set scharf = true");
}, 300000);
beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  S.gesendet = [];
  await db.query("update public.app_state_ma_schalter set scharf = true");
  await db.query("update public.app_config set value = value - 'nk:zweite_meldung' where key = 'read_from'");
  await setzen(db, NK_KEY, []);
});
afterAll(async () => { S.wer = null; setVerlaufAkteur(null); setDemo(false); if (db) await db.close(); });

// ------------------------------------------------------------
describe("① le décor : la session Mitarbeiter ne lit que SA part du registre", () => {
  it("CONSTAT — après la Meldung de A, la part de B est vide ; celle de A porte sa NK", async () => {
    const a = await melden("anna", "Zaun offen", NACHT);
    expect(a.art, JSON.stringify(a)).toBe("erfasst");
    expect((await register()).map((n) => n.id)).toEqual(["NK-20261129-0001"]);
    expect((await part("anna")).map((n) => n.id)).toEqual(["NK-20261129-0001"]);
    expect(await part("bert"), "le dossier de A est caché à B").toEqual([]);
  });
});

// ------------------------------------------------------------
describe("② LA COLLISION : deux Mitarbeiter, le même jour de Berlin, le même id calculé", () => {
  it("CONSTAT (hiver, 00:30 et 09:00 à Berlin) — A et B calculent tous deux NK-20261129-0001", async () => {
    const a = await melden("anna", "Zaun offen", NACHT);
    expect(a.nichtkonformitaet.id).toBe("NK-20261129-0001");
    await melden("bert", "Licht aus", MORGEN);
    expect(berechnet("bert", "Licht aus"), "B ne voit aucun dossier : alt.length + 1 = 1").toBe("NK-20261129-0001");
  });
  it("CONSTAT (été, 01:30 à Berlin) — même collision le 15.07", async () => {
    await melden("anna", "Zaun offen", SOMMER_A);
    await melden("bert", "Licht aus", SOMMER_B);
    expect(berechnet("anna", "Zaun offen")).toBe("NK-20260715-0001");
    expect(berechnet("bert", "Licht aus")).toBe("NK-20260715-0001");
  });
  it("CONSTAT — le rang est « SON compte + 1 » : avec une NK chacun (jours différents), le lendemain les deux tirent -0002", async () => {
    await melden("anna", "Zaun offen", "2026-11-27T08:00:00.000Z");
    await melden("bert", "Licht aus", "2026-11-28T08:00:00.000Z");
    expect((await register()).map((n) => n.id)).toEqual(["NK-20261127-0001", "NK-20261128-0001"]);
    await melden("anna", "Tor klemmt", MORGEN);
    await melden("bert", "Kabel lose", MORGEN);
    expect(berechnet("anna", "Tor klemmt")).toBe("NK-20261129-0002");
    expect(berechnet("bert", "Kabel lose"), "le registre a 3 dossiers, B en voit 1").toBe("NK-20261129-0002");
  });
  it("CONSTAT — la collision touche aussi un dossier de la Dispo (qui, elle, voit tout)", async () => {
    await melden("bert", "Licht aus", "2026-11-28T08:00:00.000Z");      // NK-20261128-0001 (à B)
    const d = await melden("dispo", "Absperrung fehlt", MORGEN);
    expect(d.nichtkonformitaet.id, "la Dispo compte le registre entier").toBe("NK-20261129-0002");
    await melden("bert", "Kabel lose", MORGEN);
    expect(berechnet("bert", "Kabel lose"), "B compte SA part (1) + 1").toBe("NK-20261129-0002");
  });
});

// ------------------------------------------------------------
describe("③ CE QUE LE SERVEUR EN FAIT : la fusion de la part prend la naissance de B pour le dossier de A", () => {
  it("CONSTAT — 42501 « fremder Eintrag » : la Meldung de B est REFUSÉE et n'entre pas au registre", async () => {
    await melden("anna", "Zaun offen", NACHT);
    const vorher = await register();
    const b = await melden("bert", "Licht aus", MORGEN);
    expect(b.wurf && b.wurf.code, JSON.stringify(b)).toBe("42501");
    expect(b.wurf.message).toMatch(/Eintrag NK-20261129-0001: .*wird hier nicht verändert/);
    expect(await register(), "le registre est inchangé : la Meldung de B n'existe nulle part au serveur").toEqual(vorher);
    expect(await part("bert")).toEqual([]);
  });
  it("CONSTAT — même refus sous l'interrupteur G20 AN (read_from[\"nk:zweite_meldung\"]) : trg_14 ne voit pas une fiche « neuve »", async () => {
    await db.query(`insert into public.app_config (key, value) values ('read_from', '{"nk:zweite_meldung":"an"}')
                    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"nk:zweite_meldung":"an"}'`);
    await melden("anna", "Zaun offen", NACHT);
    const b = await melden("bert", "Licht aus", MORGEN);
    expect(b.wurf && b.wurf.code, JSON.stringify(b)).toBe("42501");
    expect((await register()).map((n) => [n.id, n.erfasstVon])).toEqual([["NK-20261129-0001", "Anna Arndt"]]);
  });
  it("CONSTAT — contre un dossier de la Dispo : même refus, la Meldung de B est perdue", async () => {
    await melden("bert", "Licht aus", "2026-11-28T08:00:00.000Z");
    await melden("dispo", "Absperrung fehlt", MORGEN);
    const b = await melden("bert", "Kabel lose", MORGEN);
    expect(b.wurf && b.wurf.code, JSON.stringify(b)).toBe("42501");
    expect((await register()).map((n) => n.titel)).toEqual(["Licht aus", "Absperrung fehlt"]);
  });
  it("CONSTAT — sous le levier documenté scharf = false (20261027035900:49), la naissance de B ÉCRASE le dossier de A", async () => {
    await melden("anna", "Zaun offen", NACHT);
    await db.query("update public.app_state_ma_schalter set scharf = false");
    const b = await melden("bert", "Licht aus", MORGEN);
    expect(b.art, JSON.stringify(b)).toBe("erfasst");
    const v = await register();
    expect(v.map((n) => [n.id, n.erfasstVon, n.titel]), "UNE entrée : celle de B, à la place de celle de A")
      .toEqual([["NK-20261129-0001", "Bert Brandt", "Licht aus"]]);
    expect(await part("anna"), "A ne voit plus son propre dossier").toEqual([]);
    // la cloche de B porte le même identifiant que celle de A (`nk:<id>:<profil>`) : elle la REMPLACE
    const glocken = ((await sGet(KV_NOTIF_V2_KEY, [])) || []).filter((n) => n && String(n.id).startsWith("nk:NK-20261129-0001:"));
    expect(glocken.length, "une cloche par profil, pas deux").toBe(new Set(glocken.map((n) => n.id)).size);
    expect(glocken.every((n) => /Licht aus/.test(n.text)), "le texte de A a disparu des cloches").toBe(true);
  });
});

// ------------------------------------------------------------
describe("④ LES LECTEURS DE L'ID, SI UN DOUBLON ENTRE AU REGISTRE (restauration `sicherung`, service, levier)", () => {
  const fiche = (wer, titel, sid) => ({ id: "NK-20261129-0001", sid, titel, erfasstVon: NAME[wer], erfasstRolle: "mitarbeiter",
    erfasstAm: MORGEN, herkunft: { art: "meldung", ref: null }, ziel: { art: "baustelle", id: "BS-1", bezeichnung: null },
    beschreibung: titel, bewertung: null, sofortmassnahme: null, ursache: null, massnahmen: [], wirksamkeit: null, abschluss: null });
  const ZWEI = () => [fiche("anna", "Zaun offen", "e1-aaaaaaaa-0000-4000-8000-000000000001"), fiche("bert", "Licht aus", "e1-bbbbbbbb-0000-4000-8000-000000000002")];

  it("CONSTAT — `aendern` (ici sofortmassnahme, l'Einsatzleitung) cherche par id et prend le PREMIER : le second dossier n'est pas atteignable", async () => {
    await setzen(db, NK_KEY, ZWEI());
    sitzung("dispo");
    // l'écran (NkRegister.jsx:593) passe `n.id` du dossier de B : c'est tout ce que la porte reçoit
    const r = await REG.sofortmassnahme({ id: "NK-20261129-0001", text: "Licht ersetzt", jetzt: MORGEN });
    expect(r.art, JSON.stringify(r)).toBe("sofortmassnahme");
    expect(r.nichtkonformitaet.titel, "le geste visait « Licht aus » ; il touche toujours le premier").toBe("Zaun offen");
    const v = await register();
    expect(v.map((n) => [n.titel, n.sofortmassnahme && n.sofortmassnahme.text])).toEqual([["Zaun offen", "Licht ersetzt"], ["Licht aus", null]]);
  });
  it("CONSTAT — le miroir qm_kv_eintraege (kv_spiegel_teile, distinct on id) FOND les deux en une ligne", async () => {
    await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"nichtkonformitaeten":"an"}')
                    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"nichtkonformitaeten":"an"}'`);
    await setzen(db, NK_KEY, ZWEI());
    const z = (await db.query("select eintrag_id, daten ->> 'titel' t from public.qm_kv_eintraege where quelle = $1 order by eintrag_id", [NK_KEY])).rows;
    expect(z, "deux dossiers au registre, une seule ligne au miroir").toEqual([{ eintrag_id: "NK-20261129-0001", t: "Zaun offen" }]);
    await db.query("update public.app_config set value = value - 'nichtkonformitaeten' where key = 'kv_spiegel'");
  });
});

// ------------------------------------------------------------
describe("④bis LE RELEVÉ POUR UN NUMÉRO SERVEUR (nummer_ziehen, 20261111107000)", () => {
  it("CONSTAT — aucun domaine « nichtkonformitaet » ; et le MA n'a pas app_state_schreibbar(NK_KEY), que nummer_ziehen exige", async () => {
    await db.query(`insert into public.app_config (key, value) values ('read_from', '{"nummern_server":"ein"}')
                    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"nummern_server":"ein"}'`);
    const domaenen = (await db.query("select domaene from public.nummern_domaenen order by domaene")).rows.map((r) => r.domaene);
    expect(domaenen).not.toContain("nichtkonformitaet");
    const r = await alsMa("bert", async () => (await db.query("select public.nummer_ziehen('nichtkonformitaet', '', 0, 'nk-probe-0001') r")).rows[0].r);
    expect(r).toEqual({ ok: false, grund: "unbekannt" });
    const ma = await alsMa("bert", async () => (await db.query("select public.app_state_schreibbar($1) s", [NK_KEY])).rows[0].s);
    expect(ma, "le MA écrit NK_KEY par sa part (trg_15), pas par la matrice : la garde générique de nummer_ziehen le refuserait (42501)").toBe(false);
    await db.query("update public.app_config set value = value - 'nummern_server' where key = 'read_from'");
  });
});

// ------------------------------------------------------------
describe("⑤ ATTENDU", () => {
  it.fails("ATTENDU — deux sessions Mitarbeiter n'obtiennent jamais le même id NK", async () => {
    await melden("anna", "Zaun offen", NACHT);
    const b = await melden("bert", "Licht aus", MORGEN);
    expect(berechnet("bert", "Licht aus")).not.toBe(berechnet("anna", "Zaun offen"));
    expect(b.art, JSON.stringify(b)).toBe("erfasst");
    expect(new Set((await register()).map((n) => n.id)).size).toBe(2);
  });
});
