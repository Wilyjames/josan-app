// AUDIT-1111 komm N1 (MAJEURE) — repository.js bestaetigen / ablehnen / erinnern : chez le
// Master, la liste FUSIONNE les copies d'un même avis envoyé à plusieurs services
// (faecherZusammenfassen) ; markGelesen traite toutes les copies (faecherGeschwister),
// mais bestaetigen/ablehnen/erinnern ne touchent que l'id visible. Après « Bestätigen »,
// la copie sœur remonte, ni accusée ni lue : la cloche reste à 1, un clic par service.
// Attendu : comme markGelesen, le geste vaut pour toutes les copies. Cas inventés, backend démo.
// ROUGE sur la prod 32i @c15b37dde7. Repris le 24.12.2026 (K7) : le geste vaut de nouveau pour toutes les copies sous
// `glocke:kopien_zusammen_1224` ; clé éteinte, la copie sœur remonte comme avant (dernier essai).
import { describe, it, expect, beforeEach, vi } from "vitest";
const S = vi.hoisted(() => ({ an: true }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => S.an && k === "glocke:kopien_zusammen_1224" }));
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../repository.js";
import { zaehleUngelesen } from "../logic.js";

const MASTER = { art: "dispo", drole: "master", kontoId: "k-admin-erfunden" };
beforeEach(() => { S.an = true; setDemo(true); setGlobalDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); });

async function zweiKopien() {
  for (const drole of ["lohn", "einsatzleiter"])
    await notificationsRepository.sende({ id: "krit-erf-1:" + drole, an: "dispo:" + drole, typ: "audit_erfunden", prioritaet: "kritisch",
      titel: "Erfundenes kritisches Ereignis", text: "Testfall", ziel: { view: "home" } });
  return (await notificationsRepository.list(MASTER)).filter((n) => n.typ === "audit_erfunden");
}

describe("AUDIT komm N1 — Master : un accusé vaut pour toutes les copies", () => {
  it("témoin : le Master voit UNE ligne, non lue", async () => {
    const l = await zweiKopien();
    expect(l).toHaveLength(1);
    expect(zaehleUngelesen(l)).toBe(1);
  });
  it("après « Bestätigen » : plus rien à lire chez le Master", async () => {
    const l = await zweiKopien();
    await notificationsRepository.bestaetigen(MASTER, l[0].quelle_id || l[0].id);
    const nach = (await notificationsRepository.list(MASTER)).filter((n) => n.typ === "audit_erfunden");
    expect(zaehleUngelesen(nach)).toBe(0);
  });
  it("clé éteinte : la copie sœur remonte, comme aujourd'hui", async () => {
    S.an = false; const l = await zweiKopien();
    await notificationsRepository.bestaetigen(MASTER, l[0].quelle_id || l[0].id);
    const nach = (await notificationsRepository.list(MASTER)).filter((n) => n.typ === "audit_erfunden");
    expect(zaehleUngelesen(nach)).toBe(1);
  });
});
