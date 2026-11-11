// ROUGE VOULU (audit transverse 11.11 ; ancien constat AUDIT-BUSINESS-2026-10-30 G21) :
// src/modules/audit/components/AuditMappe.jsx ~l.520 promet « Die Mappe übergibt ihren Umfang
// und ihre Lücken » au Nachweis-Paket, mais le bouton n'appelle que onGehZu("datencenter")
// sans rien transmettre ; DatencenterNachweisPaket repart de zéro. Texte faux.
// À verdir : transmettre {umfang, luecken} au Datencenter, ou retirer la promesse.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const lire = (f) => readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..", f), "utf8");

describe("T-14 · AuditMappe ne promet pas une remise qui n'existe pas", () => {
  it("promesse « übergibt ihren Umfang » ⇒ le bouton transmet quelque chose", () => {
    const src = lire("modules/audit/components/AuditMappe.jsx");
    const promet = /übergibt ihren Umfang/.test(src);
    const transmet = /onGehZu\("datencenter",\s*\{/.test(src);
    expect(!promet || transmet).toBe(true);
  });
});
