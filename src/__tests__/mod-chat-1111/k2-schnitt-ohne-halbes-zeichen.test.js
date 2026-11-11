// ============================================================
//  11.11.2026 · audit du domaine chat · K2 — UNE COUPE AU MILIEU D'UN EMOJI.
//
//  Une citation se coupe à 140 signes (`msgZitat`), un titre de Termin à 80,
//  une question d'Umfrage à 200, un statut à 60. `slice` compte en unités
//  UTF-16 : quand la borne tombe au milieu d'un emoji, il reste une demi-paire
//  — et Postgres REFUSE un JSON qui en porte une. La citation vit dans le
//  message (`zitat`, state:msgs) : l'écriture entière était rejetée.
// ============================================================
import { describe, it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { ganzSchnitt, erstesZeichen } from "../../modules/chat/zeichen.js";
import { msgZitat, zitatLesen, ZITAT_MAX } from "../../modules/chat/msgZitat.js";
import { teamZitatVon } from "../../modules/chat/teamZitate.js";
import { statusNormal, STATUS_MAX } from "../../modules/chat/status.js";
import { terminNormal, terminText, TERMIN_TITEL_MAX, TERMIN_ORT_MAX } from "../../modules/chat/termine.js";
import { umfrageNormal, umfrageText, UMFRAGE_FRAGE_MAX, UMFRAGE_OPTION_MAX } from "../../modules/chat/umfragen.js";
import { gruppenKuerzel } from "../../modules/chat/gruppen.js";
import { pastilleInitialen } from "../../modules/chat/components/mitgliedPastille.js";

// Un texte dont l'unité n° `grenze` (comptée à partir de 1) est la PREMIÈRE moitié d'un emoji.
const mitEmojiAn = (grenze, laenge = grenze + 20) => "x".repeat(grenze - 1) + "😀" + "y".repeat(Math.max(0, laenge - grenze - 1));
const ganz = (s) => s.isWellFormed();

describe("K2 · ganzSchnitt", () => {
  it("schneidet nie mitten im Zeichen und nie länger als die Grenze", () => {
    for (const n of [1, 2, 59, 60, 139, 140]) {
      const t = ganzSchnitt(mitEmojiAn(n), n);
      expect(ganz(t), "halbes Zeichen bei " + n).toBe(true);
      expect(t.length).toBe(n - 1);
    }
    expect(ganzSchnitt("😀😀", 4)).toBe("😀😀");
    expect(ganzSchnitt("ab😀", 4)).toBe("ab😀");
    expect(ganzSchnitt("5,5 Std", 99)).toBe("5,5 Std");
    expect(ganzSchnitt(null, 5)).toBe("");
    expect(ganzSchnitt("abc", 0)).toBe("");
  });

  it("die Initiale eines Namens mit Emoji ist ein ganzes Zeichen", () => {
    expect(erstesZeichen("🚧Gleisbau")).toBe("🚧");
    expect(ganz(gruppenKuerzel("🚧 Gleisbau Nord"))).toBe(true);
    expect(gruppenKuerzel("🚧 Gleisbau Nord")).toBe("🚧G");
    expect(gruppenKuerzel("Team Süd")).toBe("TS");
    expect(gruppenKuerzel("")).toBe("?");
    expect(ganz(pastilleInitialen("😀 Probe"))).toBe(true);
    expect(pastilleInitialen("Jonas Probe")).toBe("JP");
  });
});

describe("K2 · jede Kürzung des Chats bleibt ein gültiger Text", () => {
  it("Zitat (140), auch gelesen und im Team-Faden", () => {
    const lang = mitEmojiAn(ZITAT_MAX - 1, 300);
    const z = msgZitat({ id: "m1", text: lang, from: "ma" }, "Jonas Probe");
    expect(ganz(z.text)).toBe(true);
    expect(z.text.endsWith("…")).toBe(true);
    expect(z.text.length).toBeLessThanOrEqual(ZITAT_MAX);
    expect(ganz(zitatLesen({ id: "m1", name: "Jonas", text: lang }).text)).toBe(true);
    expect(ganz(teamZitatVon({ id: "n1", wer: "Jonas", text: lang }).text)).toBe(true);
    expect(ganz(msgZitat({ id: "m2", text: "kurz" }, mitEmojiAn(80, 120)).name)).toBe(true);
  });

  it("Status (60), Termin (80/60), Umfrage (200/80)", () => {
    expect(ganz(statusNormal({ text: mitEmojiAn(STATUS_MAX) }).text)).toBe(true);
    const t = terminNormal({ titel: mitEmojiAn(TERMIN_TITEL_MAX), ort: mitEmojiAn(TERMIN_ORT_MAX) });
    expect(ganz(t.titel) && ganz(t.ort)).toBe(true);
    expect(ganz(terminText(mitEmojiAn(TERMIN_TITEL_MAX), null))).toBe(true);
    const u = umfrageNormal({ frage: mitEmojiAn(UMFRAGE_FRAGE_MAX), optionen: [mitEmojiAn(UMFRAGE_OPTION_MAX), "b"] });
    expect(ganz(u.frage) && u.optionen.every(ganz)).toBe(true);
    expect(ganz(umfrageText(mitEmojiAn(UMFRAGE_FRAGE_MAX)))).toBe(true);
  });

  it("ein unveränderter kurzer Text bleibt Zeichen für Zeichen gleich", () => {
    expect(msgZitat({ id: "m", text: "Treffpunkt 05:30 👍" }, "Jonas").text).toBe("Treffpunkt 05:30 👍");
    expect(statusNormal({ emoji: "🚧", text: "Auf der Baustelle" })).toEqual({ emoji: "🚧", text: "Auf der Baustelle" });
  });
});

describe("K2 · warum es zählt : der Server lehnt ein halbes Zeichen ab", () => {
  it("Postgres nimmt das Zitat an (vorher : 22P02 für die ganze Schreibung)", async () => {
    const db = new PGlite();
    const lang = mitEmojiAn(ZITAT_MAX - 1, 300);
    const roh = JSON.stringify({ zitat: { text: lang.slice(0, ZITAT_MAX - 1) + "…" } });
    await expect(db.query("select $1::jsonb", [roh])).rejects.toMatchObject({ code: "22P02" });
    const neu = JSON.stringify({ zitat: msgZitat({ id: "m1", text: lang }, "Jonas Probe") });
    const r = await db.query("select ($1::jsonb)->'zitat'->>'id' as id", [neu]);
    expect(r.rows[0].id).toBe("m1");
    await db.close();
  });
});
