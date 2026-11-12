// ============================================================
//  REV-DATENCENTER 1111 · R1 — TRANCHÉ selon la recommandation (délégation
//  de le propriétaire du 10.11) : la cloche « Vorgeschlagener Zeiger wartet auf
//  Bestätigung » dit « Person ma-7 · weist nach » au lieu de la clé du
//  magasin « person ma-7 · weistNach ». L'identifiant reste (aucun nom de
//  plus dans une cloche, aucune lecture de plus). Mêmes mots que l'écran
//  (ZIEL_ART_LABEL / ZEIGER_ROLLE_LABEL de blicke.js).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { leseDatencenter } from "../../lib/dokument/leser.js";
import { ausLeserEintrag } from "../../lib/dokument/register.js";
import { registerRepository, VORSCHLAG_GLOCKE, ZEIGER_GLOCKE } from "../../modules/datencenter/registerRepository.js";
import { ZIEL_ART_LABEL, ZEIGER_ROLLE_LABEL } from "../../modules/datencenter/blicke.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { weeks, quellen, K1 as KASTEN1 } from "../../lib/dokument/__tests__/_k0-welt.js";
import { zeigerId } from "../../lib/dokument/register.js";

const JETZT = "2026-10-01T05:00:00.000Z";
beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur(null);
  const reste = await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE, ZEIGER_GLOCKE]);
  await notificationsRepository.zurueckziehenAlle(reste.map((m) => m.id));
});
async function saeen() {
  const { eintraege } = leseDatencenter({ quellen, weeks });
  const st = eintraege.map((e) => ausLeserEintrag(e, { jetzt: JETZT, von: "Semis" })).filter(Boolean);
  await registerRepository.ablegenViele(st.map((s) => s.fiche), { von: "Semis", jetzt: JETZT });
  await registerRepository.zeigerSetzenViele(st.flatMap((s) => s.zeiger), { von: "Semis", jetzt: JETZT });
}

describe("R1 · les cloches du registre parlent allemand", () => {
  it("la proposition : « Person ma-7 · weist nach »", async () => {
    await saeen();
    await registerRepository.zeigerSetzen({ wurzel: "dr:datei:f-ln", ziel: { art: "person", id: "ma-7" }, rolle: "weistNach", herkunft: "vorschlag" },
      { von: "App", jetzt: JETZT });
    const g = await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE]);
    expect(g.map((m) => m.text)).toEqual(["Person ma-7 · weist nach"]);
  });

  it("le retrait d'un rattachement confirmé : « Baustelle <id> · deckt Schichten · <motif> »", async () => {
    await saeen();
    const id = zeigerId("dr:datei:f-ln", { art: "kasten", id: KASTEN1 }, "decktSchichten");
    await registerRepository.zeigerSchliessen(id, { von: "Verwaltung Muster", jetzt: JETZT, grund: "falscher Kasten" });
    const g = await notificationsRepository.meldungenVomTyp([ZEIGER_GLOCKE]);
    expect(g).toHaveLength(1);
    expect(g[0].text.startsWith(`Baustelle ${KASTEN1} · deckt Schichten`)).toBe(true);
    expect(g[0].text).toMatch(/falscher Kasten$/);
  });

  it("les mots de la cloche sont ceux de l'écran (aucune dérive des deux copies)", async () => {
    await saeen(); let geprueft = 0;
    for (const [art, wort] of Object.entries(ZIEL_ART_LABEL)) {
      for (const [rolle, rw] of Object.entries(ZEIGER_ROLLE_LABEL)) {
        await notificationsRepository.zurueckziehenAlle((await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE])).map((m) => m.id));
        const r = await registerRepository.zeigerSetzen({ wurzel: "dr:datei:f-ln", ziel: { art, id: "X-1" }, rolle, herkunft: "vorschlag" }, { von: "App", jetzt: JETZT });
        if (!r || r.refus) continue;
        const g = await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE]);
        expect(g.map((m) => m.text), art + "/" + rolle).toContain(`${wort} X-1 · ${rw}`); geprueft++;
      }
    }
    expect(geprueft, "chaque couple accepté a été lu").toBeGreaterThan(20);
  });
});
