// ============================================================
//  M9 · 29.11.2026 — LE RANG D'UNE NK NEUVE, CALCULÉ SUR LA PART DU
//  MITARBEITER, SE DOUBLE D'UNE SESSION À L'AUTRE. Banc de constat de la
//  branche m9/nk-rang-mitarbeiter (90251d46a2), devenu le banc du correctif
//  (A) sur m9/nk-rang-suffix : lue « à part » (window.storage.alsTeilGelesen,
//  supabase.js:224), la NK neuve prend `~<8 de la sid>` (convention LOT C,
//  idsEntkollidieren, lib/elementSid.js:165) ; la Dispo garde NK-AAAAMMJJ-NNNN.
//  Le RANG reste « SON compte + 1 » (les CONSTAT qui le mesurent restent) ;
//  l'ID ne collisionne plus (les CONSTAT du défaut sont devenus des ATTENDU).
//
//  LE CALCUL (lib/audit/nichtkonformitaeten.js:536 et :590) :
//    alt = nurListe(await sGet(NK_KEY))
//    id  = `NK-${kennungsTag(am)}-${String(alt.length + 1).padStart(4, "0")}`
//  Le commentaire de :590 disait « le rang est global […] : aucune collision ».
//  C'est vrai pour une session Dispo, qui lit la ligne entière. FAUX pour une
//  session Mitarbeiter : depuis KV-DROITS A10 (20261108100300, kvEigen.js:46)
//  la ligne lui est cachée, `sGet` passe par la porte du magasin
//  (supabase.js:211-228) et rend SA part, `app_state_eigen_lesen` →
//  `app_state_ma_kvd_nk_sicht` (20261108100300:102, redéfinie en
//  20261113432270:244) : les écarts qu'il a saisis, ou qui lui demandent une
//  explication. `alt.length + 1` est donc SON compte + 1.
//
//  CE QUE FAISAIT LE SERVEUR DE LA NAISSANCE EN DOUBLE (le chemin RÉEL, joué
//  ici sur PGlite avec toutes les migrations) : `app_state_eigen_schreiben`
//  (20261029180600:852) fond la part par `app_state_ma_einblenden`
//  (greffe S-PAIE-06, 20261111420100:85) — un élément CACHÉ que la part
//  renvoie « avec la même id » prend la valeur renvoyée : la fiche neuve de B
//  venait À LA PLACE du dossier de A. Puis trg_15 juge (20261027035900:496,
//  règle MA de state:nichtkonformitaeten corrigée en 20261027050000:661) :
//  « fremder Eintrag wird nicht verändert » → 42501. Sous le levier documenté
//  `app_state_ma_schalter.scharf = false` (20261027035900:49), elle passait —
//  et le dossier de A disparaissait. Avec le suffixe, l'id de B n'est l'id
//  d'aucun dossier caché : einblenden n'a rien à remplacer.
//
//  LE CLIENT EST LE VRAI : `nichtkonformitaetenRepository.erfassen`. Seule la
//  porte du magasin pour NK_KEY est remplacée par la porte de PGlite, comme
//  supabase.js le fait pour une clé « à part » : lecture par
//  app_state_eigen_lesen (MA) ou la ligne (Dispo), écriture par
//  app_state_eigen_schreiben (MA) ou CAS REST (Dispo). La mémoire « lue en
//  part » de cette porte (`alsTeilGelesen`) est tenue comme supabase.js:214 :
//  vraie après une part lue, fausse pour la Dispo. Rien d'autre n'est simulé.
//
//  Les instants sont des instants UTC fixes ; le jour est celui de Berlin
//  (kennungsTag) : stable sous TZ=UTC comme sous TZ=Europe/Berlin.
//  MONDE INVENTÉ (le décor de src/__tests__/w4/_ma-schreiben.js) : « Anna
//  Arndt », « Bert Brandt », une Einsatzleitung sans nom. Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeAll, beforeEach, afterAll, afterEach, vi } from "vitest";

const S = vi.hoisted(() => ({ wer: null, lesen: null, schreiben: null, gesendet: [], teil: false, spur: [] }));
vi.mock("../../storage.js", async (orig) => {
  const echt = await orig();
  const K = "state:nichtkonformitaeten";
  return {
    ...echt,
    sGet: async (k, ...r) => (k === K && S.wer ? S.lesen() : echt.sGet(k, ...r)),
    sSet: async (k, v, ...r) => (k === K && S.wer ? S.schreiben(v) : echt.sSet(k, v, ...r)),
  };
});
// le Verlauf : le vrai `logEreignis`, dont on garde une copie de l'entrée (le `ref`)
vi.mock("../../verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, logEreignis: (e, ...r) => { S.spur.push(structuredClone(e)); return echt.logEreignis(e, ...r); } };
});

import { baseAufbauen, setzen, lesen, eigenLesen, schreiben, U } from "../../../__tests__/w4/_ma-schreiben.js";
import { MEM, setDemo, sGet, dreiWegeZusammenfuehren, zeilenVereinigen } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo, KV_NOTIF_V2_KEY } from "../../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as REG, NK_KEY } from "../nichtkonformitaeten.js";
import { idsEntkollidieren, ELEMENT_SID_PRAEFIX } from "../../elementSid.js";

let db;
const FENSTER = globalThis.window;
const NAME = { anna: "Anna Arndt", bert: "Bert Brandt", dispo: "Einsatzleitung Ost" };
const ROLLE = { anna: "mitarbeiter", bert: "mitarbeiter", dispo: "einsatzleiter" };
/** La convention LOT C (elementSid.js:183-184) : la sid sans préfixe ni tirets, 8 premiers caractères. */
const SID8 = (sid) => String(sid).slice(ELEMENT_SID_PRAEFIX.length).replace(/-/g, "").slice(0, 8);
const SUFFIXIERT = /^NK-\d{8}-\d{4}~[0-9a-z]{8}$/;
const DISPO_FORM = /^NK-\d{8}-\d{4}$/;
const rang = (id) => String(id).split("~")[0];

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
  S.teil = false;   // la mémoire « lue en part » de la porte (supabase.js:202, :214, :224), par session
  globalThis.window = { storage: { alsTeilGelesen: (k) => k === NK_KEY && S.teil === true } };
  if (ROLLE[wer] === "mitarbeiter") {
    // la ligne lui est cachée : il lit SA part et écrit sur elle (supabase.js:211-228, :355)
    S.lesen = async () => { const t = await eigenLesen(db, wer, NK_KEY); version = t ? t.version : null; S.teil = !!t; return t ? t.value : null; };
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
const imRegister = async (titel) => (await register()).find((n) => n.titel === titel);
const glocken = async () => ((await sGet(KV_NOTIF_V2_KEY, [])) || []).filter((n) => n && /^nk:NK-/.test(String(n.id)));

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
  S.gesendet = []; S.spur = [];
  await db.query("update public.app_state_ma_schalter set scharf = true");
  await db.query("update public.app_config set value = value - 'nk:zweite_meldung' where key = 'read_from'");
  await setzen(db, NK_KEY, []);
});
afterAll(async () => { S.wer = null; setVerlaufAkteur(null); setDemo(false); globalThis.window = FENSTER; if (db) await db.close(); });

// ------------------------------------------------------------
describe("① le décor : la session Mitarbeiter ne lit que SA part du registre", () => {
  it("CONSTAT — après la Meldung de A, la part de B est vide ; celle de A porte sa NK", async () => {
    const a = await melden("anna", "Zaun offen", NACHT);
    expect(a.art, JSON.stringify(a)).toBe("erfasst");
    const id = a.nichtkonformitaet.id;
    expect(rang(id), "le rang : SON compte + 1, au jour de Berlin").toBe("NK-20261129-0001");
    expect((await register()).map((n) => n.id)).toEqual([id]);
    expect((await part("anna")).map((n) => n.id)).toEqual([id]);
    expect(await part("bert"), "le dossier de A est caché à B").toEqual([]);
  });
});

// ------------------------------------------------------------
describe("② deux Mitarbeiter, le même jour de Berlin : le RANG se double, l'ID non", () => {
  it("CONSTAT (hiver, 00:30 et 09:00 à Berlin) — A et B tirent tous deux le rang NK-20261129-0001 ; ATTENDU — les ids diffèrent par le suffixe de leur sid", async () => {
    const a = await melden("anna", "Zaun offen", NACHT);
    expect(rang(a.nichtkonformitaet.id)).toBe("NK-20261129-0001");
    await melden("bert", "Licht aus", MORGEN);
    const idA = berechnet("anna", "Zaun offen"), idB = berechnet("bert", "Licht aus");
    expect(rang(idB), "B ne voit aucun dossier : alt.length + 1 = 1").toBe("NK-20261129-0001");
    expect(idA).toMatch(SUFFIXIERT);
    expect(idB).toMatch(SUFFIXIERT);
    expect(idB).not.toBe(idA);
    const fB = await imRegister("Licht aus");
    expect(idB, "le suffixe = la convention LOT C sur la sid née avec la fiche").toBe(`NK-20261129-0001~${SID8(fB.sid)}`);
  });
  it("CONSTAT (été, 01:30 à Berlin) — même rang le 15.07 ; ATTENDU — deux ids", async () => {
    await melden("anna", "Zaun offen", SOMMER_A);
    await melden("bert", "Licht aus", SOMMER_B);
    expect(rang(berechnet("anna", "Zaun offen"))).toBe("NK-20260715-0001");
    expect(rang(berechnet("bert", "Licht aus"))).toBe("NK-20260715-0001");
    expect(berechnet("bert", "Licht aus")).not.toBe(berechnet("anna", "Zaun offen"));
  });
  it("CONSTAT — le rang est « SON compte + 1 » : avec une NK chacun (jours différents), le lendemain les deux tirent -0002 ; ATTENDU — deux ids", async () => {
    await melden("anna", "Zaun offen", "2026-11-27T08:00:00.000Z");
    await melden("bert", "Licht aus", "2026-11-28T08:00:00.000Z");
    expect((await register()).map((n) => rang(n.id))).toEqual(["NK-20261127-0001", "NK-20261128-0001"]);
    await melden("anna", "Tor klemmt", MORGEN);
    await melden("bert", "Kabel lose", MORGEN);
    expect(rang(berechnet("anna", "Tor klemmt"))).toBe("NK-20261129-0002");
    expect(rang(berechnet("bert", "Kabel lose")), "le registre a 3 dossiers, B en voit 1").toBe("NK-20261129-0002");
    expect(berechnet("bert", "Kabel lose")).not.toBe(berechnet("anna", "Tor klemmt"));
    expect(new Set((await register()).map((n) => n.id)).size).toBe(4);
  });
  it("CONSTAT — le rang de B rejoint celui d'un dossier de la Dispo (qui, elle, voit tout) ; ATTENDU — l'id non", async () => {
    await melden("bert", "Licht aus", "2026-11-28T08:00:00.000Z");      // NK-20261128-0001~… (à B)
    const d = await melden("dispo", "Absperrung fehlt", MORGEN);
    expect(d.nichtkonformitaet.id, "la Dispo compte le registre entier, sans suffixe").toBe("NK-20261129-0002");
    await melden("bert", "Kabel lose", MORGEN);
    expect(rang(berechnet("bert", "Kabel lose")), "B compte SA part (1) + 1").toBe("NK-20261129-0002");
    expect(berechnet("bert", "Kabel lose")).toMatch(SUFFIXIERT);
  });
});

// ------------------------------------------------------------
describe("③ CE QUE LE SERVEUR EN FAIT : la Meldung de B est un dossier de plus, celui de A reste", () => {
  it("ATTENDU — pas de 42501 : la Meldung de B est ACCEPTÉE et entre au registre, le dossier de A inchangé", async () => {
    await melden("anna", "Zaun offen", NACHT);
    const vorher = await register();
    const b = await melden("bert", "Licht aus", MORGEN);
    expect(b.wurf, JSON.stringify(b)).toBeUndefined();
    expect(b.art).toBe("erfasst");
    const v = await register();
    expect(v.length).toBe(2);
    expect(v[0], "le dossier de A, octet pour octet").toEqual(vorher[0]);
    expect(v[1].id).toBe(b.nichtkonformitaet.id);
    expect((await part("bert")).map((n) => n.id)).toEqual([b.nichtkonformitaet.id]);
    expect((await part("anna")).map((n) => n.id)).toEqual([vorher[0].id]);
  });
  it("ATTENDU — même acceptation sous l'interrupteur G20 AN (read_from[\"nk:zweite_meldung\"])", async () => {
    await db.query(`insert into public.app_config (key, value) values ('read_from', '{"nk:zweite_meldung":"an"}')
                    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"nk:zweite_meldung":"an"}'`);
    const a = await melden("anna", "Zaun offen", NACHT);
    const b = await melden("bert", "Licht aus", MORGEN);
    expect(b.wurf, JSON.stringify(b)).toBeUndefined();
    expect((await register()).map((n) => [n.id, n.erfasstVon])).toEqual([[a.nichtkonformitaet.id, "Anna Arndt"], [b.nichtkonformitaet.id, "Bert Brandt"]]);
  });
  it("ATTENDU — contre un dossier de la Dispo au même rang : acceptée, rien n'est perdu", async () => {
    await melden("bert", "Licht aus", "2026-11-28T08:00:00.000Z");
    await melden("dispo", "Absperrung fehlt", MORGEN);
    const b = await melden("bert", "Kabel lose", MORGEN);
    expect(b.wurf, JSON.stringify(b)).toBeUndefined();
    expect((await register()).map((n) => n.titel)).toEqual(["Licht aus", "Absperrung fehlt", "Kabel lose"]);
    expect((await imRegister("Absperrung fehlt")).id).toBe("NK-20261129-0002");
  });
  it("ATTENDU — sous le levier documenté scharf = false (20261027035900:49), le dossier de A reste intact, et sa cloche aussi", async () => {
    const a = await melden("anna", "Zaun offen", NACHT);
    const vorher = await register();
    await db.query("update public.app_state_ma_schalter set scharf = false");
    const b = await melden("bert", "Licht aus", MORGEN);
    expect(b.art, JSON.stringify(b)).toBe("erfasst");
    const v = await register();
    expect(v.map((n) => [n.id, n.erfasstVon, n.titel]), "DEUX entrées : celle de A à sa place, celle de B à la suite")
      .toEqual([[a.nichtkonformitaet.id, "Anna Arndt", "Zaun offen"], [b.nichtkonformitaet.id, "Bert Brandt", "Licht aus"]]);
    expect(v[0]).toEqual(vorher[0]);
    expect((await part("anna")).map((n) => n.id), "A voit toujours son propre dossier").toEqual([a.nichtkonformitaet.id]);
    // les cloches `nk:<id>:<profil>` : celles de A gardent son texte, celles de B sont à part
    const g = await glocken();
    const vonA = g.filter((n) => n.id.startsWith(`nk:${a.nichtkonformitaet.id}:`));
    const vonB = g.filter((n) => n.id.startsWith(`nk:${b.nichtkonformitaet.id}:`));
    expect(vonA.length).toBeGreaterThan(0);
    expect(vonB.length).toBe(vonA.length);
    expect(vonA.every((n) => /Zaun offen/.test(n.text)), "le texte de A est resté").toBe(true);
    expect(vonB.every((n) => /Licht aus/.test(n.text))).toBe(true);
  });
});

// ------------------------------------------------------------
describe("④ LES LECTEURS DE L'ID, SI UN DOUBLON ENTRE QUAND MÊME AU REGISTRE (restauration `sicherung`, service, levier, PWA ancienne) — inchangé par le suffixe", () => {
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
  it("ATTENDU — deux sessions Mitarbeiter n'obtiennent jamais le même id NK", async () => {
    await melden("anna", "Zaun offen", NACHT);
    const b = await melden("bert", "Licht aus", MORGEN);
    expect(berechnet("bert", "Licht aus")).not.toBe(berechnet("anna", "Zaun offen"));
    expect(b.art, JSON.stringify(b)).toBe("erfasst");
    expect(new Set((await register()).map((n) => n.id)).size).toBe(2);
  });

  it("ATTENDU — la Dispo (lecture complète) garde EXACTEMENT NK-AAAAMMJJ-NNNN, sans suffixe", async () => {
    const d1 = await melden("dispo", "Absperrung fehlt", NACHT);
    expect(d1.nichtkonformitaet.id).toBe("NK-20261129-0001");
    await melden("anna", "Zaun offen", MORGEN);
    const d2 = await melden("dispo", "Schild fehlt", MORGEN);
    expect(d2.nichtkonformitaet.id, "elle compte les 2 du registre").toBe("NK-20261129-0003");
    expect(d2.nichtkonformitaet.id).toMatch(DISPO_FORM);
    expect(d2.nichtkonformitaet.id).not.toContain("~");
  });

  it("ATTENDU — 2 Mitarbeiter et la Dispo le même jour : 3 ids distincts, les 3 acceptés par le serveur", async () => {
    const a = await melden("anna", "Zaun offen", NACHT);
    const b = await melden("bert", "Licht aus", MORGEN);
    const d = await melden("dispo", "Absperrung fehlt", MORGEN);
    for (const x of [a, b, d]) { expect(x.wurf, JSON.stringify(x)).toBeUndefined(); expect(x.art).toBe("erfasst"); }
    expect(a.nichtkonformitaet.id).toMatch(SUFFIXIERT);
    expect(b.nichtkonformitaet.id).toMatch(SUFFIXIERT);
    expect(d.nichtkonformitaet.id).toBe("NK-20261129-0003");
    const ids = (await register()).map((n) => n.id);
    expect(ids).toEqual([a.nichtkonformitaet.id, b.nichtkonformitaet.id, d.nichtkonformitaet.id]);
    expect(new Set(ids).size).toBe(3);
  });

  it("ATTENDU — `aendern` (l.1073, find par id) sur la NK suffixée touche la bonne NK ; les ids dérivés (-M01, -E01) la composent telle quelle", async () => {
    const a = await melden("anna", "Zaun offen", NACHT);
    const b = await melden("bert", "Licht aus", MORGEN);
    const idB = b.nichtkonformitaet.id;
    sitzung("dispo");
    const r = await REG.sofortmassnahme({ id: idB, text: "Licht ersetzt", jetzt: MORGEN });
    expect(r.art, JSON.stringify(r)).toBe("sofortmassnahme");
    expect(r.nichtkonformitaet.titel).toBe("Licht aus");
    expect((await register()).map((n) => [n.id, n.sofortmassnahme && n.sofortmassnahme.text]))
      .toEqual([[a.nichtkonformitaet.id, null], [idB, "Licht ersetzt"]]);
    sitzung("dispo");
    const m = await REG.massnahmeHinzufuegen({ id: idB, text: "Leuchte tauschen", verantwortlich: "Einsatzleitung Ost", frist: "2026-12-01", jetzt: MORGEN });
    expect(m.nichtkonformitaet && m.nichtkonformitaet.massnahmen.map((x) => x.id), JSON.stringify(m)).toEqual([`${idB}-M01`]);
    // demander une explication : un droit du QM côté client. Le décor PGlite n'a pas de compte QM (la session serveur
    // est l'Einsatzleitung, que trg_15 refuse pour `erklaerungen` : un droit, pas l'id) — on lit donc l'envoi du client.
    sitzung("dispo"); setVerlaufAkteur({ name: "QM Ost", drole: "qm" });
    await REG.erklaerungAnfordern({ id: idB, maId: "bert-b", name: "Bert Brandt", frage: "Seit wann?", jetzt: MORGEN }).catch(() => null);
    const gesandt = S.gesendet.at(-1).wert;
    expect(gesandt.find((n) => n.id === idB).erklaerungen.map((x) => x.id)).toEqual([`${idB}-E01`]);
    expect(gesandt.find((n) => n.id === a.nichtkonformitaet.id).erklaerungen || []).toEqual([]);
    expect((await imRegister("Zaun offen")).massnahmen, "le dossier de A n'est pas touché").toEqual([]);
  });

  it("ATTENDU — la cloche et son lien portent l'id COMPLET (`nk:<id~sid8>:<profil>`, ziel.nk) ; le Verlauf aussi (`ref`)", async () => {
    const a = await melden("anna", "Zaun offen", NACHT);
    const b = await melden("bert", "Licht aus", MORGEN);
    const g = await glocken();
    expect(g.length).toBeGreaterThan(0);
    for (const n of g) {
      const voll = [a.nichtkonformitaet.id, b.nichtkonformitaet.id].find((id) => n.id.startsWith(`nk:${id}:`));
      expect(voll, n.id).toBeTruthy();
      expect(n.ziel && n.ziel.nk, n.id).toBe(voll);
    }
    expect(g.some((n) => n.id.startsWith(`nk:${b.nichtkonformitaet.id}:`))).toBe(true);
    const spur = S.spur.filter((e) => e.aktion === "nichtkonformitaet_erfasst").map((e) => e.ref);
    expect(spur, "le Verlauf de chaque naissance porte son id complet").toEqual([a.nichtkonformitaet.id, b.nichtkonformitaet.id]);
  });

  it("ATTENDU — le miroir qm_kv_eintraege garde une ligne par dossier, sous l'id complet", async () => {
    await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"nichtkonformitaeten":"an"}')
                    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"nichtkonformitaeten":"an"}'`);
    try {
      await db.query("delete from public.qm_kv_eintraege where quelle = $1", [NK_KEY]);   // le miroir repart vide (la ligne du banc ④ sinon)
      const a = await melden("anna", "Zaun offen", NACHT);
      const b = await melden("bert", "Licht aus", MORGEN);
      const z = (await db.query("select eintrag_id, daten ->> 'titel' t from public.qm_kv_eintraege where quelle = $1 order by t desc", [NK_KEY])).rows;
      expect(z).toEqual([{ eintrag_id: a.nichtkonformitaet.id, t: "Zaun offen" }, { eintrag_id: b.nichtkonformitaet.id, t: "Licht aus" }]);
    } finally {
      await db.query("update public.app_config set value = value - 'nichtkonformitaeten' where key = 'kv_spiegel'");
    }
  });

  it("ATTENDU — pas de double suffixe : la fiche de B passe par la fusion de la file (storage.js:2220, :2272), est rejouée, et garde UN suffixe", async () => {
    const a = await melden("anna", "Zaun offen", NACHT);
    await melden("bert", "Licht aus", MORGEN);
    const meins = S.gesendet.filter((x) => x.wer === "bert").at(-1).wert;   // ce que la file de B garde (la part lue + la fiche neuve)
    const idB = berechnet("bert", "Licht aus");
    const ids = (z) => z.wert.map((n) => n.id);
    // le serveur ne la porte pas encore / la porte déjà / porte aussi le dossier de A au même rang (lecture entière)
    expect(ids(dreiWegeZusammenfuehren([], meins, []))).toEqual([idB]);
    expect(ids(dreiWegeZusammenfuehren([], meins, structuredClone(meins)))).toEqual([idB]);
    expect(ids(zeilenVereinigen(meins, [])), "sans lecture de départ").toEqual([idB]);
    const ganz = await register();
    expect(ids(zeilenVereinigen(meins, ganz.filter((n) => n.titel === "Zaun offen")))).toEqual([a.nichtkonformitaet.id, idB]);
    expect(ids(dreiWegeZusammenfuehren([], meins, ganz))).toEqual([idB, a.nichtkonformitaet.id]);
    // idsEntkollidieren n'agit que sur une COLLISION ; l'id suffixé n'en a pas : rendu tel quel, deux fois
    const zwei = [ganz[0], ...meins];
    expect(idsEntkollidieren(zwei, () => false)).toBe(zwei);
    expect(idsEntkollidieren(idsEntkollidieren(zwei, () => false), () => false).map((n) => n.id)).toEqual([a.nichtkonformitaet.id, idB]);
    // la convention : sur la collision « ancienne manière » (même rang nu, deux sid), LOT C donne à B EXACTEMENT l'id que la l.590 lui donne
    const nu = [{ ...ganz[0], id: rang(idB) }, { ...meins[0], id: rang(idB) }];
    const lotC = idsEntkollidieren(nu, (e) => e === nu[0]);
    expect(lotC.map((n) => n.id)).toEqual([rang(idB), idB]);
    expect(idsEntkollidieren(lotC, (e) => e === lotC[0]), "rejouée, la liste entkollidiert ne bouge plus").toBe(lotC);
    // le rejeu réel : B relit sa part et renvoie la fusion — accepté, toujours un seul suffixe
    sitzung("bert");
    const basis = await S.lesen();
    const z = dreiWegeZusammenfuehren(basis, meins, basis);
    const r = await S.schreiben(z.wert);
    expect(r && r.ok !== false, JSON.stringify(r)).toBe(true);
    const nach = (await register()).map((n) => n.id);
    expect(nach).toEqual([a.nichtkonformitaet.id, idB]);
    for (const id of nach) expect(id.split("~").length, id).toBeLessThanOrEqual(2);
  });
});

// ------------------------------------------------------------
//  A1 ∨ A2 (décision M3, 29.11, réponse à dj27). Le suffixe vient aussi quand la SESSION est un Mitarbeiter
//  (App.jsx:1349, drole "mitarbeiter"), même si la porte n'a encore rien lu « à part » : le démarrage à froid
//  hors ligne. Garde-fou : un compte de bureau qui lit la ligne entière reste sans suffixe, y compris avec
//  drole "" (App.jsx:1351) ou "kein_profil".
// ------------------------------------------------------------
describe("⑤ A1 ∨ A2 : le démarrage à froid hors ligne d'un Mitarbeiter ; le garde-fou du bureau", () => {
  /** Mitarbeiter, démarrage à froid HORS LIGNE : aucune lecture réseau (la porte ne sait rien : alsTeilGelesen faux),
   *  le cache est vide, l'envoi échoue ; la fiche reste dans la file de l'appareil. */
  const kaltOffline = (wer) => {
    sitzung(wer);
    S.lesen = async () => null;
    S.schreiben = async (v) => { S.gesendet.push({ wer, wert: structuredClone(v) }); throw Object.assign(new Error("Failed to fetch"), { code: "offline" }); };
  };

  it("ATTENDU — Mitarbeiter à froid hors ligne : la fiche naît suffixée ; rejouée en ligne contre le dossier caché de la Dispo au même rang, elle est ACCEPTÉE (pas de 42501)", async () => {
    const d = await melden("dispo", "Absperrung fehlt", NACHT);
    expect(d.nichtkonformitaet.id).toBe("NK-20261129-0001");
    kaltOffline("anna");   // sans melden() : il rouvrirait une session en ligne (sitzung)
    let offline;
    try { offline = await REG.erfassen({ herkunft: "meldung", ziel: { art: "baustelle", id: "BS-1" }, titel: "Zaun offen", beschreibung: "Zaun offen", jetzt: MORGEN }); } catch (e) { offline = { wurf: String(e.message || e) }; }
    expect(offline, "erfassen rend la main (refus réseau ou fiche gardée)").not.toBeNull();
    expect(globalThis.window.storage.alsTeilGelesen(NK_KEY), "la porte n'a rien lu à part").toBe(false);
    expect((await register()).map((n) => n.id), "rien n'a atteint le serveur").toEqual(["NK-20261129-0001"]);
    const fiche = S.gesendet.filter((x) => x.wer === "anna").at(-1).wert.find((n) => n.titel === "Zaun offen");
    expect(fiche, "la fiche est calculée et gardée par la file").toBeTruthy();
    expect(fiche.id, "porte fermée (alsTeilGelesen faux), session Mitarbeiter : suffixe quand même").toMatch(SUFFIXIERT);
    expect(rang(fiche.id)).toBe("NK-20261129-0001");
    expect(fiche.id).toBe(`NK-20261129-0001~${fiche.sid.slice(ELEMENT_SID_PRAEFIX.length).replace(/-/g, "").slice(0, 8)}`);
    // le retour du réseau : la file relit la part (storage.js, teilVorlesen) et rejoue
    sitzung("anna");
    const basis = (await S.lesen()) || [];
    let r = null, wurf = null;
    try { r = await S.schreiben([...basis, fiche]); } catch (e) { wurf = { code: e.code, message: String(e.message || e) }; }
    expect(wurf, JSON.stringify(wurf)).toBeNull();
    expect(r && r.ok !== false, JSON.stringify(r)).toBe(true);
    const reg = await register();
    expect(reg.map((n) => n.id)).toEqual(["NK-20261129-0001", fiche.id]);
    expect(reg[0].titel, "le dossier de la Dispo est intact").toBe("Absperrung fehlt");
  });

  afterEach(() => { ROLLE.dispo = "einsatzleiter"; });
  for (const drole of ["einsatzleiter", "qm", "master", "chefin", "", "kein_profil"]) {
    it(`GARDE-FOU — compte de bureau en lecture entière (drole ${JSON.stringify(drole)}) : PAS de suffixe, même à froid`, async () => {
      ROLLE.dispo = drole;   // melden() rappelle sitzung(), qui pose ROLLE[wer] : le drole testé passe par là (relecture M3)
      const d1 = await melden("dispo", "Absperrung fehlt", NACHT);
      expect(d1.wurf, JSON.stringify(d1)).toBeUndefined();
      expect(d1.nichtkonformitaet.id).toBe("NK-20261129-0001");
      expect(d1.nichtkonformitaet.erfasstRolle ?? "", "témoin : le drole testé est bien celui de la session").toBe(drole);
      const d2 = await melden("dispo", "Schild fehlt", MORGEN);
      expect(d2.nichtkonformitaet.id).toBe("NK-20261129-0002");
      for (const id of [d1.nichtkonformitaet.id, d2.nichtkonformitaet.id]) { expect(id).toMatch(DISPO_FORM); expect(id).not.toContain("~"); }
    });
  }
});
