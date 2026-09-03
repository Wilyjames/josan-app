// ============================================================
//  03.09.2026 (14 h) · AGENT DE FINITION — (B) LE TROISIÈME APPELANT DU
//  MAGASIN N'AVAIT PAS DE PORTE.
//
//  LE FAIT. `bestaetigungRepository.antwort(…)` écrit dans `state:conf2` —
//  le magasin que la PAIE lit. Trois appelants de production. Deux passent
//  par la porte du module (`modules/bestaetigung/befehle.js` : l.61-63 le
//  droit d'inscrire pour un autre, l.74-78 le §3.4 « après la fin de la
//  Schicht, le Mitarbeiter ne répond plus lui-même — seule l'Einsatzleitung
//  inscrit, par le chemin stellvertretend, qui exige motif et source », et
//  l.122 le même §3.4 relu du snapshot pour la semaine entière).
//  Le troisième — `tauschAnwenden`, dans App.jsx — appelait le magasin NU.
//
//  CE QUE ÇA VALAIT EN VRAI : n'importe quel profil monté sur l'écran des
//  Anträge signait une Bestätigung au NOM du repreneur, sans droit vérifié,
//  et rien n'exigeait le motif ni la source. Le commentaire du 11.08 posé
//  juste au-dessus dit « on ne contourne donc RIEN » — c'était vrai de
//  l'intention, faux du code : il n'y avait simplement pas de porte.
//
//  CE BANC joue la règle, il ne la relit pas : `tauschAntwortFehler` est
//  exportée et pure, on l'appelle avec de vraies valeurs.
// ============================================================
import path from "node:path";
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { darfSchreiben } from "../lib/roles.js";

// App.jsx est un module d'ECRAN : il monte `window.storage` (supabase.js l.89)
// au chargement. La maison n'a pas de jsdom — on pose donc le strict minimum
// avant l'import, comme un navigateur muet. Aucun test ici ne touche au DOM :
// `tauschAntwortFehler` est PURE, c'est tout l'objet de son extraction.
globalThis.window = globalThis.window || globalThis;
globalThis.localStorage = globalThis.localStorage
  || { getItem: () => null, setItem() {}, removeItem() {}, clear() {} };
globalThis.addEventListener = globalThis.addEventListener || (() => {});
globalThis.removeEventListener = globalThis.removeEventListener || (() => {});
const { tauschAntwortFehler } = await import("../legacy/App.jsx");

const APP = readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

/** Un snapshot de Schicht FINIE (le 01.09.2026, 07:00-15:00). */
const SNAP_VORBEI = { d: "2026-09-01", u: "07:00-15:00" };
const NACH_DER_SCHICHT = new Date("2026-09-01T18:00:00");
const WAEHREND = new Date("2026-09-01T09:00:00");

const OK = { drole: "einsatzleiter", grund: "Schichttausch: übernommen von Anna", quelle: "tausch" };

describe("(B) la garde §3.4 sur l'appel direct de `tauschAnwenden`", () => {
  it("① le chemin normal passe : Einsatzleitung, motif, source", () => {
    expect(darfSchreiben("bestaetigung", "einsatzleiter"),
      "prémisse : l'Einsatzleitung écrit bien les Bestätigungen").toBe(true);
    expect(tauschAntwortFehler({ ...OK, snap: SNAP_VORBEI, stellvertretend: true })).toBeNull();
  });

  it("② LE DÉFAUT : un profil sans le droit d'écrire signait au nom d'un autre", () => {
    // `kraftstoff` n'écrit pas les Bestätigungen — la matrice le dit.
    expect(darfSchreiben("bestaetigung", "kraftstoff")).toBe(false);
    const f = tauschAntwortFehler({ ...OK, drole: "kraftstoff", snap: SNAP_VORBEI });
    expect(f, "un profil sans droit passait la porte").toBeTruthy();
    expect(f).toContain("Einsatzleitung");
    // Un profil INCONNU de la matrice (le repli R06) n'hérite de rien.
    expect(tauschAntwortFehler({ ...OK, drole: "kein_profil", snap: SNAP_VORBEI })).toBeTruthy();
    expect(tauschAntwortFehler({ ...OK, drole: undefined, snap: SNAP_VORBEI })).toBeTruthy();
  });

  it("③ le chemin stellvertretend EXIGE motif ET source (befehle.js l.74-78)", () => {
    expect(tauschAntwortFehler({ ...OK, grund: "", snap: SNAP_VORBEI })).toContain("Grund");
    expect(tauschAntwortFehler({ ...OK, grund: "   ", snap: SNAP_VORBEI })).toContain("Grund");
    expect(tauschAntwortFehler({ ...OK, quelle: "", snap: SNAP_VORBEI })).toContain("Quelle");
    expect(tauschAntwortFehler({ ...OK, quelle: null, snap: SNAP_VORBEI })).toContain("Quelle");
  });

  it("④ §3.4 mot pour mot : le Mitarbeiter LUI-MÊME ne signe plus une Schicht finie", () => {
    const f = tauschAntwortFehler({ ...OK, snap: SNAP_VORBEI,
      stellvertretend: false, jetzt: NACH_DER_SCHICHT });
    expect(f).toBe("Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.");
    // …et il signe encore la sienne tant qu'elle n'est pas finie.
    expect(tauschAntwortFehler({ ...OK, snap: SNAP_VORBEI,
      stellvertretend: false, jetzt: WAEHREND })).toBeNull();
    // Sans snapshot lisible : aucun verdict, on ne bloque pas sur du vide.
    expect(tauschAntwortFehler({ ...OK, snap: null, stellvertretend: false })).toBeNull();
  });

  it("⑤ l'appel du magasin est bien DERRIÈRE la porte, dans App.jsx", () => {
    const i = APP.indexOf("const torFehler=tauschAntwortFehler(");
    const j = APP.indexOf("status:\"bestaetigt\", snap:verdikt.snap, quelle:\"tausch\"");
    expect(i, "la garde n'est plus appelée").toBeGreaterThan(0);
    expect(j, "l'appel du magasin a disparu").toBeGreaterThan(0);
    expect(i, "la garde passe APRÈS l'écriture — elle ne garde rien").toBeLessThan(j);
    expect(APP.slice(i, j)).toContain("if(torFehler)throw new Error(torFehler);");
  });
});
