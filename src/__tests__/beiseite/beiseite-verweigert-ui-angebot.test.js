// ============================================================
//  K3-FIX-BEISEITE · 29.10.2026 — « WAS DIE APP ANBIETET, MUSS DER SERVER
//  ANNEHMEN ». Prod, 7 Tage : `beiseitegelegt` 4×, alle `verweigert` —
//  3× app:stammdaten, 1× state:notifv2.
//
//  DER WEG ZUM PAPIERKORB. Eine Schreibung, die der Server mit 42501 ablehnt,
//  geht in die Warteschlange (storage.js `sSet`, Motiv `verweigert`), wird beim
//  nächsten Nachsenden einmal wiederholt (`ausstandSelbstErledigen`) und dann
//  still in den Papierkorb des Geräts gelegt (`verweigertBeiseitelegen`).
//  Jede Schreibung, die die UI anbietet und der Server ablehnt, endet dort.
//
//  DIE SERVER-WAHRHEIT ist gemessen, nicht geraten :
//   · app:stammdaten — src/__tests__/w4/r32-feldprojektion-stammdaten-pglite
//     (HALTEN, 264 grün auf de20c45fb) ; die Tabelle unten ist DIESELBE ;
//   · state:notifv2 — beiseite-verweigert-notifv2-pglite (diese Lieferung).
//
//  ① Stammdaten : das Écran bot jedem, der die Ansicht « stamm » öffnet, die
//    ganze Mitarbeiter-Tabelle, PARAMETER und SOZIALE MEDIEN an (QM las nur),
//    die E-Mail-Spalte auch Einsatzleitung und Teamleitung, und die drei
//    Funktions-Kataloge hingen an `sonder.betriebsregeln` (Teamleiter) statt
//    an `funktionen.write`. Ab jetzt fragt das Écran die Feldgruppe des
//    Servers (`stammGruppeDarf`, roles.js) — kein Recht wird gelockert.
//  ② Glocke : « ⏰ Erinnerung » auf einem Rundruf (an ma:*) oder einer
//    Konto-Glocke (konto:) schreibt beim Mitarbeiter einen FREMDEN Eintrag
//    von state:notifv2 — der Server sagt nein. Nur die eigene (ma:<id>).
//  ③ Nutzer-Sicht : das Beiseitelegen war still. Es meldet sich jetzt, und
//    die Eingabe lässt sich vom Gerät kopieren.
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as R from "../../lib/roles.js";
import * as L from "../../modules/notifications/logic.js";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));

const APP = quelle();
const STAMM = APP.slice(APP.indexOf("function Stammdaten({"), APP.indexOf("function Stammdaten({") + 120000);

//  Server (r32-feldprojektion-stammdaten-pglite, HALTEN) : wer die Gruppe hält.
const PLAN_VW = ["master", "chefin", "einsatzleiter", "verwaltung", "teamleiter"];
const SERVER = {
  stamm: PLAN_VW,                              // psa, kunde, chefTel, Social, zielStunden
  mitarbeiter: PLAN_VW,                        // maTel, maAdd, maDel, startadresse
  email: ["master", "chefin", "verwaltung"],   // maEmail
  funktionen: ["master", "chefin", "verwaltung"], // funktionenKatalog, maFunktionen
};
const SIEHT_STAMM = Object.keys(R.DISPO_ALLOW).filter((d) => (R.DISPO_ALLOW[d] || []).includes("stamm"));

describe("① app:stammdaten — das Écran bietet je Feldgruppe genau, was der Server hält", () => {
  it("die Ansicht « stamm » öffnen auch Profile ohne Schreibrecht (QM) — die Frage ist echt", () => {
    expect(SIEHT_STAMM).toContain("qm");
  });
  for (const [gruppe, halten] of Object.entries(SERVER)) {
    for (const p of SIEHT_STAMM) {
      it(`${p} · ${gruppe} → ${halten.includes(p) ? "angeboten" : "gesperrt"}`, () => {
        expect(typeof R.stammGruppeDarf, "roles.js : stammGruppeDarf fehlt").toBe("function");
        expect(R.stammGruppeDarf(gruppe, p, null)).toBe(halten.includes(p));
      });
    }
  }
  it("vorher : die Funktions-Kataloge hingen am Betriebsregel-Recht — der Teamleiter bekam ein Angebot, das der Server ablehnt", () => {
    expect(R.darfBetriebsregeln("teamleiter")).toBe(true);
    expect(SERVER.funktionen).not.toContain("teamleiter");
  });
  it("das Écran fragt die Feldgruppe : Funktionen, Doppelfunktionen, Kombinationen", () => {
    expect(STAMM).toMatch(/const stammDarf=stammGruppeDarf\("stamm",drole,schreibRechte\),maDarf=stammGruppeDarf\("mitarbeiter",drole,schreibRechte\),emailDarf=stammGruppeDarf\("email",drole,schreibRechte\),funktionenDarf=stammGruppeDarf\("funktionen",drole,schreibRechte\);/);
    for (const t of ["FUNKTIONEN — EIGENE ERGÄNZEN", "DOPPELFUNKTIONEN — PAARE FÜR DAS PLANMENÜ", "KOMBINATIONEN — EIGENER CODE FÜR EIN PAAR"])
      expect(STAMM, t).toContain(`{darfRegelnAendern&&funktionenDarf&&<Sec n="${t.startsWith("KOMB") ? "🔢" : "🧩"}" t="${t}"`);
  });
  it("PARAMETER und SOZIALE MEDIEN : gesperrt ohne die Gruppe « stamm »", () => {
    expect(STAMM).toContain('<Sec n="€" t="PARAMETER"><fieldset disabled={!stammDarf} className="nur-lesen param-grid">');
    expect(STAMM).toContain('<fieldset disabled={!stammDarf} className="nur-lesen param-grid">');
    expect((STAMM.match(/<fieldset disabled=\{!stammDarf\} className="nur-lesen param-grid">/g) || []).length).toBe(2);
  });
  it("die Mitarbeiter-Tabelle : Felder, × und + nur mit « mitarbeiter », die E-Mail nur mit « email »", () => {
    expect(STAMM).toMatch(/disabled=\{!maDarf\|\|!personalaktenDarf\} onSpeichern=\{v=>upd\(m\.id,"name"/);   // LOT C 11.11 (P019) : le nom demande EN PLUS la Personalakte (le serveur le refusait) — plus strict
    for (const f of ["start", "tel", "urlaubTage"]) expect(STAMM, f).toMatch(new RegExp(`disabled=\\{!maDarf\\}[^\\n]*(?:\\n[^\\n]*)?upd\\(m\\.id,"${f}"`));
    expect(STAMM).toContain('<DatumFeld className="inp cell" disabled={!maDarf} value={m.geburtstag||""}');
    expect(STAMM).toMatch(/type="email" disabled=\{!emailDarf\}[^\n]*\(maAnlage\?updM:upd\)\(m\.id,"email"/);   // 255c03855e8 : « (maAnlage?updM:upd)(…) » — sous la clé AUS c'est upd, comme avant
    expect(STAMM).toContain('<button className="edp-del" onClick={()=>del(i)} disabled={!maDarf||!personalaktenDarf} title={!maDarf||!personalaktenDarf?tt(');   // LOT C 11.11 (P019) : retirer demande EN PLUS la Personalakte — plus strict ;   // + Grund im title (audit-knopf-ohne-grund, Koordinator 6494868053)
    expect(STAMM).toContain('{maDarf?(x=>maAnlage?<span style={{display:"contents"}} onClickCapture={maAnlageKlick}>{x}</span>:x)(<button className="btn-addp" style={{marginTop:10}} onClick={add}>{tt("+ Mitarbeiter")}</button>):null}');   // 164d54c9017 : enveloppe de capture sous la clé AUS ; le bouton et son maDarf sont inchangés
  });
  it("die Tür hinter dem Feld : `upd` schreibt nichts, was die Gruppe nicht hält", () => {
    expect(STAMM).toMatch(/const upd=async\(id,f,v\)=>\{if\(!\(f==="email"\?emailDarf:maDarf\)\)return;/);
  });
});

describe("①b app:stammdaten, Gruppe « kraftstoff » — FuelSec und Kraftstoff-Auswertung fragen die Rechte-Tabelle", () => {
  //  Server : Feldgruppe `kraftstoff` hält nur `kraftstoff.bearbeiten` (20261028020400 ; r32-Bank HALTEN
  //  fuelParameter/fuelBudget : master, chefin, kraftstoff). Bisher band App.jsx die Felder FEST an
  //  ["master","chefin","kraftstoff"] : nahm der Inhaber das Recht einer Rolle, bot die App es weiter an.
  const ALLE = Object.keys(R.DISPO_ALLOW);
  const SOLL = ["master", "chefin", "kraftstoff"];
  for (const p of ALLE)
    it(`${p} · kraftstoff → ${SOLL.includes(p) ? "angeboten" : "gesperrt"} (Standard, Tabelle nicht geladen)`, () => {
      expect(R.stammGruppeDarf("kraftstoff", p, null)).toBe(SOLL.includes(p));
    });
  it("die Rechte-Tabelle entscheidet : ohne `kraftstoff.bearbeiten` keine Felder, mit ihm schon", async () => {
    const RS = await import("../../lib/rechteSpeicher.js");
    try {
      RS.setRechteZeilen([{ rolle: "administrator", permission: "kraftstoff.bearbeiten" },
        { rolle: "geschaeftsfuehrung", permission: "kraftstoff.bearbeiten" },
        { rolle: "fuhrpark", permission: "kraftstoff.bearbeiten" }]);
      expect(R.stammGruppeDarf("kraftstoff", "kraftstoff", null), "der Inhaber hat es entzogen").toBe(false);
      expect(R.stammGruppeDarf("kraftstoff", "fuhrpark", null), "der Inhaber hat es gegeben").toBe(true);
    } finally { RS.setRechteZeilen([]); }
  });
  it("keine feste Rollenliste mehr an den beiden Stellen, die Verbrauch, Preis und Budget schreiben", () => {
    const fuelSec = APP.slice(APP.indexOf("function FuelSec({"), APP.indexOf("function FuelSec({") + 4000);
    expect(fuelSec).not.toContain('["master","chefin","kraftstoff"]');
    const budget = APP.slice(APP.indexOf("fuelBudget:e.target.value") - 6000, APP.indexOf("fuelBudget:e.target.value"));
    expect(budget).not.toContain('["master","chefin","kraftstoff"]');
    expect(APP).toContain('const canParam=setStammdaten&&stammGruppeDarf("kraftstoff",drole,null);');
    expect(APP).toContain('const canParam=stammGruppeDarf("kraftstoff",drole,null);');
  });
});

describe("①c Kraftstoff-Abzeichen der Seitenleiste — dieselbe Frage an die Rechte-Tabelle", () => {
  //  Das Abzeichen zählt, was die Rolle Kraftstoff BEARBEITEN muss (Anfragen eingereicht, Belege zu
  //  prüfen ; kraftstoff/hooks.js useLeitstandBadge). Bisher fest an ["master","chefin","kraftstoff"] :
  //  wem der Inhaber `kraftstoff.bearbeiten` gibt oder nimmt, dessen Abzeichen folgte nicht.
  const zeile = () => APP.split("\n").find((l) => l.includes("const kfBadge=useLeitstandBadge(")) || "";
  it("keine feste Rollenprüfung mehr (die Liste bleibt nur als Standard von rechtOderStandard)", () => {
    expect(zeile()).not.toContain('["master","chefin","kraftstoff"].includes(');
  });
  it("das Abzeichen fragt `kraftstoff.bearbeiten` über rechtOderStandard, mit dem bisherigen Standard", () => {
    expect(zeile()).toContain('const kfBadge=useLeitstandBadge(allow.includes("fuel")&&rechtOderStandard("kraftstoff.bearbeiten",drole||"",["master","chefin","kraftstoff"]));');
  });
  it("die Tabelle entscheidet : Fuhrpark mit dem Recht ja, Kraftstoff ohne es nein", async () => {
    const RS = await import("../../lib/rechteSpeicher.js");
    const STD = ["master", "chefin", "kraftstoff"];
    try {
      expect(RS.rechtOderStandard("kraftstoff.bearbeiten", "kraftstoff", STD), "Standard ohne Tabelle").toBe(true);
      RS.setRechteZeilen([{ rolle: "administrator", permission: "kraftstoff.bearbeiten" }, { rolle: "fuhrpark", permission: "kraftstoff.bearbeiten" }]);
      expect(RS.rechtOderStandard("kraftstoff.bearbeiten", "kraftstoff", STD)).toBe(false);
      expect(RS.rechtOderStandard("kraftstoff.bearbeiten", "fuhrpark", STD)).toBe(true);
    } finally { RS.setRechteZeilen([]); }
  });
});

describe("② state:notifv2 — « Erinnerung » nur, wo der Server die Frist annimmt", () => {
  const ma = { art: "ma", id: "anna-a", kontoId: "k-anna" };
  const dispo = { art: "dispo", drole: "einsatzleiter" };
  const glocke = (an) => ({ id: "x-1", an, typ: "nachricht", titel: "T" });
  const bietet = (n, who) => L.aktionenFuer(L.erinnerungMarkieren([n], who)[0]).some((a) => a.kind === "snooze");
  it("Mitarbeiter, eigene Glocke (ma:<id>) : angeboten", () => {
    expect(typeof L.erinnerungMarkieren, "logic.js : erinnerungMarkieren fehlt").toBe("function");
    expect(bietet(glocke("ma:anna-a"), ma)).toBe(true);
  });
  for (const an of ["ma:*", "konto:k-anna", "dispo:plan"])
    it(`Mitarbeiter, ${an} : nicht angeboten (Server 42501 « fremder Eintrag »)`, () => {
      expect(typeof L.erinnerungMarkieren).toBe("function");
      expect(bietet(glocke(an), ma)).toBe(false);
    });
  it("Disposition : unverändert angeboten (Schreibmatrix « meldungen »)", () => {
    expect(typeof L.erinnerungMarkieren).toBe("function");
    expect(bietet(glocke("dispo:einsatzleiter"), dispo)).toBe(true);
    expect(bietet(glocke("ma:*"), dispo)).toBe(true);
  });
  it("ohne Betrachter : die Liste bleibt dieselbe (kein neues Array, kein Rendern)", () => {
    expect(typeof L.erinnerungMarkieren).toBe("function");
    const l = [glocke("ma:*")];
    expect(L.erinnerungMarkieren(l, null)).toBe(l);
    expect(L.erinnerungMarkieren(l, dispo)).toBe(l);
  });
  it("der Hook der Glocke reicht die markierte Liste (die fremde Box trägt schon `nurAnsicht`)", () => {
    const HOOK = readFileSync(fileURLToPath(new URL("../../modules/notifications/hooks.js", import.meta.url)), "utf8");
    expect(HOOK).toContain("list: erinnerungMarkieren(q.data || [], who),");
  });
});

describe("③ beiseitegelegt — der Nutzer sieht es, und die Eingabe bleibt kopierbar", () => {
  const KEY = "app:stammdaten";
  let lager;
  beforeEach(() => {
    vi.resetModules();
    lager = new Map();
    vi.stubGlobal("localStorage", {
      getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => lager.set(k, String(v)),
      removeItem: (k) => lager.delete(k), key: (i) => [...lager.keys()][i] ?? null, get length() { return lager.size; },
    });
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", { addEventListener: () => {}, storage: {
      async get() { return null; },
      async set(k) { if (k === KEY) throw Object.assign(new Error("Keine Berechtigung — kein Schreibbereich für app:stammdaten"), { code: "42501", status: 403 }); return { version: 1 }; },
      subscribe() { return () => {}; } } });
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  it("abgelehnt, nachgesendet, beiseitegelegt : gemeldet, mit Inhalt ; « gesehen » nimmt die Meldung weg, nicht die Eingabe", async () => {
    const S = await import("../../lib/storage.js");
    expect(typeof S.beiseiteGelegteSchreibungen, "storage.js : beiseiteGelegteSchreibungen fehlt").toBe("function");
    let gemeldet = 0; S.aufSchreiben(() => { gemeldet++; });
    await S.sSet(KEY, { chefTel: "0171" }).catch(() => {});
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().find((x) => x.key === KEY), "nicht mehr in der Warteschlange").toBeFalsy();
    const b = S.beiseiteGelegteSchreibungen();
    expect(b.map((x) => x.key)).toEqual([KEY]);
    expect(JSON.parse(b[0].json), "der Inhalt liegt auf dem Gerät — kopierbar").toEqual({ chefTel: "0171" });
    expect(gemeldet, "das Beiseitelegen meldet sich auf dem Bus (Leiste, Fuß)").toBeGreaterThan(0);
    expect(S.beiseiteGesehen(KEY)).toBe(true);
    expect(S.beiseiteGelegteSchreibungen()).toEqual([]);
    expect(S.verworfeneSchreibungen().map((x) => x.key), "im Papierkorb bleibt sie").toEqual([KEY]);
  });
  it("wiederhergestellt und WIEDER abgelehnt : die Meldung kommt wieder (Prod 26.10 11:48)", async () => {
    const S = await import("../../lib/storage.js");
    expect(typeof S.beiseiteGesehen).toBe("function");
    await S.sSet(KEY, { chefTel: "0172" }).catch(() => {});
    await S.ausstandSenden();
    S.beiseiteGesehen(KEY);
    expect((await S.ausstandWiederherstellen(KEY, "Tester")).ok).toBe(true);
    const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY);
    if (e && e.wartetAufBestaetigung) S.ausstandBestaetigen(KEY);
    await S.ausstandSenden();
    expect(S.beiseiteGelegteSchreibungen().map((x) => x.key)).toEqual([KEY]);
  });
  it("ein Eintrag von VOR dem Fix (ohne Marke `gesehen`) meldet sich auch — die 3 offenen in Prod", async () => {
    lager.set("ausstand:papierkorb", JSON.stringify({ "state:notifv2": { json: "[]", ts: 1, verworfenAm: 2, verworfenVon: null,
      verworfenGrund: "Vom Server abgelehnt (keine Berechtigung) — automatisch beiseitegelegt" },
      "state:x": { json: "1", verworfenVon: "Anna", verworfenGrund: "von Hand" } }));
    const S = await import("../../lib/storage.js");
    expect(S.beiseiteGelegteSchreibungen().map((x) => x.key), "von Hand Verworfenes zählt nicht").toEqual(["state:notifv2"]);
  });
  it("« Kopieren » ist begrenzt : ein großer Blob (app:stammdaten) wird gekürzt und sagt es, ein kleiner bleibt ganz", async () => {
    const K = await import("../../lib/kollisionsText.js");
    expect(typeof K.kopierText, "kollisionsText.js : kopierText fehlt").toBe("function");
    const gross = JSON.stringify({ mitarbeiter: Array.from({ length: 4000 }, (_, i) => ({ id: "m" + i, name: "Name " + i })) });
    expect(gross.length).toBeGreaterThan(K.KOPIER_GRENZE);
    const t = K.kopierText([{ key: "app:stammdaten", json: gross }, { key: "state:notifv2", json: "[1]" }]);
    expect(t.length, "der ganze Text bleibt unter Grenze + Kopf").toBeLessThan(K.KOPIER_GRENZE + 1000);
    expect(t).toContain(gross.slice(0, 200));
    expect(t, "die Kürzung wird gesagt, mit beiden Zahlen").toMatch(new RegExp(`gekürzt.*${K.KOPIER_GRENZE}.*${gross.length}`));
    expect(t, "der kleine Eintrag bleibt ganz").toContain("[1]");
    expect(K.kopierText([{ key: "state:x", json: "abc" }])).not.toMatch(/gekürzt/);
  });
  it("die Leiste kopiert über kopierText", () => {
    const LEISTE = readFileSync(fileURLToPath(new URL("../../components/OfflineLeiste.jsx", import.meta.url)), "utf8");
    expect(LEISTE).toContain("const text = kopierText(beiseite);");
  });
  it("die Leiste sagt es, auch online, und bietet « Kopieren »", () => {
    const LEISTE = readFileSync(fileURLToPath(new URL("../../components/OfflineLeiste.jsx", import.meta.url)), "utf8");
    expect(LEISTE).toContain("beiseiteGelegteSchreibungen");
    expect(LEISTE).toContain('data-testid="beiseite-hinweis"');
    expect(LEISTE).toContain('tt("Kopieren")');
    expect(LEISTE).toMatch(/const r35Hinweis = \(fehltHinweis \|\| sichtHinweis \|\| teilHinweis \|\| beiseiteHinweis\)/);   // K4-NOTATION-BAU 30.10.2026 (ROT 6531963988) : ein VIERTER Hinweis (« Eingeschränkte Sicht ») hebt das Band ebenso — die Zusage ist unverändert, nur die Bedingung zählt ihn mit
  });
});
