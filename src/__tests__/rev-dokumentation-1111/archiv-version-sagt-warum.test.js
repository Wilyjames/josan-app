// rev-dokumentation 7 (11.11.2026) — une pièce re-tirée dont le TEXTE change
// mais pas le plan (« in 1 Tagen » → « in 1 Tag », « 45.5 » → « 45,5 » :
// l'effet des n°10-13 de l'audit) recevait une version 2 dont la colonne
// « Geändert » de l'archive restait VIDE — `gliederungUnterschied` ne compte
// que des lignes. buch.js#versionsUnterschied dit déjà, pour ce cas,
// « Inhalt geändert, gleiche Gliederung » : l'archive le dit aussi.
import { describe, it, expect } from "vitest";
import { archivEintragBauen } from "../../modules/dokumentation/archiv.js";

const dok = (text) => ({ titel: "Dokumentation — Fuhrpark", bloecke: [
  { typ: "abschnitt", ebene: 1, titel: "KL-XX 1" },
  { typ: "tabelle", kopf: ["Termin"], zeilen: [[text]] },
] });
const basis = { abteilungId: "fuhrpark", art: "monat", schluessel: "2026-09", jetzt: new Date(2026, 8, 30, 12) };

describe("archive — une version nouvelle dit pourquoi", () => {
  it("même plan, texte changé → v2 « Inhalt geändert, gleiche Gliederung »", () => {
    const v1 = archivEintragBauen(null, { ...basis, dok: dok("TÜV fällig in 1 Tagen") });
    const v2 = archivEintragBauen(v1.archiv, { ...basis, dok: dok("TÜV fällig in 1 Tag") });
    expect(v2.neu).toBe(true);
    expect(v2.eintrag.version).toBe(2);
    expect(v2.eintrag.nummer).toBe(v1.eintrag.nummer);
    expect(v2.eintrag.unterschied).toEqual(["Inhalt geändert, gleiche Gliederung"]);
  });
  it("plan changé → la phrase des lignes, comme avant", () => {
    const v1 = archivEintragBauen(null, { ...basis, dok: dok("a") });
    const d2 = dok("a"); d2.bloecke[1].zeilen.push(["b"]);
    expect(archivEintragBauen(v1.archiv, { ...basis, dok: d2 }).eintrag.unterschied).toEqual(["KL-XX 1: 1 → 2 Zeilen"]);
  });
  it("même contenu → pas de nouvelle version", () => {
    const v1 = archivEintragBauen(null, { ...basis, dok: dok("a") });
    expect(archivEintragBauen(v1.archiv, { ...basis, dok: dok("a") }).neu).toBe(false);
  });
});
