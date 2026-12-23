// RECHTE-1223 · zwilling:ja_nur_zustaendige_1223 (Server 662000) im Gerät : kein toter Knopf, sondern der Satz « Das entscheidet: … ». Ohne die Felder (Schalter AUS) wie gestern. Erfundene Daten.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { erlaubteAktionen, dossierZeile } from "../../modules/v2/ansicht/ausfuehrung/stand.js";
import { fragenAus, standNachricht, meine, entscheidetSatz } from "../../modules/planspielFassung/antwort/vertrag.js";
import { pauseSicht } from "../../modules/tagesbericht/pauseFragt.js";
import NetzPauseFragtKarte from "../../modules/tagesbericht/components/NetzPauseFragtKarte.jsx";
import { nichtZustaendig, jaSagen, neinSagen, vorschlagAnnehmen, fehlerKlaeren } from "../vernetzung/ausfuehren.js";
vi.mock("../vernetzung/leser.js", async (o) => ({ ...(await o()), ausfuehrerAn: () => true }));

const SATZ = "Das entscheidet: Fuhrpark, Einsatzleitung, Geschäftsführung.", zu = { darf_entscheiden: false, entscheidet: SATZ };
const auf = (id, status, mehr = {}) => ({ id, status, geste: "erfunden.geste", ablauf: "D4.erfunden.fz", schritt: "1", schluessel: `erfunden:${id}`, entwurf: {}, erstellt_am: "2026-12-22T08:00:00Z", ...mehr });

describe("Ja, Nein, Einspruch : nur wer zuständig ist", () => {
  it("ein fremder Auftrag wird nicht gesendet ; ohne die Felder geht er wie gestern hinaus", async () => {
    const porten = { ja: vi.fn(async () => ({ fehler: true, code: "42501" })), nein: vi.fn(async () => ({ status: "abgelehnt" })) };
    expect(await jaSagen(auf("a", "wartet_ja", zu), {}, porten)).toEqual({ lief: false, grund: "nicht_zustaendig", text: SATZ });
    expect(await neinSagen(auf("a", "wartet_ja", zu), "", porten)).toMatchObject({ lief: false, text: SATZ });
    expect(await vorschlagAnnehmen(auf("a", "vorschlag", zu), {}, porten)).toMatchObject({ lief: false, text: SATZ }); expect(await fehlerKlaeren(auf("a", "fehler", zu), "noch_einmal", {}, porten)).toMatchObject({ lief: false, text: SATZ });   // sonst bräche der Test : die Porten fehlen
    expect(porten.ja).not.toHaveBeenCalled(); expect(porten.nein).not.toHaveBeenCalled();
    expect(await neinSagen(auf("b", "wartet_ja"), "", porten)).toMatchObject({ lief: true });
    expect(await neinSagen(auf("c", "vorschlag", { ...zu, schluessel: "v2dossier:ent-x:1" }), "", porten)).toMatchObject({ lief: true });   // das Dossier nimmt seinen eigenen Auftrag zurück : der Server urteilt
    expect(nichtZustaendig(auf("d", "wartet_ja", { darf_entscheiden: true, entscheidet: SATZ }))).toBeNull();
  });
  it("Ausführung der Entscheidungen : keine Knöpfe, der Satz statt « Wartet auf dein Ja »", () => {
    const d = (status, mehr) => ({ id: "ent-x", phase: "entschieden", effekt: "auftrag", optionen: [], auftrag: auf("a", status, mehr) });
    for (const s of ["wartet_ja", "einspruch_frist", "vorschlag"]) { expect(erlaubteAktionen(d(s, zu))).toEqual([]); expect(dossierZeile(d(s, zu)).grund).toBe(SATZ); expect(erlaubteAktionen(d(s)).length).toBeGreaterThan(0); }
    expect(dossierZeile(d("wartet_ja")).grund).toBe("Wartet auf dein Ja");
  });
  it("Planspiel-Seite : eine gemischte Frage zeigt nur die eigenen, eine fremde nur den Satz", () => {
    const g = { ausfuehren: () => {}, text: "Erfunden" }, frage = (l) => ({ gelesen: true, ...fragenAus({ wartet_ja: l }, { gesteVon: () => g }) });
    const gemischt = frage([auf("a", "wartet_ja", zu), auf("b", "wartet_ja", { darf_entscheiden: true })]), fremd = frage([auf("a", "wartet_ja", zu)]), aus = frage([auf("a", "wartet_ja")]);
    expect(meine(gemischt.gruppen[0]).map((a) => a.id)).toEqual(["b"]); expect(entscheidetSatz(gemischt.gruppen[0])).toBe("");
    expect(standNachricht(gemischt, "r", 0).gruppen[0]).toMatchObject({ darf: ["ja", "nein"] });
    expect(standNachricht(fremd, "r", 0).gruppen[0]).toMatchObject({ darf: [], entscheidet: SATZ, grenze: SATZ });
    const alt = standNachricht(aus, "r", 0).gruppen[0]; expect(alt).toMatchObject({ darf: ["ja", "nein"], grenze: "" }); expect("entscheidet" in alt).toBe(false);
  });
  it("Pause des Netzes : ohne das Recht kein Knopf, sondern wer entscheidet", () => {
    for (const r of [{ aktiv: false, pausierbar: true }, { aktiv: true, seit: "2026-12-22T08:00:00Z" }]) {
      const offen = renderToStaticMarkup(<NetzPauseFragtKarte start={r} />), zuKarte = renderToStaticMarkup(<NetzPauseFragtKarte start={{ ...r, darf: false, entscheidet: "Das entscheidet: Administrator." }} />);
      expect(offen).toContain("<button"); expect(zuKarte).not.toContain("<button"); expect(zuKarte).toContain("Das entscheidet: Administrator.");
      expect("zu" in pauseSicht(r)).toBe(false);
    }
  });
});
