// ============================================================
//  09.11.2026 · KOMM-12 · lot ④ — « Kopieren » et « Weiterleiten » côté Dispo, sans migration :
//   ① la marque « ↪ Weitergeleitet » : posée, relue, jamais doublée (un transfert de transfert garde UNE marque) ;
//   ② les fils permis : Ganzes Team, Alle si j'y écris, groupes Team, collègues — pas les fils fermés par le serveur,
//      ni ceux des Mitarbeiter / chantiers ; au plus 5 ;
//   ③ un message retiré ne se copie ni ne se transfère ;
//   ④ câblage : chaque fil par SON chemin d'envoi habituel, le menu de bulle, la fenêtre sous body, lecture seule = rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { WEITER_MARKE, WEITER_MAX, weiterQuelle, weiterText, weiterLesen, weiterZiele } from "../komm/weiterleiten.js";

const K = readFileSync(new URL("../komm/KommTeam.jsx", import.meta.url), "utf8");

describe("KOMM-12 ④ · copier et transférer", () => {
  it("① la marque", () => {
    expect(weiterText(" Hallo\nWelt ")).toBe(WEITER_MARKE + "\nHallo\nWelt");
    expect(weiterLesen(weiterText("Hallo"))).toEqual({ weiter: true, text: "Hallo" });
    expect(weiterLesen("Hallo")).toEqual({ weiter: false, text: "Hallo" });
    expect(weiterLesen(null)).toEqual({ weiter: false, text: "" });
    const zweimal = weiterText(weiterQuelle({ text: weiterText("Hallo") }));
    expect(zweimal.split(WEITER_MARKE).length - 1).toBe(1);
    expect(weiterQuelle({ titel: "Titel", text: "Text" })).toBe("Titel\nText");
  });
  it("② les fils permis", () => {
    const z = [{ id: "team" }, { id: "alle" }, { id: "g:1" }, { id: "dm:a@x" }, { id: "ma:1" }, { id: "bs:1" }, { id: "brett" },
      { id: "archiv-showroom", archiviert: true }, { id: "g:2", archiviert: true }, { id: "dm:b@x", archiviert: true, persoenlich: true }];
    expect(weiterZiele(z, { alleDarf: true }).map((x) => x.id)).toEqual(["team", "alle", "g:1", "dm:a@x", "dm:b@x"]);
    expect(weiterZiele(z).map((x) => x.id)).not.toContain("alle");
    expect(weiterZiele(z, { ohne: "team" }).map((x) => x.id)).not.toContain("team");
    expect(WEITER_MAX).toBe(5);
  });
  it("③ un message retiré ne part pas", () => {
    expect(weiterQuelle({ text: "x", zurueckgezogen: true })).toBe("");
    expect(weiterQuelle({ text: "x", zurueckgezogen_am: "2026-11-09" })).toBe("");
    expect(weiterQuelle(null)).toBe("");
  });
  it("④ câblage KommTeam", () => {
    expect(K).toContain('await dispoGruppeRepository.senden(meinIch, neueId(), { text: t, art: "nachricht"');
    expect(K).toContain("await kommServer.alleSenden(neueAlleId(), alleInhalt(alleKanalText(t), {}), { nurLesen });");
    expect(K).toContain("await gruppenServer.senden(zid.slice(2), neueGruppenNachrichtId(), gruppenText(t), false, null);");
    expect(K).toContain("const r = await dispoNachrichtenRepository.senden({ id: neueId(), von: { email: ich.email, kontoId: ich.kontoId }");
    expect(K).toContain('data-anker="team.kopieren"');
    expect(K).toContain('data-anker="team.weiterleiten"');
    expect(K).toContain("(gVerw || dgVerw || alleVerw || weiter || info) && !nurLesen && createPortal(");
    expect(K).toContain(": weiter ? <WeiterleitenDialog");
    expect(K).toContain("onWeiterleiten={nurLesen ? null : (roh) => setWeiter(weiterQuelle(roh))}");
    expect(K).toContain('{wl.weiter && <span className="km-weiter-marke"');
  });
});
