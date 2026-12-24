// ============================================================
//  M40-CB (05.12.2026) — clé SERVEUR ln:mail_regeln_1204 (décision M10 109 = R2 de la relecture C) : les 5 corrections C3
//  de l'edge ln-mail (D-C3-1, -2, -3, -4, -7) passent sous cette clé. AUS = l'edge d'hier à l'octet de comportement.
//  Preuve : pour CHAQUE défaut, le décor du banc C3 (offenbach-mail-1204-defauts-pglite) est joué deux fois sur le même
//  PGlite : (a) avec la fonction de bord de la PROD NUE 36f731e830 (index.ts + kern.js lus par `git show`, jamais copiés
//  dans le dépôt), (b) avec celle de la tête, la clé dans ses 4 formes AUS (absente, « aus », « true », ""). La trace
//  (réponses, messages Graph partis, appels Graph, cloches, journal des envois, état des adresses, appels RPC) doit être
//  égale. Contre-épreuve : clé « an » → la trace diffère (le cas touche bien la correction).
//  Données inventées (@example.com).
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { weltAufbauen, edgeQuelle, PF, PK, W51 } from "./offenbach-mail-1204-welt.js";

const PROD = "36f731e830";
const SCHALTER = "ln:mail_regeln_1204";
const AUS = [undefined, "aus", "true", ""];
const git = (datei) => execFileSync("git", ["show", `${PROD}:${datei}`], { encoding: "utf8", maxBuffer: 1 << 26 });
/** Modules partagés importés par l'edge : ils doivent être ceux de la prod à l'octet (sinon la comparaison ne vaut rien). */
const GETEILT = ["supabase/functions/_shared/graph.js", "src/modules/projekte/lnVersand/lnMailRegeln.js", "src/modules/ln/lnNummerKern.js"];

let w; let prodEdge; let tmp;
beforeAll(async () => {
  w = await weltAufbauen();
  // kern.js de la prod, dans un dossier temporaire ; ses deux imports relatifs pointent sur les modules partagés du dépôt
  // (égaux à ceux de la prod, vérifié par le premier cas).
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ln-mail-prod-"));
  const kern = git("supabase/functions/ln-mail/kern.js")
    .replace('"../_shared/graph.js"', JSON.stringify(path.join(process.cwd(), "supabase/functions/_shared/graph.js")))
    .replace('"../../../src/modules/projekte/lnVersand/lnMailRegeln.js"', JSON.stringify(path.join(process.cwd(), "src/modules/projekte/lnVersand/lnMailRegeln.js")));
  if (/from "\.\.?\//.test(kern)) throw new Error("banc : kern.js de la prod a un import relatif inattendu");
  fs.writeFileSync(path.join(tmp, "kern.js"), kern);
  prodEdge = { quelle: await edgeQuelle(git("supabase/functions/ln-mail/index.ts")), K: await import(/* @vite-ignore */ path.join(tmp, "kern.js")) };
}, 240000);
afterAll(async () => { if (w) await w.db.close(); if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });
beforeEach(async () => { await w.beginn(); });
afterEach(async () => { vi.useRealTimers(); w.edgeSetzen(null); await w.ende(); });

const montag = (iso = "2026-12-21T07:05:00Z") => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(iso)); };
const nur = (p) => w.q("update public.ln_mail_einstellungen set aktiv = false where projekt_key <> $1 and projekt_key <> '*'", [p.id]);
const schalten = (wert) => (wert === undefined
  ? w.q("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER])
  : w.q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ [SCHALTER]: wert })]));
const ohneIds = (r) => JSON.parse(JSON.stringify(r, (k, v) => (["versand_id", "reprise"].includes(k) ? (v == null ? v : "<id>") : v)));
// P5 23.12 (corrections sans clé, écarts VOULUS avec la prod d'alors, retirés des deux côtés) : trois champs de plus dans « eingang »,
// le résultat du passage gardé (ln_mail_lauf_ergebnis), et la cloche « fehlt » qui ne dit plus « versendet » quand rien n'est parti.
const ohneP5 = (r) => { if (r && r.eingang) for (const k of ["ohne_pdf", "boxen", "fehler"]) delete r.eingang[k]; return r; };
const P5_TEXT = ["für diese KW wurde noch nichts versendet", "versendet wurden nur die freigegebenen"];

/** Tout ce que l'edge a fait, sans ids ni horodatages (séquences non annulées par le rollback). */
async function spur(antworten) {
  return {
    antworten: antworten.map(ohneIds).map(ohneP5),
    post: w.graph.postfach.map((x) => ({ von: x.absender, s: x.message.subject, t: x.message.body.content, an: x.message.toRecipients,
      cc: x.message.ccRecipients, bcc: x.message.bccRecipients, f: x.message.attachments.map((a) => a.name) })),
    graph: w.graph.anrufe.map((a) => `${a.m} ${a.host}${a.pfad}`),
    // ordre total (le décor trie par rôle seulement : à rôle égal, l'ordre de lecture n'est pas fixé)
    glocken: (await w.glocken()).map((g) => JSON.stringify({ ...g, text: String(g.text).replace(P5_TEXT[0], P5_TEXT[1]), zurueckgezogen_am: g.zurueckgezogen_am ? "<zeit>" : null })).sort(),
    versand: (await w.versand()).map(({ projekt_key, periode_schluessel, art, grund, absender, empfaenger_anzahl, empfaenger_hash, status, versuche, fehler }) =>
      ({ projekt_key, periode_schluessel, art, grund, absender, empfaenger_anzahl, empfaenger_hash, status, versuche, fehler })),
    adressen: await w.q("select adresse, testmail_status from public.ln_mail_absender order by adresse"),
    rpcs: w.rpcs.filter((x) => !["ln_mail_lauf_ergebnis", "ln_mail_lns", "ln_mail_absender_heute_1223"].includes(x))   /* P1 (24.12) : 20261223150200, une LECTURE de plus par passage (clé ln:mail_ersatz_lnb_1223 éteinte : aucune ligne, l'envoi d'hier) ; tout le reste est comparé */   /* P5 lot 2 : une lecture des LN par passage, au lieu d'une par projet et par semaine */,
  };
}

/** Les décors des 5 bancs C3 (offenbach-mail-1204-defauts-pglite), mêmes gestes. */
const FAELLE = {
  "D-C3-1 (projet sans zuständige → Standard)": async () => {
    await w.q("update public.ln_mail_einstellungen set zustaendig = 'z1@example.com', vertretung = 'z2@example.com' where projekt_key = '*'");
    await w.q("update public.ln_mail_einstellungen set zustaendig = null, vertretung = null where projekt_key = $1", [PF.id]);
    return [await w.ruf("senden", { projekt_key: PF.id, tag: W51 })];
  },
  "D-C3-2 (Termin bloqué : aucun Absender prêt)": async () => {
    montag(); await nur(PF);
    await w.q("update public.ln_mail_absender set testmail_status = 'abgelehnt' where adresse in ('z1@example.com', 'z2@example.com')");
    return [await w.dienst()];
  },
  "D-C3-2 (Termin bloqué : aucun destinataire)": async () => {
    montag(); await nur(PK);
    await w.q("update public.ln_mail_einstellungen set an = '{}' where projekt_key = '*'");
    await w.q("update public.ln_mail_einstellungen set bestaetigt_am = now(), bestaetigt_weg = null where projekt_key = $1", [PK.id]);   // P4 23.12 : un réglage changé fait tomber le oui ; ici une personne a confirmé de nouveau
    return [await w.dienst()];
  },
  "D-C3-3 (jeton Microsoft 401)": async () => {
    montag(); await nur(PF);
    w.graph.token = 401;
    return [await w.dienst()];
  },
  "D-C3-4 (Erneut senden réussi puis tic)": async () => {
    montag(); await nur(PF);
    w.graph.senden["z1@example.com"] = [503];
    const a = await w.dienst();
    const b = await w.ruf("erneut", { projekt_key: PF.id, grund: "Versand fehlgeschlagen, erneut" });
    vi.setSystemTime(new Date("2026-12-21T07:15:00Z"));
    return [a, b, await w.dienst()];
  },
  "D-C3-7 (Testmail 503)": async () => {
    w.graph.senden["z1@example.com"] = [503];
    return [await w.ruf("testmail", { adresse: "z1@example.com" }, "chefin")];
  },
};

/** Un passage : edge + forme de la clé, puis la trace ; la transaction est annulée ensuite. */
async function lauf(fall, edge, wert) {
  w.edgeSetzen(edge); await schalten(wert);
  const s = await spur(await FAELLE[fall]());
  vi.useRealTimers(); w.edgeSetzen(null); await w.ende(); await w.beginn();
  return s;
}

describe("ln:mail_regeln_1204 — la prod nue est bien celle qu'on compare", () => {
  it(`index.ts et kern.js de ${PROD} lus ; les modules partagés de l'edge sont ceux de la prod à l'octet`, () => {
    expect(prodEdge.quelle.length).toBeGreaterThan(1000);
    expect(typeof prodEdge.K.versandVorbereiten).toBe("function");
    expect(prodEdge.K.regeln1204).toBeUndefined();   // c'est bien l'edge d'avant l'intégration C
    for (const f of GETEILT) expect({ f, gleich: fs.readFileSync(f, "utf8") === git(f) }).toEqual({ f, gleich: true });
  });
});

describe("ln:mail_regeln_1204 AUS = l'edge de la prod nue, à l'octet de comportement", () => {
  for (const fall of Object.keys(FAELLE)) {
    it(`${fall} : 4 formes d'AUS = prod ${PROD} ; « an » diffère`, async () => {
      const ref = await lauf(fall, prodEdge, undefined);
      for (const wert of AUS) expect({ wert: wert ?? "absente", s: await lauf(fall, null, wert) }).toEqual({ wert: wert ?? "absente", s: ref });
      expect(await lauf(fall, null, "an")).not.toEqual(ref);
    }, 120000);
  }
});
