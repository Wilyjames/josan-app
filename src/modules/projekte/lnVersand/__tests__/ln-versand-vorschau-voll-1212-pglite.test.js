// ============================================================
//  M3 (12.12.2026) — clé ln:versand_vorschau_voll_1212, côté edge ln-mail (action « vorschau »), PGlite + Graph SIMULÉ
//  (décor offenbach-mail-1204-welt.js : jamais un appel réseau réel, jamais Microsoft).
//  ① AN : la Vorschau porte Von, An/CC/BCC, Betreff, Text et les pièces (anhangListe) ; puis « senden » joint EXACTEMENT
//     ces pièces : mêmes noms, même ordre, même PDF (file:<datei_id>) — UNE fonction pour les deux (lnVersandAnhaenge.js) ;
//  ② AN : les LN qui ne partent pas, avec la raison (nicht freigegeben, déjà envoyé, sans numéro, sans signature, bloqué) ;
//  ③ AUS (absente, « aus », « true », "") : réponse « vorschau » ET envoi = ceux de la base 4ad2536993 (index.ts + kern.js
//     lus par `git show`, jamais copiés dans le dépôt), à l'octet.
//  Données inventées (@example.com).
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from "vitest";
import { weltAufbauen, edgeQuelle, K, PF, PM, PDF_B64, W51 } from "./offenbach-mail-1204-welt.js";

const BASIS = "4ad2536993";
const SCHALTER = "ln:versand_vorschau_voll_1212";
const AUS = [undefined, "aus", "true", ""];
const git = (datei) => execFileSync("git", ["show", `${BASIS}:${datei}`], { encoding: "utf8", maxBuffer: 1 << 26 });
const schalten = (werte) => w.q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(werte)]);
const setzeVoll = (wert) => (wert === undefined
  ? w.q("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER]) : schalten({ [SCHALTER]: wert }));

let w; let basisEdge; let tmp;
beforeAll(async () => {
  w = await weltAufbauen();
  tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), "ln-vv-basis-"));
  // kern.js de la base : ses imports relatifs pointent sur les modules du dépôt (graph.js, lnMailRegeln*.js : inchangés par ce lot)
  const kern = git("supabase/functions/ln-mail/kern.js").replace(/from "(\.\.\/[^"]+)"/g, (_, rel) => `from ${JSON.stringify(path.resolve(process.cwd(), "supabase/functions/ln-mail", rel))}`);
  if (/from "\.\.?\//.test(kern)) throw new Error("banc : import relatif inattendu dans kern.js de la base");
  fs.writeFileSync(path.join(tmp, "kern.js"), kern);
  basisEdge = { quelle: await edgeQuelle(git("supabase/functions/ln-mail/index.ts")), K: await import(/* @vite-ignore */ path.join(tmp, "kern.js")) };
}, 240000);
afterAll(async () => { if (w) await w.db.close(); if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });
beforeEach(async () => { await w.beginn(); });
afterEach(async () => { w.edgeSetzen(null); await w.ende(); });

const datei = async (id) => JSON.parse((await w.q("select value from public.app_state where key = $1", [`file:${id}`]))[0].value);

describe("① AN : la Vorschau montre l'e-mail entier, et l'envoi joint exactement ses pièces", () => {
  it("Vorschau : Von, An/CC/BCC, Betreff, Text, 2 pièces (nom, numéro, jour, datei_id) ; rien ne part", async () => {
    await setzeVoll("an");
    const r = await w.ruf("vorschau", { projekt_key: PF.id, tag: W51 });
    expect(r).toMatchObject({ status: 200, ok: true, voll: true, periode: { schluessel: "2026-W51", kw: 51 } });
    expect(r.vorschau).toMatchObject({ absender: "z1@example.com", absender_grund: "zustaendig", anzahl: 2,
      empfaenger: { an: ["bauueberwachung@example.com"], cc: ["kopie@example.com"], bcc: ["archiv@example.com"], quelle: "projekt" } });
    expect(r.vorschau.betreff).toContain("[LN F-2026-0001] [LN F-2026-0002]");
    expect(r.vorschau.text.length).toBeGreaterThan(10);
    expect(r.vorschau.anhaenge).toEqual([
      { ln_id: "lnf1", version: 1, nummer: "F-2026-0001", datei_id: "dokp-lnf1", tag: "2026-12-14", name: "F-2026-0001.pdf" },
      { ln_id: "lnf2", version: 1, nummer: "F-2026-0002", datei_id: "dokp-lnf2", tag: "2026-12-15", name: "F-2026-0002.pdf" }]);
    expect(r.nicht_gesendet).toEqual([{ id: "lnf3", nummer: "F-2026-0003", tag: "2026-12-16", grund: "nicht_freigegeben" }]);
    expect(w.graph.anrufe).toEqual([]);
    expect(await w.versand()).toEqual([]);
  });
  for (const p of [PF, PM]) {
    it(`${p.titel} : « senden » joint les pièces de la Vorschau — mêmes noms, même ordre, octets = file:<datei_id>`, async () => {
      await setzeVoll("an");
      const v = await w.ruf("vorschau", { projekt_key: p.id, tag: W51 });
      expect(v.vorschau.anhaenge.length).toBeGreaterThan(0);
      const s = await w.ruf("senden", { projekt_key: p.id, tag: W51 });
      expect(s).toMatchObject({ ok: true, lns: v.vorschau.anhaenge.length });
      const m = w.graph.postfach[0].message;
      expect(m.subject).toBe(v.vorschau.betreff);
      expect(m.body.content).toBe(v.vorschau.text);
      expect(m.toRecipients.map((x) => x.emailAddress.address)).toEqual(v.vorschau.empfaenger.an);
      expect(m.ccRecipients.map((x) => x.emailAddress.address)).toEqual(v.vorschau.empfaenger.cc);
      expect(m.bccRecipients.map((x) => x.emailAddress.address)).toEqual(v.vorschau.empfaenger.bcc);
      expect(w.graph.postfach[0].absender).toBe(v.vorschau.absender);
      expect(m.attachments.map((a) => a.name)).toEqual(v.vorschau.anhaenge.map((a) => a.name));
      for (const [i, a] of v.vorschau.anhaenge.entries()) expect(`data:application/pdf;base64,${m.attachments[i].contentBytes}`).toBe((await datei(a.datei_id)).data);
      expect(m.attachments.every((a) => a.contentBytes === PDF_B64)).toBe(true);
      if (p === PM) expect(v.vorschau.anhaenge.map((a) => a.name)).toEqual(["LN-lnm1.pdf"]);   // sans numéro (clé nummer_pflicht AUS) : le nom de repli, le même des deux côtés
    });
  }
  it("après l'envoi : plus rien à joindre ; les deux LN sont « déjà envoyés », le troisième « nicht freigegeben »", async () => {
    await setzeVoll("an");
    await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    const r = await w.ruf("vorschau", { projekt_key: PF.id, tag: W51 });
    expect(r).toMatchObject({ ok: true, vorschau: null, grund: "nicht_freigegeben" });
    expect(r.nicht_gesendet).toEqual([
      { id: "lnf3", nummer: "F-2026-0003", tag: "2026-12-16", grund: "nicht_freigegeben" },
      { id: "lnf1", nummer: "F-2026-0001", tag: "2026-12-14", grund: "schon_gesendet", versand: "gesendet" },
      { id: "lnf2", nummer: "F-2026-0002", tag: "2026-12-15", grund: "schon_gesendet", versand: "gesendet" }]);
  });
});

describe("② AN : ce qui ne part pas, et pourquoi (règles 1204 sous leurs clés)", () => {
  it("ln:mail_nummer_pflicht_1204 AN, projet sans lettre : rien ne part, le LN est « ohne_nummer »", async () => {
    await schalten({ [SCHALTER]: "an", "ln:mail_nummer_pflicht_1204": "an" });
    const r = await w.ruf("vorschau", { projekt_key: PM.id, tag: W51 });
    expect(r).toMatchObject({ ok: true, vorschau: null, grund: "ohne_nummer" });
    expect(r.meldung).toMatch(/ohne Nummer/);
    expect(r.nicht_gesendet).toEqual([{ id: "lnm1", nummer: null, tag: "2026-12-14", grund: "ohne_nummer" }]);
  });
  it("ln:mail_signatur_pflicht_1204 AN, LN non signés : la Vorschau le dit (comme l'envoi le refuserait), sans rien écrire", async () => {
    await schalten({ [SCHALTER]: "an", "ln:mail_signatur_pflicht_1204": "an" });
    const r = await w.ruf("vorschau", { projekt_key: PF.id, tag: W51 });
    expect(r).toMatchObject({ ok: true, vorschau: null, grund: "ohne_signatur" });
    expect(r.nicht_gesendet.map((n) => [n.id, n.grund])).toEqual([["lnf1", "ohne_signatur"], ["lnf2", "ohne_signatur"], ["lnf3", "nicht_freigegeben"]]);
    expect(await w.glocken("fehler")).toEqual([]);
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: false, grund: "ohne_signatur" });
  });
  it("pas d'Empfänger : tout est « bloqué » avec la cause globale", async () => {
    await setzeVoll("an");
    await w.q("update public.ln_mail_einstellungen set an = '{}' where projekt_key = '*'");
    const r = await w.ruf("vorschau", { projekt_key: PM.id, tag: W51 });
    expect(r).toMatchObject({ ok: true, vorschau: null, grund: "keine_empfaenger" });
    expect(r.nicht_gesendet).toEqual([{ id: "lnm1", nummer: null, tag: "2026-12-14", grund: "blockiert", detail: "keine_empfaenger" }]);
  });
});

describe("③ AUS : la Vorschau et l'envoi d'hier, à l'octet (base 4ad2536993)", () => {
  const trace = async (rufe) => {
    const antworten = [];
    for (const [a, werte] of rufe) antworten.push(await w.ruf(a, werte));
    return { antworten: JSON.parse(JSON.stringify(antworten, (k, v) => (k === "versand_id" && v != null ? "<id>" : v))),
      post: w.graph.postfach.map((x) => ({ von: x.absender, s: x.message.subject, t: x.message.body.content, an: x.message.toRecipients,
        cc: x.message.ccRecipients, bcc: x.message.bccRecipients, f: x.message.attachments })),
      graph: w.graph.anrufe.map((a) => `${a.m} ${a.host}${a.pfad}`) };
  };
  const RUFE = [["vorschau", { projekt_key: PF.id, tag: W51 }], ["vorschau", { projekt_key: PM.id, tag: W51 }],
    ["senden", { projekt_key: PF.id, tag: W51 }], ["vorschau", { projekt_key: PF.id, tag: W51 }], ["senden", { projekt_key: PM.id, tag: W51 }]];
  it("référence = la fonction de bord de la base", async () => {
    w.edgeSetzen(basisEdge);
    const ref = await trace(RUFE);
    expect(ref.antworten[0]).not.toHaveProperty("voll");
    expect(ref.post).toHaveLength(2);
  });
  for (const wert of AUS) {
    it(`clé ${wert === undefined ? "absente" : JSON.stringify(wert)} : tête = base (réponses, messages, pièces, appels Graph)`, async () => {
      w.edgeSetzen(basisEdge);
      const ref = await trace(RUFE);
      await w.ende(); await w.beginn(); w.edgeSetzen(null);
      await setzeVoll(wert);
      expect(await trace(RUFE)).toEqual(ref);
    });
  }
  it("contre-épreuve AN : la réponse « vorschau » change (champs ajoutés), l'envoi non", async () => {
    w.edgeSetzen(basisEdge);
    const ref = await trace(RUFE);
    await w.ende(); await w.beginn(); w.edgeSetzen(null);
    await setzeVoll("an");
    const an = await trace(RUFE);
    expect(an.antworten[0]).not.toEqual(ref.antworten[0]);
    // ajout SEULEMENT : chaque champ d'hier garde sa valeur
    for (const i of [0, 1, 3]) {
      for (const [k, v] of Object.entries(ref.antworten[i])) {
        if (k === "vorschau" && v) expect(an.antworten[i].vorschau).toMatchObject(v);
        else expect({ k, v: an.antworten[i][k] }).toEqual({ k, v });
      }
    }
    expect(an.post).toEqual(ref.post);
    expect(an.antworten[2]).toEqual(ref.antworten[2]); expect(an.antworten[4]).toEqual(ref.antworten[4]);
  });
});

describe("le noyau : une seule fonction de pièces", () => {
  it("kern.js ré-exporte anhangName / anhangListe du module partagé ; index.ts n'appelle plus anhangName en direct", async () => {
    const A = await import("../lnVersandAnhaenge.js");
    expect(K.anhangName).toBe(A.anhangName); expect(K.anhangListe).toBe(A.anhangListe); expect(K.vorschauAufteilen).toBe(A.vorschauAufteilen);
    const src = fs.readFileSync(path.join(process.cwd(), "supabase/functions/ln-mail/index.ts"), "utf8");
    expect(src).toContain("for (const l of K.anhangListe(a.lns))");
    expect(src).not.toContain("K.anhangName(");
    expect(src.match(/K\.anhangListe\(|K\.vorschauAufteilen\(/g)).toHaveLength(2);
  });
});
