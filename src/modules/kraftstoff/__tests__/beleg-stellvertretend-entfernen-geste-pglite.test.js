// ============================================================
//  M9 (29.11.2026) — « ENTFERNEN » DU TANKBELEG STELLVERTRETEND, DE BOUT EN BOUT, PAR LE GESTE belegStellvertretend().
//  TESTS SEULS : rien n'est corrigé ici ; ce que le geste fait de travers est MESURÉ et FIGÉ (it.fails ou assertion
//  de l'état actuel, avec un commentaire « CONSTAT »).
//
//  CE QUI EST RÉEL
//   · la base : PGlite, TOUTES les migrations de l'arbre, le seed, les droits de rôle de PRODUCTION
//     (monde m2-s-droits, weltAufbauen) ; la porte serveur kraftstoff_beleg_stellvertretend_protokollieren est
//     la vraie (901700) et le protocole est la vraie table en ajout seul ;
//   · le geste belegStellvertretend() et la porte du magasin kraftstoffStellvertretend.belegStellvertretendAnwenden
//     (seriellesRepository + torWache « kraftstoff ») sont le code de l'app, non touché ;
//   · le calcul pur stellvertretendAnwenden.js et sha256VonDatenUrl (WebCrypto de node) ;
//   · la garde serveur de state:fuelreq (trg_13_fuelreq_beleg_stellvertretend) : l'état que le geste écrit est
//     REJOUÉ par le banc comme une écriture du même compte (RLS active) — elle doit l'accepter.
//  CE QUI EST SIMULÉ
//   · supabase.rpc : le banc l'envoie dans PGlite sous la session du compte (request.jwt.claims + rôle
//     authenticated), un appel à la fois (PGlite n'a qu'une connexion) ;
//   · le magasin KV du client : le mode démo (MEM). Le banc pose le MÊME état dans MEM et dans app_state ;
//     le transport de l'écriture (MEM → app_state) est rejoué par le banc (« nachspielen ») ;
//   · prepFile (pas de File/FileReader dans node) et saveFile (le fichier est posé dans app_state par le banc) ;
//   · l'interrupteur côté client (schalterAn) ; côté serveur, read_from est posé pour de vrai dans app_config.
//  DONNÉES INVENTÉES (aucune personne réelle). Le banc ne nomme aucun champ de paie : il vérifie seulement qu'un
//  champ qu'il ne connaît pas (`unbekanntesFeld`) passe tel quel.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { createHash } from "node:crypto";
import { weltAufbauen, als, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...x) => rpcPglite(...x) } }));
vi.mock("../../../lib/files.js", async (orig) => ({ ...(await orig()),
  prepFile: async () => ({ name: "neu.pdf", type: "application/pdf", data: DATEN2 }),
  saveFile: (...x) => saveFilePglite(...x) }));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { kraftstoffRepository, FUELREQ_KEY } = await import("../repository.js");
const { belegStellvertretend, begruendungZuKurz } = await import("../belegStellvertretend.js");

const BYTES = Buffer.from("%PDF-1.4 banc entfernen " + "x".repeat(64));
const DATEN = "data:application/pdf;base64," + BYTES.toString("base64");
const SHA = createHash("sha256").update(BYTES).digest("hex");
const BYTES2 = Buffer.from("%PDF-1.4 banc ersetzen " + "y".repeat(80));
const DATEN2 = "data:application/pdf;base64," + BYTES2.toString("base64");
const SHA2 = createHash("sha256").update(BYTES2).digest("hex");
const RPC = "kraftstoff_beleg_stellvertretend_protokollieren";
const GRUND = "  Falsche Datei, vom Mitarbeiter per Telefon gemeldet ";

let db;
let wer = null;                 // le compte (KONTEN) de la session courante : client ET serveur
const rpcAufrufe = [];          // chaque appel de supabase.rpc, dans l'ordre
const gespeichert = [];         // chaque saveFile
let schloss = Promise.resolve();
/** PGlite n'a qu'une connexion : deux sessions entrelacées se voleraient le rôle. Un appel à la fois. */
const exklusiv = (fn) => { const p = schloss.then(fn, fn); schloss = p.catch(() => {}); return p; };
const q = async (s, p) => (await db.query(s, p)).rows;

let tor = null;                 // ③ : une barrière qui retient les appels serveur jusqu'à ce que les deux gestes soient en vol
async function rpcPglite(name, params) {
  const sitzung = wer;
  rpcAufrufe.push({ name, params: { ...params }, wer: sitzung });
  if (name !== RPC) return { data: null, error: { message: "rpc inconnue du banc : " + name } };
  if (tor) await tor.promise;
  return exklusiv(async () => {
    const keys = Object.keys(params);
    const sql = `select public.${RPC}(${keys.map((k, i) => `${k} => $${i + 1}`).join(", ")}) as r`;
    try { const r = await als(db, sitzung, () => db.query(sql, keys.map((k) => params[k]))); return { data: r.rows[0].r, error: null }; }
    catch (e) { return { data: null, error: { message: e.message, code: e.code } }; }
  });
}
/** Le transport du fichier (simulé) : posé dans app_state, comme saveFile le pose côté serveur. */
async function saveFilePglite(id, datei) {
  gespeichert.push(id);
  await exklusiv(() => dateiAblegen(id, datei.data, datei.sha256 || null));
  return true;
}
async function dateiAblegen(id, data, sha) {
  await db.exec("set session_replication_role = replica");
  try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", ["file:" + id, JSON.stringify({ name: id + ".pdf", type: "application/pdf", data, sha256: sha })]); }
  finally { await db.exec("set session_replication_role = origin"); }
}
/** Le même état dans app_state (ce que le serveur lit) et dans MEM (ce que le client lit). */
async function stand(S, { nurServer = false } = {}) {
  await db.exec("set session_replication_role = replica");
  try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FUELREQ_KEY, JSON.stringify(S)]); }
  finally { await db.exec("set session_replication_role = origin"); }
  if (!nurServer) MEM[FUELREQ_KEY] = structuredClone(S);
}
/** L'écriture du client rejouée sur la base, par le compte qui a joué le geste (RLS, gardes et déclencheurs actifs). */
async function nachspielen(name = wer, S = MEM[FUELREQ_KEY]) {
  try {
    const r = await als(db, name, () => db.query("update public.app_state set value = $2, version = version + 1 where key = $1 returning version", [FUELREQ_KEY, JSON.stringify(S)]));
    return { ok: r.rows.length };
  } catch (e) { return { fehler: e.code, text: e.message }; }
}
const protokoll = (tx) => q(`select id::text, aktion, akteur::text, akteur_rolle, mitarbeiter_id, transaktion_id, beleg_id, datei_id, sha256, eingang,
  begruendung, abweichung, abweichung_grund, vorher, ersetzt_datei_ids from public.kraftstoff_beleg_stellvertretend where transaktion_id = $1 order by am, id`, [tx]);

let lauf = 0;
/** Un monde neuf par cas (le protocole est en ajout seul : chaque cas a ses propres transactions). */
function W(p) {
  const am = "2026-11-20T07:00:00.000Z";
  return {
    anfragen: [{ id: `${p}-an-a`, maId: `${p}-ma-a`, status: "beleg_erhalten", betragFreigegeben: 40, createdAt: am },
      { id: `${p}-an-b`, maId: `${p}-ma-b`, status: "beleg_erhalten", betragFreigegeben: 30, createdAt: am }],
    transaktionen: [{ id: `${p}-tx-a`, anfrageId: `${p}-an-a`, maId: `${p}-ma-a`, betrag: 40, createdAt: am },
      { id: `${p}-tx-b`, anfrageId: `${p}-an-b`, maId: `${p}-ma-b`, betrag: 30, createdAt: am }],
    belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], belegverluste: [],
    unbekanntesFeld: { bleibt: true, liste: [1, "zwei", { drei: 3 }] },
  };
}
/** Deux Belege DÉJÀ déposés stellvertretend, par la vraie porte (« hochladen » du Kraftstoff-Manager). */
async function weltMitBelegen({ ohneB = false } = {}) {
  const p = "e" + (++lauf);
  const S = W(p);
  await stand(S);
  const belege = [];
  for (const [x, betrag] of [["a", 40], ["b", 30]]) {
    if (ohneB && x === "b") continue;
    const d = `${p}-d-${x}`;
    await dateiAblegen(d, DATEN, SHA);
    const r = await als(db, "kraftstoff", async () => (await q(`select public.${RPC}($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) as r`,
      ["hochladen", `${p}-tx-${x}`, d, "beleg.pdf", BYTES.length, SHA, "whatsapp", "Foto per WhatsApp erhalten", null, "2026-11-20", betrag, null, null]))[0].r);
    belege.push({ id: `${p}-b-${x}`, transaktionId: `${p}-tx-${x}`, dateiId: d, dateien: [d, `${d}-2`], status: "eingereicht", belegBetrag: betrag,
      betragGesendet: betrag, createdAt: "2026-11-21T09:00:00.000Z", stellvertretend: { protokollId: r.id, am: r.am, rolle: r.rolle, eingang: "whatsapp" } });
  }
  const S1 = { ...S, belege };
  await stand(S1);
  return { p, S: S1, tx: (x) => S1.transaktionen.find((t) => t.id === `${p}-tx-${x}`) };
}
/** L'appel, de la forme de l'écran (BelegStellvertretend.jsx bestaetigen) — pour « entfernen » : sans fichier ni montant. */
const entfernen = (tx, extra = {}) => belegStellvertretend({ repo: kraftstoffRepository, aktion: "entfernen", file: null, transaktion: tx,
  anfrage: { id: tx.anfrageId }, maId: tx.maId, eingang: "papier", begruendung: GRUND, eingangAm: null, belegDatum: null,
  belegBetrag: "", liter: "", abweichungGrund: null, akteurName: "Banc Büro", ...extra });
const bis = async (f, text) => { for (let i = 0; i < 1000 && !f(); i++) await new Promise((r) => setTimeout(r, 5)); if (!f()) throw new Error("banc : jamais atteint — " + text); };
const fehlerVon = async (p) => { try { await p; return null; } catch (e) { return String(e && e.message); } };
const sitzung = (name) => { wer = name; setVerlaufAkteur({ name: "Banc", drole: KONTEN[name].drole }); };

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await q("update public.app_config set value = value || jsonb_build_object('kraftstoff:beleg_stellvertretend', 'an') where key = 'read_from'");
}, 900_000);
afterAll(async () => { setVerlaufAkteur(null); await db?.close(); });
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  karte["kraftstoff:beleg_stellvertretend"] = "an";   // kraftstoff:beleg_teilannahme_1128 absente : AUS
  setDemo(true);
  rpcAufrufe.length = 0; gespeichert.length = 0; tor = null;
  sitzung("kraftstoff");
});

describe("① le chemin heureux, par le geste, pour chaque profil admis", () => {
  for (const name of ["kraftstoff", "chefin", "master"]) {
    it(`${name} : une ligne « entfernen » au protocole, puis state:fuelreq archivé ; la garde serveur accepte l'écriture`, async () => {
      const { p, S, tx } = await weltMitBelegen();
      sitzung(name);
      const r = await entfernen(tx("a"));
      // un seul appel serveur, sans fichier ni montant
      expect(rpcAufrufe).toHaveLength(1);
      expect(rpcAufrufe[0].params).toMatchObject({ p_aktion: "entfernen", p_transaktion_id: `${p}-tx-a`, p_datei_id: null, p_sha256: null,
        p_beleg_betrag: null, p_eingang: "papier", p_begruendung: GRUND });
      // le protocole serveur : la ligne d'hier (hochladen) + UNE ligne entfernen
      const prot = await protokoll(`${p}-tx-a`);
      expect(prot.map((z) => z.aktion)).toEqual(["hochladen", "entfernen"]);
      const z = prot[1];
      expect(z).toMatchObject({ id: r.protokoll.id, akteur: KONTEN[name].sub, akteur_rolle: name, mitarbeiter_id: `${p}-ma-a`, beleg_id: `${p}-b-a`,
        datei_id: null, sha256: null, eingang: "papier", begruendung: GRUND.trim(), abweichung: false, abweichung_grund: null,
        ersetzt_datei_ids: [`${p}-d-a`, `${p}-d-a-2`] });
      expect(z.vorher).toMatchObject({ belegId: `${p}-b-a`, status: "eingereicht", dateien: [`${p}-d-a`, `${p}-d-a-2`], belegBetrag: 40 });
      expect(await protokoll(`${p}-tx-b`)).toHaveLength(1);   // l'autre transaction : rien de plus
      // state:fuelreq : le Beleg archivé, ses fichiers gardés, la marque « entfernt »
      const N = MEM[FUELREQ_KEY];
      const alt = S.belege[0];
      const archiv = (d) => ({ dateiId: d, am: r.protokoll.am, grund: GRUND.trim(), protokollId: r.protokoll.id, aktion: "entfernen" });
      expect(N.belege[0]).toEqual({ ...alt, status: "fehlt", dateiId: null, dateien: [],
        stellvertretend: { protokollId: r.protokoll.id, am: r.protokoll.am, rolle: name, eingang: "papier", begruendung: GRUND.trim(),
          eingangAm: null, abweichung: false, abweichungGrund: null, akteur: "Banc Büro", entfernt: true },
        ersetzteDateien: [archiv(`${p}-d-a`), archiv(`${p}-d-a-2`)] });
      // l'Anfrage revient à « ausgezahlt » ; l'autre reste
      expect(N.anfragen.map((a) => a.status)).toEqual(["ausgezahlt", "beleg_erhalten"]);
      expect(N.anfragen[0]).toEqual({ ...S.anfragen[0], status: "ausgezahlt" });
      // l'autre Beleg et tous les autres champs : tels quels (le champ inventé compris)
      expect(N.belege[1]).toEqual(S.belege[1]);
      for (const k of Object.keys(S).filter((k) => k !== "belege" && k !== "anfragen")) expect(N[k], k).toEqual(S[k]);
      expect(N.unbekanntesFeld).toEqual({ bleibt: true, liste: [1, "zwei", { drei: 3 }] });
      expect(Object.keys(N).sort()).toEqual(Object.keys(S).sort());
      // RÉEL : l'écriture du client, rejouée par ce compte, passe la garde serveur (marque citée par SA ligne de protocole)
      expect(await nachspielen()).toEqual({ ok: 1 });
    }, 120_000);
  }

  it("CONSTAT — le motif d'écart n'existe pas pour « entfernen » : le serveur ne calcule aucune plausibilité, un motif envoyé est perdu", async () => {
    const { p, tx } = await weltMitBelegen();
    const r = await entfernen(tx("a"), { abweichungGrund: "Betrag auf dem Beleg weicht stark ab" });
    // le motif part bien vers la porte…
    expect(rpcAufrufe[0].params.p_abweichung_grund).toBe("Betrag auf dem Beleg weicht stark ab");
    // …mais la porte ne juge l'écart que pour hochladen/ersetzen : abweichung false, motif non gardé (901700, bloc « plausibilité »)
    expect(r.protokoll.abweichung).toBe(false);
    expect((await protokoll(`${p}-tx-a`))[1]).toMatchObject({ aktion: "entfernen", abweichung: false, abweichung_grund: null });
    expect(MEM[FUELREQ_KEY].belege[0].stellvertretend).toMatchObject({ abweichung: false, abweichungGrund: null, entfernt: true });
  }, 120_000);
});

describe("② pas d'écriture partielle", () => {
  it("un profil refusé (fahrgemeinschaft) : refusé par le CLIENT (garde torWache de la porte), sans aucun appel ; le serveur le refuse aussi (appel direct, 42501), AUCUNE ligne, state:fuelreq intact", async () => {
    const { p, S, tx } = await weltMitBelegen();
    sitzung("fahrgemeinschaft");
    // M9 c2 ① : la garde de la porte du magasin est jugée AVANT le protocole (hier : le serveur refusait au premier appel)
    expect(await fehlerVon(entfernen(tx("a")))).toBe("Keine Berechtigung: Rolle „Fahrgemeinschaft“ darf im Bereich „Kraftstoff“ nicht schreiben");
    expect(rpcAufrufe).toHaveLength(0);
    // la porte serveur, contournant le geste : elle refuse toujours ce profil, sans trace
    expect(await rpcDirekt("entfernen", `${p}-tx-a`)).toEqual({ data: null, error: { message: "Keine Berechtigung — nur Kraftstoff-Manager oder Leitung", code: "42501" } });
    expect((await protokoll(`${p}-tx-a`)).map((z) => z.aktion)).toEqual(["hochladen"]);   // mesuré : aucune trace au protocole
    expect(MEM[FUELREQ_KEY]).toEqual(S);
  }, 120_000);

  it("Beleg absent pour la transaction (des deux côtés) : le CLIENT refuse le premier, sans appel ; le serveur le refuse aussi (appel direct), sans ligne", async () => {
    const { p, S, tx } = await weltMitBelegen({ ohneB: true });
    // M9 c2 ① : hier, l'ordre réel était porte serveur (refus 22023) puis rien ; aujourd'hui la vue du client juge d'abord
    expect(await fehlerVon(entfernen(tx("b")))).toBe("Kein Tankbeleg zu dieser Transaktion");
    expect(rpcAufrufe).toHaveLength(0);
    expect(await rpcDirekt("entfernen", `${p}-tx-b`)).toMatchObject({ data: null, error: { message: "Nur ein stellvertretend hochgeladener Tankbeleg kann entfernt werden", code: "22023" } });
    expect(await protokoll(`${p}-tx-b`)).toEqual([]);
    expect(MEM[FUELREQ_KEY]).toEqual(S);
  }, 120_000);

  it("① FAIT — le serveur voit le Beleg, la vue du client non (état en retard) : refus du CLIENT sans appel, AUCUNE ligne orpheline, state:fuelreq ne bouge pas", async () => {
    const { p, S, tx } = await weltMitBelegen();
    const vueClient = { ...S, belege: S.belege.filter((b) => b.transaktionId !== `${p}-tx-a`) };   // simulé : la copie du client n'a pas (encore) le Beleg
    MEM[FUELREQ_KEY] = structuredClone(vueClient);
    // hier (base eeba17c1bc, mesuré) : protokollieren() D'ABORD, la porte du magasin ENSUITE — stellvertretendAnwenden levait
    // « Kein Tankbeleg » APRÈS que la ligne « entfernen » était écrite. Aujourd'hui : le même refus, AVANT tout appel.
    expect(await fehlerVon(entfernen(tx("a")))).toBe("Kein Tankbeleg zu dieser Transaktion");
    expect((await protokoll(`${p}-tx-a`)).map((z) => z.aktion)).toEqual(["hochladen"]);   // plus de ligne orpheline
    expect(rpcAufrufe).toHaveLength(0);
    expect(MEM[FUELREQ_KEY]).toEqual(vueClient);                                            // aucune écriture
  }, 120_000);

  it("② FAIT — une Begründung trop courte : refusée par le CLIENT, sans aucun appel (ni rpc, ni fichier) ; le serveur la refuse aussi (appel direct), sans ligne", async () => {
    const { p, S, tx } = await weltMitBelegen();
    expect(await fehlerVon(entfernen(tx("a"), { begruendung: "zu kurz" }))).toBe("Begründung ist Pflicht (mindestens 10 Zeichen)");
    // hier (base, mesuré) : le geste n'avait pas de contrôle propre — un appel serveur partait, et c'est lui qui refusait
    expect(rpcAufrufe).toHaveLength(0);
    expect(gespeichert).toHaveLength(0);
    // la porte serveur, contournant le geste : même refus, même texte
    expect(await rpcDirekt("entfernen", `${p}-tx-a`, { p_begruendung: "zu kurz" })).toEqual({ data: null, error: { message: "Begründung ist Pflicht (mindestens 10 Zeichen)", code: "22023" } });
    expect(await protokoll(`${p}-tx-a`)).toHaveLength(1);
    expect(MEM[FUELREQ_KEY]).toEqual(S);
  }, 120_000);

  it("ATTENDU (tenu, M9 c2) — une Begründung trop courte est refusée AVANT tout appel", async () => {
    const { tx } = await weltMitBelegen();
    await fehlerVon(entfernen(tx("a"), { begruendung: "zu kurz" }));
    expect(rpcAufrufe).toHaveLength(0);
  }, 120_000);

  it("② les MÊMES bornes que 901700 l.87 (btrim des seuls espaces, char_length en caractères) : le client et le serveur rendent le même verdict, chaîne par chaîne", async () => {
    const proben = [null, "", "zu kurz", "123456789", "1234567890", "   123456789   ", " 1234567890 ", "\t12345678\t", "\n123456789",
      " 123456789", "äöüßÄÖÜéèê", "😀😀😀😀😀", "😀".repeat(10), "          ", "a        b"];
    const urteil = [];
    for (const x of proben) {
      const r = await rpcDirekt("entfernen", "banc-keine-transaktion", { p_begruendung: x });   // la Begründung est jugée avant la transaction
      const server = r.error && r.error.message === "Begründung ist Pflicht (mindestens 10 Zeichen)";
      urteil.push([x, server, begruendungZuKurz(x)]);
    }
    expect(urteil.map(([x, s, c]) => [x, c])).toEqual(urteil.map(([x, s]) => [x, s]));
    // témoins : la borne n'est ni plus large ni plus étroite que le serveur
    expect(urteil.map(([, s]) => s)).toEqual([true, true, true, true, false, true, false, false, false, false, false, true, false, true, false]);
  }, 120_000);

  it("③ CONSTAT (aucun correctif) — « ersetzen » refusé par un motif que SEUL le serveur prononce (Beleg déjà contrôlé) : le FICHIER est déposé avant le refus (fichier sans protocole)", async () => {
    const { p, S, tx } = await weltMitBelegen();
    const S2 = structuredClone(S); S2.belege[0].status = "angenommen";   // des deux côtés : la vue du client a le Beleg, elle ne juge pas son statut
    await stand(S2);
    expect(await fehlerVon(belegStellvertretend({ repo: kraftstoffRepository, aktion: "ersetzen", file: {}, transaktion: tx("a"), maId: `${p}-ma-a`,
      eingang: "email", begruendung: "Lesbare Kopie per E-Mail erhalten", belegDatum: "2026-11-20", belegBetrag: "40,00", akteurName: "Banc Büro" })))
      .toBe("Tankbeleg bereits geprüft — erst die Prüfung wieder öffnen");
    expect(rpcAufrufe).toHaveLength(1);                                    // le refus vient du serveur
    // CONSTAT (état actuel, inhérent) : saveFile a eu lieu AVANT protokollieren — la porte 901700 relit le fichier stocké
    // (taille, SHA-256 recalculés, l.162-181), le fichier doit donc être là avant elle ; « hochladen » a le même ordre.
    expect(gespeichert).toHaveLength(1);
    expect((await q("select count(*)::int n from public.app_state where key = $1", ["file:" + gespeichert[0]]))[0].n).toBe(1);   // le fichier orphelin
    expect(await protokoll(`${p}-tx-a`)).toHaveLength(1);                   // aucune ligne « ersetzen »
    expect(MEM[FUELREQ_KEY]).toEqual(S2);
  }, 120_000);
});

describe("③ deux « entfernen » lancés ensemble, sur deux transactions", () => {
  it("ni l'un ni l'autre ne se perd : deux lignes, deux Belege archivés, deux Anfragen « ausgezahlt » ; la garde serveur accepte", async () => {
    const { p, S, tx } = await weltMitBelegen();
    // ARTEFACT DU BANC (mesuré, vitest 4.1) : deux import() SIMULTANÉS d'un module remplacé par vi.mock chargent le VRAI
    // src/supabase.js (« window is not defined ») — le geste fait `await import("../../supabase.js")` à chaque appel.
    // Le second geste part donc quand l'import du premier est fait ; la barrière `tor` retient les deux appels serveur
    // jusqu'à ce que les deux gestes soient en vol, puis les lâche ensemble : les deux lectures-écritures de state:fuelreq
    // se chevauchent comme à l'écran (deux clics, deux transactions).
    let los; tor = { promise: new Promise((r) => { los = r; }) };
    const a = entfernen(tx("a"));
    await bis(() => rpcAufrufe.length === 1, "premier appel serveur");
    const b = entfernen(tx("b"), { eingang: "email" });
    await bis(() => rpcAufrufe.length === 2, "second appel serveur");
    expect(MEM[FUELREQ_KEY]).toEqual(S);   // les deux en vol, rien d'écrit encore
    los();
    const [ra, rb] = await Promise.all([a, b]);
    expect(ra.protokoll.id).not.toBe(rb.protokoll.id);
    expect((await protokoll(`${p}-tx-a`)).map((z) => z.aktion)).toEqual(["hochladen", "entfernen"]);
    expect((await protokoll(`${p}-tx-b`)).map((z) => z.aktion)).toEqual(["hochladen", "entfernen"]);
    const N = MEM[FUELREQ_KEY];
    expect(N.belege.map((b) => [b.status, b.dateiId, b.stellvertretend.protokollId, b.stellvertretend.entfernt, b.stellvertretend.eingang]))
      .toEqual([["fehlt", null, ra.protokoll.id, true, "papier"], ["fehlt", null, rb.protokoll.id, true, "email"]]);
    expect(N.belege.map((b) => b.ersetzteDateien.map((e) => e.dateiId))).toEqual([[`${p}-d-a`, `${p}-d-a-2`], [`${p}-d-b`, `${p}-d-b-2`]]);
    expect(N.anfragen.map((a) => a.status)).toEqual(["ausgezahlt", "ausgezahlt"]);
    expect(N.unbekanntesFeld).toEqual(S.unbekanntesFeld);
    // témoin négatif de la garde rejouée : la même écriture, la marque citée par un AUTRE compte (master n'a pas écrit ces lignes) → refus
    expect(await nachspielen("master")).toMatchObject({ fehler: "23514", text: "Stellvertretender Tankbeleg ohne Protokolleintrag — bitte über „Beleg für Mitarbeiter hochladen“" });
    expect(await nachspielen()).toEqual({ ok: 1 });
    // …et, une fois écrite, la marque « entfernt » ne s'efface plus, ses fichiers archivés non plus
    const ohneMarke = structuredClone(N); delete ohneMarke.belege[0].stellvertretend;
    expect(await nachspielen(wer, ohneMarke)).toMatchObject({ fehler: "23514" });
    const ohneArchiv = structuredClone(N); ohneArchiv.belege[1].ersetzteDateien = [];
    expect(await nachspielen(wer, ohneArchiv)).toMatchObject({ fehler: "23514", text: "Ersetzte Datei bleibt beim Tankbeleg (wird nie gelöscht)" });
  }, 120_000);
});

describe("④ témoin : le même geste en « ersetzen » sans Teilannahme", () => {
  it("fichier vérifié par le serveur (taille, SHA-256), ligne « ersetzen », ancien fichier archivé, Anfrage inchangée ; la garde accepte", async () => {
    const { p, S, tx } = await weltMitBelegen();
    const r = await belegStellvertretend({ repo: kraftstoffRepository, aktion: "ersetzen", file: {}, transaktion: tx("a"), anfrage: S.anfragen[0], maId: `${p}-ma-a`,
      eingang: "email", begruendung: "Lesbare Kopie per E-Mail erhalten", eingangAm: null, belegDatum: "2026-11-20", belegBetrag: "40,00", liter: "",
      abweichungGrund: null, akteurName: "Banc Büro" });
    expect(r.dateiId).toMatch(new RegExp("^ksv-" + SHA2.slice(0, 16) + "-"));
    expect((await protokoll(`${p}-tx-a`)).at(-1)).toMatchObject({ aktion: "ersetzen", datei_id: r.dateiId, sha256: SHA2, ersetzt_datei_ids: [`${p}-d-a`, `${p}-d-a-2`] });
    const b = MEM[FUELREQ_KEY].belege[0];
    expect(b).toMatchObject({ status: "eingereicht", dateiId: r.dateiId, dateien: [r.dateiId], dateienSha256: [SHA2], belegBetrag: 40,
      stellvertretend: { protokollId: r.protokoll.id, eingang: "email" } });
    expect(b.stellvertretend.entfernt).toBeUndefined();
    expect(b.ersetzteDateien.map((e) => [e.dateiId, e.aktion])).toEqual([[`${p}-d-a`, "ersetzen"], [`${p}-d-a-2`, "ersetzen"]]);
    expect(MEM[FUELREQ_KEY].anfragen).toEqual(S.anfragen);
    expect(MEM[FUELREQ_KEY].belege[1]).toEqual(S.belege[1]);
    expect(MEM[FUELREQ_KEY].unbekanntesFeld).toEqual(S.unbekanntesFeld);
    expect(await nachspielen()).toEqual({ ok: 1 });
  }, 120_000);
});

// ============================================================
//  M9 c2 (29.11.2026) — ① LE PROTOCOLE SERVEUR NE PART PLUS QUAND L'ÉCRITURE DU MAGASIN QUI LE SUIT ÉCHOUERAIT
//  DE FAÇON PRÉVISIBLE, en « ersetzen » ET en « hochladen ». Sur la base (eeba17c1bc), chacun de ces cas laissait une
//  ligne de protocole SANS écriture (et un fichier déposé) ; ici : refus du client, aucun appel, aucune ligne, aucun fichier.
// ============================================================
const ersetzen = (tx, maId) => belegStellvertretend({ repo: kraftstoffRepository, aktion: "ersetzen", file: {}, transaktion: tx, maId,
  eingang: "email", begruendung: "Lesbare Kopie per E-Mail erhalten", eingangAm: null, belegDatum: "2026-11-20", belegBetrag: "40,00", liter: "",
  abweichungGrund: null, akteurName: "Banc Büro" });
const hochladen = (tx, maId) => belegStellvertretend({ repo: kraftstoffRepository, aktion: "hochladen", file: {}, transaktion: tx, maId,
  eingang: "whatsapp", begruendung: "Foto per WhatsApp erhalten", eingangAm: null, belegDatum: "2026-11-20", belegBetrag: "30,00", liter: "",
  abweichungGrund: null, akteurName: "Banc Büro" });
/** La porte serveur appelée DIRECTEMENT (le geste contourné), sous la session courante. */
const rpcDirekt = (aktion, transaktionId, extra = {}) => rpcPglite(RPC, { p_aktion: aktion, p_transaktion_id: transaktionId, p_datei_id: null,
  p_datei_name: null, p_datei_groesse: null, p_sha256: null, p_eingang: "papier", p_begruendung: GRUND, p_eingang_am: null, p_beleg_datum: null,
  p_beleg_betrag: null, p_liter: null, p_abweichung_grund: null, ...extra });
const ohneAufruf = () => { expect(rpcAufrufe).toHaveLength(0); expect(gespeichert).toHaveLength(0); };

describe("⑤ ① aucune ligne de protocole sans écriture du magasin (prévisible) — « ersetzen » et « hochladen »", () => {
  it("ersetzen : le serveur voit le Beleg, la vue du client non → refus du client « Kein Tankbeleg zu dieser Transaktion », aucune ligne", async () => {
    const { p, S, tx } = await weltMitBelegen();
    const vueClient = { ...S, belege: S.belege.filter((b) => b.transaktionId !== `${p}-tx-a`) };
    MEM[FUELREQ_KEY] = structuredClone(vueClient);
    expect(await fehlerVon(ersetzen(tx("a"), `${p}-ma-a`))).toBe("Kein Tankbeleg zu dieser Transaktion");
    expect((await protokoll(`${p}-tx-a`)).map((z) => z.aktion)).toEqual(["hochladen"]);   // base : ["hochladen", "ersetzen"]
    ohneAufruf();
    expect(MEM[FUELREQ_KEY]).toEqual(vueClient);
  }, 120_000);

  it("hochladen : le serveur n'a pas de Beleg, la vue du client en a un « eingereicht » → refus du client « Tankbeleg bereits eingereicht », aucune ligne", async () => {
    const { p, S, tx } = await weltMitBelegen({ ohneB: true });
    const vueClient = { ...S, belege: [...S.belege, { id: `${p}-b-b`, transaktionId: `${p}-tx-b`, dateiId: `${p}-d-x`, dateien: [`${p}-d-x`], status: "eingereicht", belegBetrag: 30 }] };
    MEM[FUELREQ_KEY] = structuredClone(vueClient);
    expect(await fehlerVon(hochladen(tx("b"), `${p}-ma-b`))).toBe("Tankbeleg bereits eingereicht");
    expect(await protokoll(`${p}-tx-b`)).toEqual([]);                                     // base : une ligne « hochladen » orpheline
    ohneAufruf();
    expect(MEM[FUELREQ_KEY]).toEqual(vueClient);
  }, 120_000);

  it("hochladen : la transaction absente de la vue du client → refus du client « Transaktion nicht gefunden », aucune ligne", async () => {
    const { p, S, tx } = await weltMitBelegen({ ohneB: true });
    const vueClient = { ...S, transaktionen: S.transaktionen.filter((t) => t.id !== `${p}-tx-b`) };
    MEM[FUELREQ_KEY] = structuredClone(vueClient);
    expect(await fehlerVon(hochladen(tx("b"), `${p}-ma-b`))).toBe("Transaktion nicht gefunden");
    expect(await protokoll(`${p}-tx-b`)).toEqual([]);
    ohneAufruf();
    expect(MEM[FUELREQ_KEY]).toEqual(vueClient);
  }, 120_000);

  for (const aktion of ["hochladen", "ersetzen"]) {
    it(`${aktion} : la garde torWache « kraftstoff » de la porte refuserait (session serveur Kraftstoff, profil client Fahrgemeinschaft — simulé : profil changé) → refus du client, aucune ligne`, async () => {
      const { p, S, tx } = await weltMitBelegen({ ohneB: aktion === "hochladen" });
      wer = "kraftstoff"; setVerlaufAkteur({ name: "Banc", drole: KONTEN.fahrgemeinschaft.drole });   // le serveur accepterait ce compte
      const x = aktion === "hochladen" ? "b" : "a";
      expect(await fehlerVon(aktion === "hochladen" ? hochladen(tx(x), `${p}-ma-${x}`) : ersetzen(tx(x), `${p}-ma-${x}`)))
        .toBe("Keine Berechtigung: Rolle „Fahrgemeinschaft“ darf im Bereich „Kraftstoff“ nicht schreiben");
      expect((await protokoll(`${p}-tx-${x}`)).map((z) => z.aktion)).toEqual(aktion === "hochladen" ? [] : ["hochladen"]);   // base : + une ligne orpheline
      ohneAufruf();
      expect(MEM[FUELREQ_KEY]).toEqual(S);
    }, 120_000);
  }

  it("témoin — hochladen sans écart de vue : une ligne « hochladen », le Beleg posé avec sa marque ; la garde serveur accepte l'écriture", async () => {
    const { p, tx } = await weltMitBelegen({ ohneB: true });
    const r = await hochladen(tx("b"), `${p}-ma-b`);
    expect(rpcAufrufe).toHaveLength(1);
    expect(gespeichert).toEqual([r.dateiId]);
    expect((await protokoll(`${p}-tx-b`)).map((z) => [z.aktion, z.datei_id, z.sha256])).toEqual([["hochladen", r.dateiId, SHA2]]);
    const b = MEM[FUELREQ_KEY].belege.find((x) => x.transaktionId === `${p}-tx-b`);
    expect(b).toMatchObject({ status: "eingereicht", dateiId: r.dateiId, belegBetrag: 30, stellvertretend: { protokollId: r.protokoll.id, eingang: "whatsapp" } });
    expect(await nachspielen()).toEqual({ ok: 1 });
  }, 120_000);
});
