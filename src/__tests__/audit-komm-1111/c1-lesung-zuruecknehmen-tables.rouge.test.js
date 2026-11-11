// AUDIT-1111 komm C1 (MAJEURE latente : mode « tables » du chat, read_from.chat) —
// chat/repository.js : la façade `lesungZuruecknehmen` appelle TOUJOURS kv.lesungZuruecknehmen,
// alors que bilanz/alsGelesen suivent backends[chatBackend()]. En tables, le badge vient de
// konversation_teilnehmer.letzte_lesung_am (tables.bilanz) que personne ne recule :
// « ↩ gelesen » (MaChatSchichten.jsx) ne remet aucun non-lu. Banc de source. ROUGE sur 32i.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const src = readFileSync(fileURLToPath(new URL("../../modules/chat/repository.js", import.meta.url)), "utf8");
const fassade = (name) => { const m = src.match(new RegExp("async " + name + "\\([^)]*\\) \\{ return ([^;]+);")); return m && m[1]; };

describe("AUDIT komm C1 — « ↩ gelesen » suit le magasin du chat", () => {
  it("témoin : bilanz suit chatBackend()", () => expect(fassade("bilanz")).toMatch(/backends\[chatBackend\(\)\]/));
  it("lesungZuruecknehmen suit chatBackend()", () => expect(fassade("lesungZuruecknehmen")).toMatch(/backends\[chatBackend\(\)\]/));
});
