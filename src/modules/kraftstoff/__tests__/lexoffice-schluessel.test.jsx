// ============================================================
//  M9 (02.12) lexoffice-schluessel-app — le bloc « LEXOFFICE — API-SCHLÜSSEL » du Leitstand (Belege), clé client
//  lexoffice:schluessel_app_1202 (AUS). Rendu serveur de LeitstandBelege :
//   ① AUS (absente, "aus") : le rendu d'hier À L'OCTET pour GF / Admin, aucune requête ; AN pour un rôle non admin
//      (Kraftstoff-Manager, Lohn, Mitarbeiter-Leitung…) : idem ; AN + GF / Admin : le bloc, et SEULEMENT lui en plus ;
//   ② la ligne d'état (« Schlüssel gesetzt (…1234), geändert am … » / « Kein Schlüssel – Testbetrieb (trocken) »), heure de
//      Berlin quel que soit TZ ; le champ est type=password, non contrôlé (aucune value rendue) ;
//   ③ la règle de format = celle du serveur (22023) ; les appels RPC : la valeur part en p_schluessel, la réponse est
//      réduite à { gesetzt, endet_auf, geaendert_am } ; une erreur ne renvoie jamais la valeur ;
//   ④ garde statique : pas de localStorage, pas de console, la valeur jamais en useState ; classes existantes seulement ;
//   ⑤ clés : serveur dans ETAT-CIBLE.json (AUS), client dans ETAT-CIBLE.md.
//  CLÉS INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
const rpc = vi.fn(async () => ({ data: null, error: null }));
const from = vi.fn(() => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }));
vi.mock("../../../supabase.js", () => ({ supabase: { from: (...x) => from(...x), rpc: (...x) => rpc(...x) } }));

const { default: LeitstandBelege } = await import("../components/LeitstandBelege.jsx");
const { default: LexofficeSchluessel } = await import("../components/LexofficeSchluessel.jsx");
const S = await import("../lexofficeSchluessel.js");

const karteA = (id) => ({ id: "an-" + id, maId: "ma-p", name: "Probe Fahrerin", status: "abgeschlossen", createdAt: "2026-11-28T08:00:00Z",
  betragVorschlag: 50, betragFreigegeben: 50, transaktion: { id: "tx-" + id, anfrageId: "an-" + id, betrag: 50, gesendetAm: "2026-11-28T09:00:00Z" },
  beleg: { id, transaktionId: "tx-" + id, status: "geprueft", belegBetrag: 48.5, betragGesendet: 50, geprueftAm: "2026-12-01T10:00:00Z",
    ocrStatus: null, dateien: ["d-" + id], verbuchtDifferenz: -1.5 } });
const LT = { anfragen: [karteA("b-1")], bewegungen: [], konten: {}, chats: [], belegverluste: [],
  belegPruefen: () => {}, belegAblehnen: () => {}, pruefungWiederOeffnen: () => {} };
const html = (drole) => renderToStaticMarkup(<LeitstandBelege lt={LT} drole={drole} wer="X" toast={() => {}} />);
const BLOCK = /<section class="sec" data-anker="kraftstoff\.lexoffice-schluessel">.*?<\/section>$/s;
const ROLLEN = ["master", "chefin", "kraftstoff", "lohn", "teamleiter", "verwaltung", "einsatzleiter"];

beforeEach(() => { for (const k of Object.keys(karte)) delete karte[k]; rpc.mockClear(); from.mockClear(); });

describe("Lexoffice-Schlüssel · ① AUS = l'écran d'hier", () => {
  it("absente / aus : aucun bloc, aucune requête, pour chaque rôle", () => {
    for (const r of ROLLEN) {
      const aus = html(r);
      karte[S.LEXOFFICE_SCHLUESSEL_SCHALTER] = "aus";
      expect(html(r), r).toBe(aus);
      expect(aus).not.toMatch(/Schlüssel|schluessel/);
      delete karte[S.LEXOFFICE_SCHLUESSEL_SCHALTER];
    }
    expect(rpc).not.toHaveBeenCalled();
  });
  it("AN : GF / Admin voient le bloc, et seulement lui en plus ; les autres rôles : l'écran d'hier", () => {
    for (const r of ROLLEN) {
      const aus = html(r);
      karte[S.LEXOFFICE_SCHLUESSEL_SCHALTER] = "an";
      const an = html(r);
      if (r === "master" || r === "chefin") {
        expect(an, r).toMatch(BLOCK);
        expect(an.replace(BLOCK, ""), r).toBe(aus);
        expect(an).toContain('type="password"');
      } else expect(an, r).toBe(aus);
      delete karte[S.LEXOFFICE_SCHLUESSEL_SCHALTER];
    }
    expect(rpc).not.toHaveBeenCalled();   // rendu serveur : l'effet ne court pas
  });
});

describe("Lexoffice-Schlüssel · ② la ligne d'état", () => {
  it("textes allemands, Berlin quel que soit TZ", () => {
    expect(S.schluesselStatusText(null)).toBe(null);
    expect(S.schluesselStatusText({ gesetzt: false, endet_auf: null, geaendert_am: "2026-12-02T10:00:00Z" })).toBe("Hier ist kein Schlüssel eingetragen. Ein Schlüssel, der auf dem Server liegt, gilt weiter: Er wird zuerst benutzt.");
    expect(S.schluesselStatusText({ gesetzt: true, endet_auf: "1234", geaendert_am: "2026-12-02T13:05:00Z" }))
      .toBe("Schlüssel gesetzt (…1234), geändert am 02.12.2026, 14:05");
    expect(S.schluesselStatusText({ gesetzt: true, endet_auf: "abcd", geaendert_am: "2026-07-31T22:30:00+00:00" }))
      .toBe("Schlüssel gesetzt (…abcd), geändert am 01.08.2026, 00:30");
    expect(S.schluesselStatusText({ gesetzt: true, endet_auf: "abcd", geaendert_am: null })).toBe("Schlüssel gesetzt (…abcd)");
  });
  it("le bloc rendu : état, champ mot de passe sans valeur, Speichern, Schlüssel entfernen seulement si gesetzt", () => {
    const leer = renderToStaticMarkup(<LexofficeSchluessel startStatus={{ gesetzt: false, endet_auf: null, geaendert_am: null }} />);
    expect(leer).toContain("Hier ist kein Schlüssel eingetragen. Ein Schlüssel, der auf dem Server liegt, gilt weiter: Er wird zuerst benutzt.");
    expect(leer).toContain("Speichern");
    expect(leer).not.toContain("Schlüssel entfernen");
    expect(leer).toMatch(/<input [^>]*type="password"/);
    expect(leer).not.toMatch(/<input [^>]*value=/);
    const da = renderToStaticMarkup(<LexofficeSchluessel startStatus={{ gesetzt: true, endet_auf: "0000", geaendert_am: "2026-12-02T09:00:00Z" }} />);
    expect(da).toContain("Schlüssel gesetzt (…0000), geändert am 02.12.2026, 10:00");
    expect(da).toContain("Schlüssel entfernen");
    expect(renderToStaticMarkup(<LexofficeSchluessel />)).toContain("Status wird geladen");
    // M9 (02.12) audit M3 : statut illisible affiché ; erreurs en "err" ; confirmation en danger (classe existante)
    const q = fs.readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/components/LexofficeSchluessel.jsx"), "utf8");
    expect(q).toMatch(/catch\(\(\) => \{ if \(lebt\) setStatusFehlt\(true\); \}\)/);
    expect(q).toContain('tt("Status nicht lesbar")');
    expect((q.match(/melden\([^;]*"err"\)/g) || []).length).toBeGreaterThanOrEqual(3);
    expect(q).toContain('className="btn-danger sm"');
    expect(fs.readFileSync(path.join(process.cwd(), "src/styles.js"), "utf8")).toMatch(/\.btn-danger\{/);
  });
});

describe("Lexoffice-Schlüssel · ③ format et appels", () => {
  it("la règle du serveur", () => {
    for (const ok of ["test-schluessel-0000", "  test-schluessel-0000\n", "A".repeat(256), "!~#$%&'()*+,-./:;<=>?@[]^_`{|}0123"]) expect(S.schluesselFehler(ok), ok).toBe(null);
    for (const nein of ["", "   ", null, undefined, "kurz", "test schluessel 0000", "test-schluessel\t0000", "test-schlüssel-00000", "A".repeat(257)])
      expect(S.schluesselFehler(nein), String(nein)).toMatch(/^Ungültiger Schlüssel/);
  });
  it("setzen : p_schluessel, réponse réduite aux trois champs ; status, loeschen sans argument", async () => {
    rpc.mockImplementationOnce(async () => ({ data: { gesetzt: true, endet_auf: "0000", geaendert_am: "2026-12-02T09:00:00Z", extra: "x" }, error: null }));
    expect(await S.lexofficeSchluesselSetzen("test-schluessel-0000")).toEqual({ gesetzt: true, endet_auf: "0000", geaendert_am: "2026-12-02T09:00:00Z" });
    expect(rpc).toHaveBeenLastCalledWith("lexoffice_schluessel_setzen", { p_schluessel: "test-schluessel-0000" });
    rpc.mockImplementationOnce(async () => ({ data: { gesetzt: false, endet_auf: null, geaendert_am: null }, error: null }));
    expect(await S.lexofficeSchluesselStatus()).toEqual({ gesetzt: false, endet_auf: null, geaendert_am: null });
    expect(rpc).toHaveBeenLastCalledWith("lexoffice_schluessel_status");
    rpc.mockImplementationOnce(async () => ({ data: { gesetzt: false, endet_auf: null, geaendert_am: "2026-12-02T09:00:00Z" }, error: null }));
    expect(await S.lexofficeSchluesselLoeschen()).toMatchObject({ gesetzt: false });
    expect(rpc).toHaveBeenLastCalledWith("lexoffice_schluessel_loeschen");
  });
  it("erreur : jamais la valeur dans le message", async () => {
    for (const [code, msg] of [["22023", /^Ungültiger Schlüssel/], ["42501", /^Keine Berechtigung$/], ["55000", /^Nicht möglich$/]]) {
      rpc.mockImplementationOnce(async () => ({ data: null, error: { code, message: "kaputt test-schluessel-0000" } }));
      const e = await S.lexofficeSchluesselSetzen("test-schluessel-0000").catch((x) => x);
      expect(e.message, code).toMatch(msg);
      expect(e.message).not.toContain("test-schluessel");
    }
  });
});

describe("Lexoffice-Schlüssel · ④ garde statique", () => {
  const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
  const quellen = [lies("src/modules/kraftstoff/components/LexofficeSchluessel.jsx"), lies("src/modules/kraftstoff/lexofficeSchluessel.js")];
  it("ni localStorage, ni sessionStorage, ni console ; la valeur jamais en état React", () => {
    for (const q of quellen.map((x) => x.replace(/^\s*\/\/[^\n]*$/gm, ""))) {   // le code, sans les commentaires
      expect(q).not.toMatch(/localStorage|sessionStorage|console\./);
      expect(q).not.toMatch(/useState\([^)]*(wert|schluessel|feld)/i);
      expect(q).not.toMatch(/setWert|setSchluessel/);
    }
    expect(quellen[0]).toMatch(/if \(el\) el\.value = "";/);
  });
  it("classes existantes seulement (feuille de l'app)", async () => {
    const { css } = await import("../../../styles.js");
    const klassen = new Set([...quellen[0].matchAll(/className="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)));
    expect(klassen.size).toBeGreaterThan(5);
    for (const k of klassen) expect(css, k).toMatch(new RegExp("\\." + k.replace(/-/g, "\\-") + "(?![a-zA-Z0-9_-])"));
  });
});

describe("Lexoffice-Schlüssel · ⑤ clés", () => {
  it("serveur dans ETAT-CIBLE.json (AUS), client dans ETAT-CIBLE.md", () => {
    const j = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.json"), "utf8"));
    const e = j.eintraege.find((x) => x.cle === S.LEXOFFICE_SCHLUESSEL_SCHALTER);
    expect(e).toMatchObject({ quelle: "read_from", prod: null, staging: null, valeur_ein: "an", migration: "20261202000700_lexoffice_schluessel_app.sql" });
    expect(fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.md"), "utf8")).toContain("`lexoffice:schluessel_app_1202`");
    const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261202000700_lexoffice_schluessel_app.sql"), "utf8");
    expect(mig).toContain("coalesce((select value->>'lexoffice:schluessel_app_1202' from public.app_config where key='read_from'),'') = 'an'");
  });
});
