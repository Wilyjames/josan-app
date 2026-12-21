// ============================================================
//  KOMM · patch B4 de jeton (08e40a60a5) — couture jeton R1–R3 du k97p. MONDE INVENTÉ (comptes et e-mails neutres).
//   B4-1 (notifications/logic.js) : une cloche du Tagesbericht offre son geste (« Im Tagesbericht lesen »…) ;
//         AUS = hier : sans cloche du Tagesbericht (le serveur n'en écrit que sous la clé dialog), les gestes d'hier ;
//   B4-2 (kommRubriken.js) : la ligne d'une cloche « Braucht GF » / « Weitergabe » porte son `typ` et tombe sous
//         « Aufgaben » (R2 : sans `typ`, la règle était morte) ; AUS = hier : toute autre ligne, l'objet et le filtre d'hier ;
//   B4-3 (KommTeam.jsx → b4Termine.js) : sous tagesbericht:dialog et dans un fil à deux, les Termine du fil à deux EN
//         PLUS ; AUS : 0 lecture du fil à deux, la lecture d'hier une fois, aucune relance (dépendance `[dmFaden]`).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { aktionenFuer } from "../../notifications/logic.js";
import { mitteilungZeile, mitteilungenFiltern } from "../komm/kommRubriken.js";
import { b4DmFaden, b4TermineLesen } from "../komm/b4Termine.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { tagesberichtDialogAn } from "../../tagesbericht/schalter.js";

const JETZT = new Date("2026-11-26T10:00:00Z").getTime();
const glocke = (typ, extra = {}) => ({ id: "n-" + typ, typ, an: "dispo", titel: "Titel", text: "Text", created_at: "2026-11-26T09:00:00Z", daten: {}, ...extra });
const ZEILE_HIER = ["aufgabe", "chat", "erwaehnt", "id", "ini", "pv", "pvIc", "tags", "titel", "tm", "ungelesen", "wer", "ziel"];
afterEach(() => schalterLeserSetzen(null));

describe("B4-1 · les gestes d'une cloche du Tagesbericht", () => {
  it.each([
    ["tagesbericht_rueckmeldung", "Im Tagesbericht lesen"],
    ["tagesbericht_antwort", "Antwort lesen"],
    ["tagesbericht_braucht_gf", "Offene Punkte"],
    ["tagesbericht_weitergabe", "Annehmen oder ablehnen"],
  ])("AN (le serveur l'écrit sous dialog) : %s → « %s »", (typ, label) => {
    expect(aktionenFuer(glocke(typ)).map((a) => a.label)).toContain(label);
  });
  it("AUS = hier : une cloche d'un autre type garde ses gestes d'hier (aucun geste du Tagesbericht)", () => {
    for (const typ of ["nachricht", "tankbeleg_fehlt", "bestaetigung_offen"]) {
      const labels = aktionenFuer(glocke(typ)).map((a) => a.label);
      expect(labels.some((l) => /Tagesbericht|Offene Punkte|Annehmen oder ablehnen|Antwort lesen/.test(l)), typ).toBe(false);
    }
    expect(aktionenFuer(glocke("nachricht")).map((a) => a.label)).toContain("Antworten");
  });
});

describe("B4-2 · « Aufgaben » : les cloches Braucht GF et Weitergabe (R2)", () => {
  it("AN : la ligne porte son typ, et le filtre « Aufgaben » la garde (ROUGE sans typ)", () => {
    const zeilen = ["tagesbericht_braucht_gf", "tagesbericht_weitergabe", "tagesbericht_rueckmeldung"].map((t) => mitteilungZeile(glocke(t), JETZT));
    expect(zeilen.map((z) => z.typ)).toEqual(["tagesbericht_braucht_gf", "tagesbericht_weitergabe", "tagesbericht_rueckmeldung"]);
    expect(mitteilungenFiltern(zeilen, "aufgaben").map((z) => z.id)).toEqual(["n-tagesbericht_braucht_gf", "n-tagesbericht_weitergabe"]);
  });
  it("AUS = hier : une autre cloche → l'objet d'hier (mêmes clés, aucun typ) et le filtre d'hier", () => {
    const z = mitteilungZeile(glocke("nachricht"), JETZT);
    expect(Object.keys(z).sort()).toEqual(ZEILE_HIER);
    const aufgabe = mitteilungZeile(glocke("nachricht", { id: "n-aufgabe", daten: { art: "aufgabe" } }), JETZT);
    expect(mitteilungenFiltern([z, aufgabe], "aufgaben").map((x) => x.id)).toEqual([aufgabe.id]);
  });
});

describe("B4-3 · les Termine du fil à deux (R1)", () => {
  const PERSONEN = [{ email: "konto.b@b4.test", kontoId: "kb" }];
  const server = () => ({ termineLesen: vi.fn(async (f) => [{ id: "t-" + f }]) });

  it("AUS (clé dialog absente) : 0 lecture du fil à deux, la lecture d'hier une seule fois", async () => {
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an" }));
    expect(tagesberichtDialogAn()).toBe(false);
    const dm = b4DmFaden(tagesberichtDialogAn(), "dm:konto.b@b4.test", PERSONEN, "ka");
    expect(dm).toBeNull();
    const s = server();
    expect(await b4TermineLesen(s, "dispo:alle", dm)).toEqual([{ id: "t-dispo:alle" }]);
    expect(s.termineLesen.mock.calls).toEqual([["dispo:alle"]]);
  });
  it("AN (module + dialog) dans un fil à deux : le fil du groupe ET le fil à deux (kontoId triés)", async () => {
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:dialog": "an" }));
    const dm = b4DmFaden(tagesberichtDialogAn(), "dm:konto.b@b4.test", PERSONEN, "ka");
    expect(dm).toBe("dispo:dm:ka:kb");
    const s = server();
    expect(await b4TermineLesen(s, "dispo:alle", dm)).toEqual([{ id: "t-dispo:alle" }, { id: "t-dispo:dm:ka:kb" }]);
    expect(s.termineLesen).toHaveBeenCalledTimes(2);
  });
  it("AN hors d'un fil à deux, ou compte inconnu : rien en plus", () => {
    expect(b4DmFaden(true, "gruppe:x", PERSONEN, "ka")).toBeNull();
    expect(b4DmFaden(true, "dm:inconnu@b4.test", PERSONEN, "ka")).toBeNull();
    expect(b4DmFaden(true, "dm:konto.b@b4.test", PERSONEN, null)).toBeNull();
  });
  it("KommTeam : la lecture passe par b4DmFaden(tagesberichtDialogAn(), …) et ne dépend QUE de [dmFaden]", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/dispoteam/komm/KommTeam.jsx"), "utf8");
    const zeile = src.split("\n").find((l) => l.includes("const termLaden = useCallback("));
    expect(zeile).toMatch(/const dmFaden = b4DmFaden\(tagesberichtDialogAn\(\), cur, personen, ich && ich\.kontoId\)/);
    expect(zeile).toMatch(/b4TermineLesen\(kommServer, FADEN_GRUPPE, dmFaden\)[^\n]*\[dmFaden\]\);$/);
    // la seule autre lecture des Termine : celle du Termin du Zielgespräch (c2c4 R5), sous SA clé (dmTerminFaden → null hors clé)
    expect(src.match(/kommServer\.termineLesen\(/g) || []).toHaveLength(1);
    expect(src).toMatch(/const tFaden = dmTerminFaden\(uFaden\); useEffect\(\(\) => \{ if \(!tFaden\) return undefined;[^\n]*kommServer\.termineLesen\(tFaden\)/);
  });
});
