// ============================================================
//  t-mateam · V-03 (Vidéo, démo palette) — des fils annoncés avec des messages (pastille 3) s'ouvraient
//  sur « Noch keine Nachrichten » : le seed annonçait les lignes, aucun message n'existait sous leurs ids.
//  TRANCHÉ : le seed porte aussi les messages de CHAQUE fil annoncé (faeden, clé = id de la ligne :
//  id de Baustelle, ou konvId d'Abteilung) ; le dépôt de démo du chat les lit dans le monde palette
//  (chat/repository.js → M1.t-chat, faute routée).
//  ① chaque Baustelle avec un dernier message, chaque fil d'Abteilung a son fil ;
//  ② au moins autant de messages que la pastille (non-lus) et que « anzahl » ;
//  ③ le dernier message du fil EST celui de la ligne (texte, auteur, heure) ;
//  ④ les messages sont rangés dans le temps et ne portent ni nom réel ni donnée de paie (forme MA-n).
// ============================================================
import { describe, it, expect } from "vitest";
import { SEED_MA_TEAM_B1 as S } from "../seedPalette.maTeamB1.js";

const F = S.faeden || {};
describe("V-03 · le seed palette : chaque fil annoncé a ses messages", () => {
  it("① un fil par ligne annoncée", () => {
    for (const id of Object.keys(S.letzte)) expect(F[id], id).toBeTruthy();
    for (const a of S.abtFaeden) expect(F[a.konvId], a.konvId).toBeTruthy();
  });
  it("② au moins la pastille et anzahl", () => {
    for (const [id, n] of Object.entries(S.unread)) expect(F[id].length, id).toBeGreaterThanOrEqual(n);
    for (const a of S.abtFaeden) expect(F[a.konvId].length, a.konvId).toBeGreaterThanOrEqual(Math.max(a.anzahl, a.ungelesen));
  });
  it("③ le dernier message est celui de la ligne", () => {
    for (const [id, l] of Object.entries(S.letzte)) { const z = F[id][F[id].length - 1]; expect([z.von, z.text, z.ts], id).toEqual([l.von, l.text, l.ts]); }
    for (const a of S.abtFaeden) { const z = F[a.konvId][F[a.konvId].length - 1]; expect([z.von, z.text, z.ts], a.konvId).toEqual([a.letzterVon, a.letzterText, a.letzteTs]); }
  });
  it("④ dans l'ordre du temps, auteurs anonymes", () => {
    for (const [id, l] of Object.entries(F)) {
      const ts = l.map((m) => m.ts); expect([...ts].sort(), id).toEqual(ts);
      for (const m of l) expect(m.von, id).toMatch(/^(MA-\d+|Disposition|LN-Management|Kraftstoff|Qualitätsstelle|Einsatzleitung|Materialwirtschaft|Verwaltung)$/);
    }
  });
});
