// ============================================================
//  LAUF 4 · ÉCRAN · LE LECTEUR DU VERLAUF ET SON ARCHIVE (cause M n°2).
//
//  Sur le staging, l'horloge de la page est au jour joué et la fenêtre vive
//  du journal est remplie d'entrées datées APRÈS lui : les lignes du geste
//  partent tout de suite à l'archive, où le lecteur les refusait toutes
//  (BLOCKED « verlauf-archiv », 8744aa449) — l'archive porte tout
//  l'historique du même code, et une vieille ligne ferait un faux PASS.
//
//  Une ligne lue dans l'archive est désormais ACCEPTÉE, et seulement si :
//    · son code (data-wert) est celui du lecteur ;
//    · son acteur est celui du geste (son adresse dans la ligne) ;
//    · son horodatage tombe dans la fenêtre du geste (début du geste → fin
//      de la mesure), sur l'horloge de la page OU sur celle du serveur
//      (verlauf_anhaengen garde le ts client s'il est plausible, sinon now() :
//      supabase/migrations/20261026200700_p15_verlauf_append_only.sql:24) ;
//    · elle n'existait pas AVANT le geste : la mesure « avant » (même vue,
//      archive dépliée) doit exister, et elle doit compter MOINS de telles
//      lignes que la mesure d'après. Sans mesure avant, rien n'est accepté.
//  Un faux PASS est pire qu'un BLOCKED : ce banc prouve surtout les refus.
// ============================================================
import { describe, it, expect } from "vitest";
import { Spieler, archivZeileBelegt } from "../../../scripts/v10/lauf4/ecran/spielen.mjs";
import { KontextPool } from "../../../scripts/v10/lauf4/ecran/konten.mjs";
import { FakeBrowser, neueSzene, fakeState, fakeStateFs } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";

const BASIS = "http://lauf4.staging.localhost:4609";
const M03 = "p-vt2609-m03@josan-test.invalid";

const GESTE = {
  id: "2026-11-26|mitarbeiter|schicht-bestaetigen|M03",
  tag: "2026-11-26", uhr: "2026-11-26T05:40", quelle: "v3",
  akteur: { profil: "mitarbeiter", konto: "p-vt2609-m03" },
  tor: "bestaetigungRepository.antwort",
  eingabe: { antwort: "ja" },
  erwartet: { ergebnis: "ok" },
  rezept: { familie: "bestaetigung", schirm: "ma/plan", schritte: [{ klick: "bestaetigung.ja" }] },
  lesen: [{ profil: "master", schirm: "verlauf", anker: "verlauf-zeile", wert: "bestaetigt" }],
  kontrollen: ["GOOD ACTOR"],
  deckt: ["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"],
  text: "M03 confirme sa Schicht du jour",
};

/**
 * La scène : M03 confirme ; son clic AJOUTE `neu` à l'archive du Verlauf
 * (rien dans la fenêtre vive). `alt` : les lignes déjà dans l'archive avant
 * le geste. `knopfErstNachher` : l'archive n'a pas de bouton avant le geste
 * (la mesure « avant » ne peut pas se faire).
 */
function buehne({ alt = [], neu = null, knopfErstNachher = false } = {}) {
  const archiv = alt.slice();
  let geschrieben = false;
  const master = neueSzene({ menue: ["verlauf"], anker: {} });
  const einblenden = () => ({ tag: "button", klassen: ["btn-ghost", "sm"], text: `🗄 Archiv einblenden (${archiv.length})`,
    onClick: (s2) => { s2.anker["verlauf-zeile"] = archiv.map((z) => ({ tag: "div", wert: z.wert, text: z.text })); s2.anker["verlauf.liste"] = [liste(ausblenden())]; } });
  const ausblenden = () => ({ tag: "button", klassen: ["btn-ghost", "sm", "on"], text: "🗄 Archiv ausblenden",
    onClick: (s2) => { delete s2.anker["verlauf-zeile"]; s2.anker["verlauf.liste"] = [liste(einblenden())]; } });
  const liste = (knopf) => ({ tag: "section", text: `0+ Einträge (aktuell) · ${archiv.length} im Archiv`, kinder: knopf ? [knopf] : [] });
  master.anker["verlauf.liste"] = [liste(knopfErstNachher ? null : einblenden())];
  const m03 = neueSzene({
    haus: false, maApp: true, menue: [],
    anker: {
      "bestaetigung.ja": [{ text: "✓", onClick: (sz) => {
        sz.anker["bestaetigung.zeile"][0].attrs["data-status"] = "bestaetigt";
        if (neu && !geschrieben) { archiv.push(neu); geschrieben = true; }
        if (knopfErstNachher) master.anker["verlauf.liste"] = [liste(einblenden())];
      } }],
      "bestaetigung.zeile": [{ text: "VT2609-B05 Darmstadt 06:00", attrs: { "data-status": "offen" } }],
      "ma-tab-plan": [{ text: "Plan" }],
    },
  });
  const szenen = { "p-vt2609-m03": m03, "p-rolle-master": master };
  const browser = new FakeBrowser({ szenen });
  const fs = fakeStateFs(Object.fromEntries(Object.keys(szenen).map((k) => [k, fakeState(k)])));
  const spieler = new Spieler({ browser, basis: BASIS, dir: "/tmp/lauf4-state-doublure", timeoutMs: 250, haltenMs: 0, log: () => {}, kontenErlaubt: () => true });
  spieler.pool = new KontextPool({ browser, basisUrl: BASIS, dir: "/tmp/lauf4-state-doublure", kontenErlaubt: () => true, einrichten: (c, k) => spieler.einrichten(c, k), fs });
  return { spieler, master };
}

const zeile = (zeit, wer = M03, wert = "bestaetigt") => ({ wert, text: `${zeit} · Bestätigung · ${wer === M03 ? "P Vt2609 M03" : "Andere"} ${wer}` });
const verlaufLeser = (r) => r.gelesen.find((x) => x.anker === "verlauf-zeile");

describe("LAUF 4 · écran · une ligne d'archive du Verlauf n'est acceptée que datée, signée, et neuve", () => {
  it("① la ligne écrite par CE geste, de CET acteur, dans SA fenêtre, absente avant : acceptée, PASS", async () => {
    const b = buehne({ neu: zeile("26.11.2026, 05:40") });
    const r = await b.spieler.geste(GESTE);
    const l = verlaufLeser(r);
    expect(l.ok).toBe(true);
    expect(l.archiv).toMatch(/acceptée/);
    expect(r.statut).toBe("PASS");
    await b.spieler.pool.alleSchliessen();
  });

  it("② une ligne d'archive ANCIENNE (déjà là avant le geste), même code, même acteur, même minute : refusée", async () => {
    const b = buehne({ alt: [zeile("26.11.2026, 05:40")] });
    const r = await b.spieler.geste(GESTE);
    expect([r.statut, r.ursache]).toEqual(["BLOCKED", "verlauf-archiv"]);
    expect(verlaufLeser(r).grund).toMatch(/existait déjà avant le geste|aucune ligne neuve/);
    await b.spieler.pool.alleSchliessen();
  });

  it("③ une ligne neuve d'un AUTRE acteur : refusée", async () => {
    const b = buehne({ neu: zeile("26.11.2026, 05:40", "p-rolle-master@josan-test.invalid") });
    const r = await b.spieler.geste(GESTE);
    expect([r.statut, r.ursache]).toEqual(["BLOCKED", "verlauf-archiv"]);
    await b.spieler.pool.alleSchliessen();
  });

  it("④ une ligne neuve hors de la fenêtre du geste (datée d'avant son début) : refusée", async () => {
    const b = buehne({ neu: zeile("26.11.2026, 04:10") });
    const r = await b.spieler.geste(GESTE);
    expect([r.statut, r.ursache]).toEqual(["BLOCKED", "verlauf-archiv"]);
    await b.spieler.pool.alleSchliessen();
  });

  it("⑤ sans mesure « avant » (l'archive ne se dépliait pas avant le geste) : rien n'est accepté", async () => {
    const b = buehne({ neu: zeile("26.11.2026, 05:40"), knopfErstNachher: true });
    const r = await b.spieler.geste(GESTE);
    expect([r.statut, r.ursache]).toEqual(["BLOCKED", "verlauf-archiv"]);
    expect(verlaufLeser(r).grund).toMatch(/mesure « avant »/);
    await b.spieler.pool.alleSchliessen();
  });

  it("⑥ la règle, pure : code, acteur, fenêtre, et une ligne de PLUS qu'avant", () => {
    const fenster = { realVon: Date.parse("2026-11-06T10:00:00Z"), realBis: Date.parse("2026-11-06T10:03:00Z"), seiteVon: Date.parse("2026-11-26T04:40:00Z"), seiteBis: Date.parse("2026-11-26T04:43:00Z") };
    const z = (t, wer = M03, wert = "bestaetigt") => ({ wert, text: `${t} · ${wer}` });
    const arg = (vorher, nachher) => ({ vorher, nachher, code: "bestaetigt", akteurMail: M03, fenster });
    // l'horloge de la page (05:41 à Berlin = 04:41 UTC) et celle du serveur (06.11, 11:01 à Berlin)
    expect(archivZeileBelegt(arg({ zeilen: [] }, { zeilen: [z("26.11.2026, 05:41")] })).ok).toBe(true);
    expect(archivZeileBelegt(arg({ zeilen: [] }, { zeilen: [z("06.11.2026, 11:01")] })).ok).toBe(true);
    // une de plus qu'avant, à la même minute : acceptée ; autant qu'avant : refusée
    expect(archivZeileBelegt(arg({ zeilen: [z("26.11.2026, 05:41")] }, { zeilen: [z("26.11.2026, 05:41"), z("26.11.2026, 05:41")] })).ok).toBe(true);
    expect(archivZeileBelegt(arg({ zeilen: [z("26.11.2026, 05:41")] }, { zeilen: [z("26.11.2026, 05:41")] })).ok).toBe(false);
    // pas de mesure avant, un autre code, un autre acteur, hors fenêtre, sans date : refusées
    expect(archivZeileBelegt(arg(null, { zeilen: [z("26.11.2026, 05:41")] })).ok).toBe(false);
    expect(archivZeileBelegt(arg({ zeilen: [], unvollstaendig: true }, { zeilen: [z("26.11.2026, 05:41")] })).ok).toBe(false);
    expect(archivZeileBelegt(arg({ zeilen: [] }, { zeilen: [z("26.11.2026, 05:41", M03, "abgelehnt")] })).ok).toBe(false);
    expect(archivZeileBelegt(arg({ zeilen: [] }, { zeilen: [z("26.11.2026, 05:41", "p-vt2609-m13@josan-test.invalid")] })).ok).toBe(false);
    expect(archivZeileBelegt(arg({ zeilen: [] }, { zeilen: [z("26.11.2026, 05:39")] })).ok).toBe(false);
    expect(archivZeileBelegt(arg({ zeilen: [] }, { zeilen: [z("26.11.2026, 05:44")] })).ok).toBe(false);
    expect(archivZeileBelegt(arg({ zeilen: [] }, { zeilen: [z("05:41")] })).ok).toBe(false);
    // une mesure d'après tronquée ne conclut pas
    expect(archivZeileBelegt(arg({ zeilen: [] }, { zeilen: [z("26.11.2026, 05:41")], unvollstaendig: true })).ok).toBe(false);
  });
});
