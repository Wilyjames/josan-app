// ============================================================
//  R3638 · 01.11.2026 — NOTFALL DATENSCHUTZ : la réponse d'un Pult
//  d'Abteilung (Kraftstoff) arrivait chez le MAUVAIS Mitarbeiter.
//
//  CONSTAT (Deploy, Staging, build 5640c48a4, sonde WF5) : l'homme A écrit à
//  « Kraftstoff » (`chat:konv:a_kraftstoff_<slug A>`) ; le profil Kraftstoff
//  ouvre ce fil au Posteingang et répond ; la réponse part dans `state:msgs`
//  avec `maId` = un AUTRE homme (toujours le même), topic « kraftstoff ».
//  A ne la voit jamais ; l'autre la lit chez lui.
//
//  CAUSE : l'écran « Mitteilungen » (App.jsx, `view==="msgs"`) monte le
//  Posteingang des Abteilungen (n°440, 8c629a36e) AU-DESSUS de l'ancien fil
//  `MsgsView` (premier commit d5b1fa902). La zone d'écriture de `MsgsView`
//  vise SA sélection `sel`, qui vaut d'office le PREMIER homme du registre
//  (`useState(mas[0]?.id)`) et ignore le fil ouvert au-dessus.
//
//  LE BANC (Schalter schreib_zeile ein ET aus) :
//   (a) le fil de A ouvert, `sel` = B (premier du registre) → la réponse
//       vise A (maId + nom de A), la cloche va à A seul ;
//   (b) A la voit dans SON fil après relecture ; B ne voit rien, ni dans son
//       fil ni dans `state:msgs` ; 0 ligne neuve dans `state:msgs` ;
//   (c) même résultat avec schreib_zeile ein et aus ;
//   (d) même chose pour le Pult Materialwirtschaft et le Pult Lohn ;
//   (e) homonymes au slug : on ne devine pas, on ne prend pas le premier ;
//   (f) la SOURCE : App.jsx relie le fil ouvert à `MsgsView`, et `send`
//       sort par le fil AVANT toute écriture dans `state:msgs`.
//  Monde inventé : « Musterstadt », « Berta Muster », « Anton Beispiel ».
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach } from "vitest";

const S = vi.hoisted(() => ({ zeile: "aus", glocken: [] }));
vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(l) { S.glocken.push(...(l || [])); return l; },
    async sende(n) { S.glocken.push(n); return n; },
  },
}));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schreibZeile: (d) => S.zeile === "ein" || echt.schreibZeile(d) };
});

import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { abteilungKonvId } from "../../modules/chat/logic.js";
import { chatRepository } from "../../modules/chat/repository.js";
import { schreibZeile } from "../../data/backendFlag.js";
import { pultAntwortZiel, pultAntwortSenden, pultFadenInhaber, fadenGlockenEmpfaenger } from "../../modules/chat/pultAntwort.js";

// B est PREMIER du registre : c'est lui que `MsgsView` sélectionne d'office.
const B = { id: "l7-beispiel", name: "Anton Beispiel" };
const A = { id: "m06-muster", name: "Berta Muster" };
const C = { id: "m03-muster", name: "Carl Muster" };
const REGISTRE = [B, A, C];
const MSGS_ALT = [{ id: "alt-1", maId: B.id, name: B.name, from: "ma", topic: "allgemein", text: "alt", ts: "2026-10-31T08:00:00.000Z", rd: true, rm: true }];

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  S.glocken.length = 0;
  await sSet(STAMMDATEN_KEY, { mitarbeiter: REGISTRE });
  await sSet("state:msgs", MSGS_ALT);
});

/** Ce que voit un homme dans l'ancien fil : la règle serveur
 *  (20261029180600, `msgs` → `app_state_ma_ich(e, ['maId'], …)`) et l'écran MA
 *  (App.jsx, `m.maId===me.id`) disent la même chose : les lignes à SON maId. */
const msgsSichtbarFuer = (liste, ma) => (liste || []).filter((m) => m && m.maId === ma.id && m.from === "dispo");

/** Le geste complet de l'écran Mitteilungen du Pult : l'homme écrit, le Pult
 *  ouvre le fil au Posteingang, `MsgsView` a `sel` = premier du registre, le
 *  Pult tape sa réponse dans la zone de `MsgsView`. */
async function pultSzenario({ abteilung, drole, ma, text }) {
  const konvId = abteilungKonvId(abteilung, ma.name);
  const r0 = await chatRepository.senden(konvId, { text: `Frage von ${ma.name}`, vonId: ma.id, vonName: ma.name, vonRolle: null, sendeSchluessel: `ma-${konvId}` });
  expect(r0 && !r0.verboten && !r0.leer, "l'homme n'a pas pu écrire").toBe(true);
  const box = await chatRepository.abteilungPosteingang({ drole });
  const offen = box.find((f) => f.konvId === konvId);
  expect(offen, "le fil n'est pas au Posteingang").toBeTruthy();
  // Ce que DispoPosteingang dit à l'écran voisin (onFaden).
  const pultFaden = { konvId: offen.konvId, maId: offen.maId || null, wer: offen.wer || "", abteilungId: offen.abteilungId };
  const sel = REGISTRE[0].id;   // useState(mas[0]?.id)
  const ziel = pultAntwortZiel({ pultFaden, sel, mitarbeiter: REGISTRE });
  const msgsVorher = JSON.stringify(await sGet("state:msgs", []));
  const glockenVorher = S.glocken.length;
  const r = await pultAntwortSenden({ ziel, text, vonId: "dp-kraft", vonName: "Pult", drole, chat: chatRepository });
  return { konvId, ziel, r, msgsVorher, glocken: S.glocken.slice(glockenVorher) };
}

for (const zeile of ["aus", "ein"]) {
  describe(`R3638 Pult-Antwort · schreib_zeile ${zeile}`, () => {
    beforeEach(() => { S.zeile = zeile; });

    it("(c) le Schalter est bien posé pour ce passage", () => {
      expect(schreibZeile("msgs")).toBe(zeile === "ein");
    });

    it("(a) le fil de A ouvert, B sélectionné d'office → la réponse vise A, la cloche va à A seul", async () => {
      const { ziel, r, glocken } = await pultSzenario({ abteilung: "kraftstoff", drole: "kraftstoff", ma: A, text: "Tankkarte liegt bereit" });
      expect(ziel.weg, "la réponse ne passe pas par le fil ouvert").toBe("faden");
      expect(ziel.maId, "maId de la réponse ≠ propriétaire du fil").toBe(A.id);
      expect(ziel.name).toBe(A.name);
      expect(r && !r.verboten && !r.leer, "la porte du fil a refusé").toBe(true);
      const an = glocken.map((n) => String(n && (n.an || n.empfaenger || n.ziel_an || "")));
      expect(an.some((x) => x.includes(A.id)), `cloche absente chez A : ${an.join(",")}`).toBe(true);
      expect(an.some((x) => x.includes(B.id)), "la cloche sonne chez B").toBe(false);
    });

    it("(b) A voit la réponse après relecture ; B ne voit rien ; 0 ligne neuve dans state:msgs", async () => {
      const { konvId, msgsVorher } = await pultSzenario({ abteilung: "kraftstoff", drole: "kraftstoff", ma: A, text: "Tankkarte liegt bereit" });
      const filA = await chatRepository.nachrichten(konvId);
      expect(filA.some((m) => m.text === "Tankkarte liegt bereit"), "A ne voit pas la réponse dans son fil").toBe(true);
      const filB = await chatRepository.nachrichten(abteilungKonvId("kraftstoff", B.name));
      expect(filB.some((m) => m.text === "Tankkarte liegt bereit"), "B voit la réponse dans son fil").toBe(false);
      const msgs = await sGet("state:msgs", []);
      expect(JSON.stringify(msgs), "une ligne a été écrite dans state:msgs").toBe(msgsVorher);
      expect(msgsSichtbarFuer(msgs, B).length, "B lit une réponse du Pult dans l'ancien fil").toBe(0);
    });

    for (const [abteilung, drole] of [["material", "material"], ["lohn", "lohn"]]) {
      it(`(d) même règle au Pult ${abteilung} (homme C)`, async () => {
        const { konvId, ziel, msgsVorher } = await pultSzenario({ abteilung, drole, ma: C, text: `Antwort ${abteilung}` });
        expect(ziel.weg).toBe("faden");
        expect(ziel.maId).toBe(C.id);
        expect((await chatRepository.nachrichten(konvId)).some((m) => m.text === `Antwort ${abteilung}`)).toBe(true);
        expect(JSON.stringify(await sGet("state:msgs", []))).toBe(msgsVorher);
      });
    }
  });
}

describe("R3638 Pult-Antwort · le propriétaire se lit dans le fil", () => {
  it("(e) la fiche `maId` du fil l'emporte sur la sélection et sur l'ordre du registre", () => {
    const z = pultAntwortZiel({ pultFaden: { konvId: abteilungKonvId("kraftstoff", A.name), maId: A.id }, sel: B.id, mitarbeiter: REGISTRE });
    expect(z).toMatchObject({ weg: "faden", maId: A.id, name: A.name });
  });

  it("(e) sans fiche, le slug du fil suffit s'il ne désigne qu'UN homme", () => {
    const o = pultFadenInhaber({ konvId: abteilungKonvId("kraftstoff", A.name) }, REGISTRE);
    expect(o.maId).toBe(A.id);
  });

  it("(e) homonymes au slug, sans fiche : on ne devine pas (maId null), jamais le premier", () => {
    const R = [{ id: "j1", name: "José Müller" }, { id: "j2", name: "Jose Muller" }];
    const o = pultFadenInhaber({ konvId: abteilungKonvId("lohn", "Jose Muller"), wer: "Jose Muller" }, R);
    expect(o.maId).toBe(null);
    const mitFiche = pultFadenInhaber({ konvId: abteilungKonvId("lohn", "Jose Muller"), maId: "j2" }, R);
    expect(mitFiche.maId).toBe("j2");
  });

  it("(e) une fiche qui ne correspond pas au fil n'est pas crue", () => {
    const o = pultFadenInhaber({ konvId: abteilungKonvId("kraftstoff", A.name), maId: B.id }, REGISTRE);
    expect(o.maId).toBe(A.id);
  });

  it("(e) la cloche du fil suit l'id du fil, pas le premier homonyme du registre", () => {
    const data = { stammdaten: { mitarbeiter: [{ id: "j1", name: "José Müller" }, { id: "j2", name: "José Müller" }] } };
    const e = fadenGlockenEmpfaenger(data, [{ name: "José Müller", id: "j2" }], "Pult");
    expect(e.map((p) => p.id)).toEqual(["j2"]);
  });

  it("sans fil ouvert, le chemin d'hier reste intact (sel, state:msgs)", () => {
    expect(pultAntwortZiel({ pultFaden: null, sel: C.id, mitarbeiter: REGISTRE })).toEqual({ weg: "msgs", maId: C.id, name: C.name });
  });
});

describe("R3638 Pult-Antwort · (f) la source relie le fil ouvert à MsgsView", () => {
  const APP = fs.readFileSync("src/legacy/App.jsx", "utf8");
  const POST = fs.readFileSync("src/modules/chat/components/DispoPosteingang.jsx", "utf8");
  const FADEN = fs.readFileSync("src/modules/chat/components/DispoChatFaeden.jsx", "utf8");
  const msgsView = APP.slice(APP.indexOf("function MsgsView("), APP.indexOf("function LohnView("));
  // Décision zéro-rouge (M2.fix-s11-12) : PR-gf-c-11 a rendu `send` asynchrone (`const send=async()=>`,
  // attente de setMsgs). Le banc ancre désormais sur `const send=` synchrone OU asynchrone ; il exige
  // une seule définition et une tranche non vide qui finit avant `const broadcast=` — même force qu'avant.
  const sendTranche = () => {
    const defs = msgsView.match(/const send=(?:async)?\(\)=>/g) || [];
    expect(defs.length, "MsgsView doit définir `send` une seule fois").toBe(1);
    const i0 = msgsView.search(/const send=(?:async)?\(\)=>/);
    const i1 = msgsView.indexOf("const broadcast=", i0);
    expect(i0, "`const send=` introuvable dans MsgsView").toBeGreaterThan(-1);
    expect(i1, "`const broadcast=` doit suivre `send`").toBeGreaterThan(i0);
    return msgsView.slice(i0, i1);
  };

  it("Dispo passe le fil ouvert du Posteingang à MsgsView", () => {
    expect(APP).toMatch(/<DispoPosteingang[\s\S]{0,600}onFaden=\{setPultFaden\}/);
    expect(APP).toMatch(/<MsgsView \{\.\.\.props\} topics=\{topics\} pultFaden=\{pultFaden\}/);
  });

  it("MsgsView : `send` sort par le fil AVANT toute écriture dans state:msgs", () => {
    const send = sendTranche();
    const iZiel = send.indexOf("pultAntwortZiel({pultFaden,sel,mitarbeiter:mas})");
    const iFaden = send.indexOf('ziel.weg==="faden"');
    const iReturn = send.indexOf("return;}", iFaden);
    const iMsgs = send.indexOf("setMsgs(");
    expect(iZiel, "send ne consulte pas le fil ouvert").toBeGreaterThan(-1);
    expect(iFaden).toBeGreaterThan(iZiel);
    expect(iReturn, "la branche du fil ne s'arrête pas").toBeGreaterThan(iFaden);
    expect(iMsgs, "state:msgs écrit avant la branche du fil").toBeGreaterThan(iReturn);
  });

  it("MsgsView : la sélection suit le propriétaire du fil ouvert", () => {
    expect(msgsView).toMatch(/pultFadenInhaber\(pultFaden,mas\)/);
    expect(msgsView).toMatch(/setSel\(pultInhaber\.maId\)/);
  });

  it("N1 · MsgsView ne pré-sélectionne plus le premier homme ; sans choix, `send` s'arrête et le dit", () => {
    expect(msgsView).not.toMatch(/const\[sel,setSel\]=useState\(mas\[0\]/);
    expect(msgsView).toMatch(/const\[sel,setSel\]=useState\(""\)/);
    const send = sendTranche();
    const iStop = send.indexOf('if(!sel){toast&&toast(tt("Bitte MA wählen"),"warn");return;}');
    expect(iStop, "sans choix, send ne s'arrête pas en le disant").toBeGreaterThan(-1);
    expect(send.indexOf("setMsgs(")).toBeGreaterThan(iStop);
    expect(msgsView).toMatch(/!sel\?<div className="chat-note" role="status">\{tt\("Bitte MA wählen"\)\}/);
  });

  it("N2 · fil ouvert : la liste des hommes est verrouillée et l'écran dit où va la réponse", () => {
    expect(msgsView).toMatch(/className=\{"msgs-item"\+\(sel===m\.id\?" on":""\)\} disabled=\{!!pultInhaber\}/);
    expect(msgsView).toMatch(/pultInhaber\?<div className="chat-note" role="status">↪ \{tt\("Antwort geht in den Faden von"\)\} \{pultInhaber\.name\}/);
    expect(msgsView).toMatch(/placeholder=\{pultInhaber\?tt\("Antwort geht in den Faden von"\)/);
  });

  it("DispoPosteingang dit le fil ouvert par ce qu'il PORTE (konvId, maId)", () => {
    expect(POST).toMatch(/onFaden\(offen \? \{ konvId: offen\.konvId, maId: offen\.maId/);
    expect(POST).toMatch(/team: offen\.wer \? \[\{ name: offen\.wer, id: offen\.maId/);
    expect(FADEN).toContain("fadenGlockenEmpfaenger(data,");
    expect(FADEN).toContain("m.name !== michName");
  });
});
