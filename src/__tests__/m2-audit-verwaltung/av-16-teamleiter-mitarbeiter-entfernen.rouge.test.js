// M2.audit-verwaltung · AV-16 — BANC .ROUGE. Faute : src/modules/verwaltung/repository.js:3593 (carte
// torWache : mitarbeiterEntfernt n'est ni dans `je` ni dans `ohneWache` → domaine « verwaltung »).
// L'écran Stammdaten (App.jsx:19369) ouvre le bouton « × » à stammGruppeDarf("mitarbeiter") — Teamleiter
// compris (mitarbeiter.write serveur) — puis App.jsx:18646 demande la cascade `{nurPruefen:true}` : la
// porte la refuse au Teamleiter → toast d'erreur, personne n'est retiré. L'écran et la porte se contredisent.
// ATTENDU APRÈS CORRECTION : écran et porte disent la même chose (ou le bouton est fermé au Teamleiter,
// ou la cascade passe). Le banc exige la cohérence.
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import process from "node:process";
import { setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { stammGruppeDarf } from "../../lib/roles.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-16 .rouge — bouton « Mitarbeiter entfernen » ouvert, porte fermée", () => {
  afterEach(() => setVerlaufAkteur(null));
  it("Teamleiter : le bouton et la porte de la cascade disent la même chose", async () => {
    setDemo(true);
    const knopf = !!stammGruppeDarf("mitarbeiter", "teamleiter", null);
    setVerlaufAkteur({ name: "Teamleiterin Erfunden", drole: "teamleiter" });
    let tuer = true;
    try { await verwaltungRepository.mitarbeiterEntfernt("m-erf", "Teamleiterin Erfunden", "Erfunden Max", "Austritt", { nurPruefen: true }); }
    catch { tuer = false; }
    expect({ knopf, tuer }).toEqual({ knopf, tuer: knopf });   // ROUGE aujourd'hui : { knopf: true, tuer: false }
  });
});
