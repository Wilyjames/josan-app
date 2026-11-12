// ============================================================
//  WORTLAUT 196 (12.09.2026) — « VERLAUF — WER HAT WAS GETAN - zurucksetzen
//  ce verlauf ».
//
//  L'outil `scripts/v10/balayage/verlauf-zuruecksetzen.mjs` rejoue depuis le
//  poste de commande le geste que l'app possède déjà (Diagnose > « Alle
//  System- und Materialprotokolle endgültig leeren », backup.js#
//  adminProtokolleLoeschen) : photo d'abord, motif obligatoire, vidage,
//  ligne d'audit, acte fondateur en tête du journal neuf.
//
//  CE BANC NE TOUCHE AUCUNE BASE. Il juge les RÈGLES PURES de l'outil (les
//  drapeaux, la forme des deux entrées, la clé de la photo) et son TEXTE
//  (aucune écriture sans --anwenden, aucun monde par défaut, aucune lecture
//  d'un compte). Un outil qui écrit en production se juge avant d'être lancé,
//  pas après.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  drapeauLesen, gruendungsEintrag, auditEintrag, backupStempel, backupKey,
  grundText, sqlText, WORTLAUT_196,
  EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY, ADMIN_RESET_AUDIT_KEY, BACKUP_PRAEFIX,
} from "../../scripts/v10/balayage/verlauf-zuruecksetzen.mjs";
import { AKTION_LABEL } from "../modules/verlauf/aktionen.js";
import { akteurPerson } from "../lib/verlauf.js";

const QUELLE = readFileSync(new URL("../../scripts/v10/balayage/verlauf-zuruecksetzen.mjs", import.meta.url), "utf8");
const argv = (...a) => ["node", "verlauf-zuruecksetzen.mjs", ...a];

describe("Wortlaut 196 · les drapeaux — aucun monde par défaut, rien ne s'écrit sans le dire", () => {
  it("① sans drapeau : lecture seule, aucun monde, aucune écriture", () => {
    const d = drapeauLesen(argv());
    expect(d).toEqual({ anwenden: false, auchMaterial: false, welt: null, wiederherstellen: null });
  });
  it("② --anwenden SANS --welt est refusé : l'outil ne choisit jamais le monde à la place de l'opérateur", () => {
    expect(() => drapeauLesen(argv("--anwenden"))).toThrow(/--welt=prod ou --welt=staging/);
  });
  it("③ --welt= n'accepte que prod et staging", () => {
    expect(() => drapeauLesen(argv("--welt=demo", "--anwenden"))).toThrow(/prod » ou « staging/);
    expect(drapeauLesen(argv("--welt=staging", "--anwenden")).welt).toBe("staging");
    expect(drapeauLesen(argv("--welt=prod", "--anwenden")).welt).toBe("prod");
  });
  it("④ --wiederherstellen exige l'horodatage exact d'une photo, et s'exclut de --anwenden", () => {
    expect(() => drapeauLesen(argv("--welt=prod", "--wiederherstellen=hier"))).toThrow(/horodatage/);
    expect(() => drapeauLesen(argv("--welt=prod", "--wiederherstellen=2026-09-12T10-00-00-000Z", "--anwenden"))).toThrow(/s'excluent/);
    expect(drapeauLesen(argv("--welt=prod", "--wiederherstellen=2026-09-12T10-00-00-000Z")).wiederherstellen).toBe("2026-09-12T10-00-00-000Z");
  });
  it("⑤ le protocole du Material n'est touché que sur demande explicite", () => {
    expect(drapeauLesen(argv("--welt=prod", "--anwenden")).auchMaterial).toBe(false);
    expect(drapeauLesen(argv("--welt=prod", "--anwenden", "--auch-material")).auchMaterial).toBe(true);
  });
});

describe("Wortlaut 196 · l'acte fondateur a la forme exacte de logEreignis, et nomme une personne", () => {
  const jetzt = new Date("2026-09-12T08:30:00.000Z");
  const bk = backupKey(backupStempel(jetzt));
  const e = gruendungsEintrag({ wer: "le propriétaire", grund: grundText(WORTLAUT_196), backupKey: bk,
    backupAm: jetzt.toISOString(), umfang: [EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY], jetzt });

  it("⑥ les champs de la forme canonique (verlauf.js) sont tous là, demo=false", () => {
    expect(Object.keys(e).sort()).toEqual(
      ["akteur", "aktion", "demo", "details", "domaene", "grund", "id", "ref", "rolle", "ts"]);
    expect(e.demo).toBe(false);
    expect(e.domaene).toBe("system");
    expect(e.ts).toBe("2026-09-12T08:30:00.000Z");
    expect(e.id).toMatch(/^[0-9a-f-]{36}$/);
  });
  it("⑦ le code d'action est celui que l'écran Verlauf sait déjà nommer (aktionen.js) — pas un mot brut", () => {
    expect(e.aktion).toBe("protokolle_geloescht");
    expect(AKTION_LABEL[e.aktion]).toBe("Protokolle gelöscht");
  });
  it("⑧ QUI : un être humain, que la garde du n°159 accepte comme personne — jamais « Administrator » ni un outil", () => {
    expect(akteurPerson(e.akteur)).toBe("le propriétaire");
    expect(akteurPerson("Administrator")).toBeNull();
    expect(e.rolle).toBe("Administrator");
    expect(e.details.werkzeug).toMatch(/verlauf-zuruecksetzen\.mjs$/);
  });
  it("⑨ POURQUOI : le motif cite le Wortlaut mot pour mot ; OÙ : la photo et la portée sont nommées", () => {
    expect(e.grund).toContain("VERLAUF — WER HAT WAS GETAN - zurucksetzen ce verlauf");
    expect(e.grund).toMatch(/Wortlaut 196/);
    expect(e.ref).toBe(ADMIN_RESET_AUDIT_KEY);
    expect(e.details.backup).toBe(bk);
    expect(e.details.umfang).toEqual([EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY]);
  });
  it("⑩ la ligne d'audit porte ce que DiagnoseView lit (ts, wer, grund) et le chemin de retour", () => {
    const a = auditEintrag({ wer: "le propriétaire", grund: e.grund, backupAm: jetzt.toISOString(), backupKey: bk, umfang: e.details.umfang, jetzt });
    expect(a.aktion).toBe("protokolle_geloescht");
    expect(a.wer).toBe("le propriétaire");
    expect(a.ts).toBe(jetzt.toISOString());
    expect(a.backupKey).toBe(bk);
    expect(a.id).toBe("admin-protokolle-" + jetzt.getTime());
  });
});

describe("Wortlaut 196 · la photo et le SQL", () => {
  it("⑪ la clé de la photo : préfixe de la maison + horodatage sans « : » ni « . » (comme reset-september)", () => {
    const s = backupStempel(new Date("2026-09-12T08:30:00.123Z"));
    expect(s).toBe("2026-09-12T08-30-00-123Z");
    expect(backupKey(s)).toBe(`${BACKUP_PRAEFIX}:2026-09-12T08-30-00-123Z`);
    expect(BACKUP_PRAEFIX).toBe("backup:verlauf-reset");
    // …et c'est cet horodatage-là que --wiederherstellen= accepte.
    expect(drapeauLesen(argv("--welt=prod", `--wiederherstellen=${s}`)).wiederherstellen).toBe(s);
  });
  it("⑫ une apostrophe dans le motif ne casse jamais la requête", () => {
    expect(sqlText("l'ordre")).toBe("'l''ordre'");
    expect(sqlText(null)).toBe("''");
  });
});

describe("Wortlaut 196 · le texte de l'outil — ce qu'il ne fait pas se lit dans sa source", () => {
  it("⑬ la photo est construite DANS la base (jsonb_build_object) et RELUE avant tout vidage", () => {
    expect(QUELLE).toMatch(/jsonb_build_object\(/);
    const photo = QUELLE.indexOf("relecture de la photo");
    const leeren = QUELLE.indexOf(`schluesselSchreiben(jeton, ref, EVENTLOG_ARCHIV_KEY, "[]"`);
    expect(photo).toBeGreaterThan(0);
    expect(leeren).toBeGreaterThan(photo);
  });
  it("⑭ chaque écriture est un compare-and-swap sur la version lue", () => {
    expect(QUELLE).toMatch(/where key = \$\{sqlText\(key\)\} and version = \$\{Number\(version\)\} returning key/);
    expect(QUELLE).toMatch(/and version = \$\{Number\(mat\.version\)\} returning key/);
  });
  it("⑮ le journal vif est vidé ET fondé dans la MÊME écriture : jamais un instant où il est vide et muet", () => {
    expect(QUELLE).toMatch(/schluesselSchreiben\(jeton, ref, EVENTLOG_KEY, JSON\.stringify\(\[akt\]\), vive\.version\)/);
  });
  it("⑯ aucune lecture d'un compte (auth.users), aucune adresse électronique dans la source", () => {
    expect(QUELLE).not.toMatch(/auth\.users/);
    expect(QUELLE).not.toMatch(/@gmail|@yahoo|@josan-test/);
  });
  it("⑰ la lecture seule des deux mondes est le défaut, et elle le dit", () => {
    expect(QUELLE).toMatch(/lecture seule : RIEN n'a été écrit\./);
  });
});
