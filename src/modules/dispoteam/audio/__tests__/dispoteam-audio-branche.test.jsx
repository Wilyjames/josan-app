// ============================================================
//  06.11.2026 · DISPO-TEAM — SPRACHNACHRICHTEN BRANCHÉES (le propriétaire :
//  « il faut tout brancher »). Le contrat dans logic.js, la bulle et le
//  micro dans le panneau, la cloche. Noms et adresses ERFUNDEN.
//  ROUGE tant que dispoteam-modern n'a pas branché les 7 points de
//  audio/BRANCHEMENT.md ; VERT ensuite — c'est la preuve du branchement.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../data/queryClient.js";
import { MEM, setDemo, sGet } from "../../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../../lib/verlauf.js";
import { _resetDemo } from "../../../notifications/repository.js";
import { praesenzLeeren } from "../../praesenzSpeicher.js";
import DispoTeamPanel from "../../components/DispoTeamPanel.jsx";
import { nachrichtBauen, nachrichtFehler, composerArten, anzeigeArt, dmGlocke, nachrichtVorschau, NACHRICHTEN_KEY } from "../../logic.js";
import { dispoNachrichtenRepository } from "../../repository.js";
import { audioNachricht } from "../vertrag.js";

const P = {
  tl: { email: "tom.leiter@example.test", name: "Tom Leiter", drole: "teamleiter", id: "k-tom" },
  ei: { email: "eva.einsatz@example.test", name: "Eva Einsatz", drole: "einsatzleiter", id: "k-eva" },
};
const TOM = { email: "tom.leiter@example.test", name: "Tom Leiter", drole: "teamleiter", kontoId: "k-tom" };
const anEva = [{ email: "eva.einsatz@example.test", id: "k-eva" }];
const A = audioNachricht({ dateiId: "sn-1", mime: "audio/webm;codecs=opus", dauerMs: 42000, wellenform: [0.2, 1, 0.4] });
const mal = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo(); praesenzLeeren();
  setVerlaufAkteur({ name: "Tom Leiter", rolle: "Teamleiter", drole: "teamleiter" });
});

describe("Sprachnachricht dans logic.js", () => {
  it("nachrichtBauen garde art et audio, et le texte de repli", () => {
    const m = nachrichtBauen({ id: "a1", von: TOM, an: anEva, ...A });
    expect(m.art).toBe("audio");
    expect(m.audio).toEqual(A.audio);
    expect(m.text).toBe("🎤 Sprachnachricht (0:42)");
    expect(anzeigeArt(m, P)).toBe("audio");
  });
  it("refuse un audio sans fichier, d'un type hors liste, ou sans champ audio", () => {
    expect(() => nachrichtBauen({ von: TOM, an: anEva, ...A, audio: { ...A.audio, dateiId: "" } })).toThrow("ohne Datei");
    expect(() => nachrichtBauen({ von: TOM, an: anEva, ...A, audio: { ...A.audio, mime: "text/html" } })).toThrow("Audioformat");
    expect(() => nachrichtBauen({ von: TOM, an: anEva, art: "audio", text: "x" })).toThrow("Sprachnachricht fehlt");
    expect(nachrichtFehler({ from: "a@example.test", to: ["b@example.test"], art: "audio", text: "x", audio: A.audio })).toBeNull();
  });
  it("l'aperçu de la ligne lit le texte de repli (point 7, déjà vrai sans changement)", () => {
    const v = nachrichtVorschau({ id: "a9", from: TOM.email, ts: "2026-11-06T10:00:00Z", ...A }, TOM);
    expect(v.inhalt).toBe("🎤 Sprachnachricht (0:42)");
  });
  it("audio n'est pas un mode du composer (c'est le micro)", () => {
    expect(composerArten("teamleiter")).not.toContain("audio");
    expect(composerArten("lohn")).toHaveLength(5);
  });
  it("la cloche et le push : « Sprachnachricht von <Vorname> », jamais le contenu", () => {
    const g = dmGlocke({ id: "a1", from: TOM.email, fromName: "Tom Leiter", ...A }, "k-eva");
    expect(g.titel).toBe("Sprachnachricht von Tom Leiter");
    expect(JSON.stringify(g)).not.toContain("sn-1");
  });
  it("le dépôt passe par le repository existant", async () => {
    const r = await dispoNachrichtenRepository.senden({ id: "a2", von: TOM, vonName: "Tom Leiter", an: anEva, ...A });
    expect(r.nachricht.audio.dateiId).toBe("sn-1");
    expect((await sGet(NACHRICHTEN_KEY, [])).find((x) => x.id === "a2").art).toBe("audio");
  });
});

describe("Sprachnachricht dans le panneau", () => {
  const msg = { id: "a3", from: "eva.einsatz@example.test", fromId: "k-eva", fromName: "Eva Einsatz", to: [TOM.email], toIds: ["k-tom"], cc: [], ts: "2026-11-06T10:00:00Z", readBy: [], ...A };
  const panel = (msgs) => mal(<DispoTeamPanel ich={TOM} dispoProfiles={P} dispoMsgs={msgs} praesenz={{}} start="eva.einsatz@example.test" onListe={() => {}} onClose={() => {}} />);
  it("la bulle audio remplace le texte de repli", () => {
    const h = panel([msg]);
    expect(h).toContain('aria-label="Sprachnachricht, 0:42"');
    expect(h).toContain('data-art="audio"');
    expect(h).not.toContain('<div class="dt-text">🎤');
  });
  it("le composer porte le micro", () => {
    expect(panel([])).toContain('aria-label="Sprachnachricht aufnehmen"');
  });
});
