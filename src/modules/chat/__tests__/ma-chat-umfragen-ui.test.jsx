// ============================================================
//  07.11.2026 · B.ma2 · t-2 — les Umfragen côté écran (chat MA).
//  ① les bornes sont celles du serveur (20261108220100)
//  ② normalisation et refus avant envoi (question, 2 à 10, doublons)
//  ③ la carte du serveur ; le geste (une réponse / plusieurs) ; l'état optimiste ; les parts
//  ④ le rendu : la carte (ouverte, close, Nur-Ansicht) et le formulaire
//  ⑤ le message porte umfrageId (baueChatNachricht) ; le fil MA monte carte et formulaire ;
//     une Umfrage ne se réécrit pas ; Team DISPO n'est pas touché
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { UMFRAGE_FRAGE_MAX, UMFRAGE_OPTION_MAX, UMFRAGE_MAX, umfrageNormal, umfrageFehler, umfrageText, umfragenKarte, naechsteWahl, wahlAnwenden, anteil, neueUmfrageId, umfrageSchluessel } from "../umfragen.js";
import { UmfrageKarte, UmfrageErstellen } from "../components/ChatUmfrage.jsx";
import { baueChatNachricht } from "../logic.js";

const tt = (s) => s;
const SQL = readFileSync(new URL("../../../../supabase/migrations/20261108220100_ma_chat_umfragen.sql", import.meta.url), "utf8");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ZEILE = { id: "umf-0001", frage: "Wann?", optionen: ["6 Uhr", "7 Uhr"], mehrfach: false, von_name: "Anna Arndt", eigene: true,
  geschlossen: false, stimmen: [1, 2], meine: [1], waehler: 3, namen: [["Ben"], ["Anna", "Cem"]] };

describe("Umfragen MA · écran", () => {
  it("① les bornes du serveur", () => {
    expect(UMFRAGE_FRAGE_MAX).toBe(200); expect(SQL).toContain("char_length(frage) between 1 and 200");
    expect(UMFRAGE_OPTION_MAX).toBe(80); expect(SQL).toContain("char_length(o) > 80");
    expect(UMFRAGE_MAX).toBe(10); expect(SQL).toContain("cardinality(optionen) between 2 and 10");
    expect(neueUmfrageId()).toMatch(/^[A-Za-z0-9_-]{6,80}$/);
    expect(umfrageSchluessel("s_w45_b0_t1")).toMatch(/^(demo:)?chat:konv:s_w45_b0_t1$/);
  });

  it("② normalisation et refus avant envoi", () => {
    expect(umfrageNormal({ frage: "  Wann \n los? ", optionen: [" a ", "", "b"] })).toEqual({ frage: "Wann los?", optionen: ["a", "b"], mehrfach: false });
    expect(umfrageFehler({ frage: "", optionen: ["a", "b"] })).toBe("Frage fehlt");
    expect(umfrageFehler({ frage: "x", optionen: ["a", " "] })).toBe("Mindestens zwei Antworten");
    expect(umfrageFehler({ frage: "x", optionen: Array.from({ length: 11 }, (_, i) => "o" + i) })).toBe("Höchstens zehn Antworten");
    expect(umfrageFehler({ frage: "x", optionen: ["Ja", "ja"] })).toBe("Antworten doppelt");
    expect(umfrageFehler({ frage: "x", optionen: ["Ja", "Nein"] })).toBe(null);
    expect(umfrageText(" Wann? ")).toBe("📊 Umfrage: Wann?");
  });

  it("③ carte, geste, optimiste, parts", () => {
    const u = umfragenKarte([ZEILE, null, { id: "x" }]).get("umf-0001");
    expect(u).toMatchObject({ vonName: "Anna Arndt", stimmen: [1, 2], meine: [1], waehler: 3 });
    expect(naechsteWahl(u, 0)).toEqual([0]);
    expect(naechsteWahl(u, 1)).toEqual([]);
    expect(naechsteWahl({ ...u, mehrfach: true }, 0)).toEqual([0, 1]);
    expect(naechsteWahl({ ...u, mehrfach: true }, 1)).toEqual([]);
    const n = wahlAnwenden(u, [0], "Anna");
    expect(n).toMatchObject({ meine: [0], stimmen: [2, 1], waehler: 3 });
    expect(n.namen).toEqual([["Ben", "Anna"], ["Cem"]]);
    expect(wahlAnwenden(u, [], "Anna")).toMatchObject({ waehler: 2, stimmen: [1, 1] });
    expect(anteil(u, 1)).toBe(67);
    expect(anteil({ ...u, waehler: 0 }, 1)).toBe(0);
  });

  it("④ le rendu", () => {
    const u = umfragenKarte([ZEILE]).get("umf-0001");
    const offen = renderToStaticMarkup(<UmfrageKarte um={u} tt={tt} onWaehlen={() => {}} onSchliessen={() => {}} />);
    expect(offen).toContain("Wann?"); expect(offen).toContain("7 Uhr"); expect(offen).toContain("67 %");
    expect(offen).toContain("3 Personen haben abgestimmt"); expect(offen).toContain("Umfrage beenden");
    expect(offen).not.toContain("disabled");
    const zu = renderToStaticMarkup(<UmfrageKarte um={{ ...u, geschlossen: true }} tt={tt} onWaehlen={() => {}} onSchliessen={() => {}} />);
    expect(zu).toContain("Umfrage beendet"); expect(zu).not.toContain("Umfrage beenden<"); expect(zu).toContain("disabled");
    const nur = renderToStaticMarkup(<UmfrageKarte um={u} tt={tt} gesperrt onWaehlen={() => {}} onSchliessen={() => {}} />);
    expect(nur).toContain("disabled"); expect(nur).not.toContain("Umfrage beenden");
    expect(renderToStaticMarkup(<UmfrageKarte um={null} tt={tt} />)).toBe("");
    const f = renderToStaticMarkup(<UmfrageErstellen tt={tt} onErstellen={async () => {}} onAbbrechen={() => {}} />);
    expect(f).toContain("Neue Umfrage"); expect(f).toContain("Antwort 2"); expect(f).toContain("Mehrere Antworten erlauben");
    expect(f).toContain("Frage fehlt");
  });

  it("⑤ le message porte umfrageId ; le fil MA monte ; Team DISPO non touché", () => {
    expect(baueChatNachricht({ text: "📊 Umfrage: Wann?", umfrageId: "umf-0001" }).umfrageId).toBe("umf-0001");
    expect("umfrageId" in baueChatNachricht({ text: "Hallo" })).toBe(false);
    const ma = lies("../components/MaChatSchichten.jsx");
    expect(ma).toContain("<UmfrageKarte um={um.von(m.umfrageId)}");
    expect(ma).toContain("<UmfrageErstellen tt={tt} onErstellen={umfrageSenden}");
    expect(ma).toContain("&& !m.umfrageId;");
    expect(ma).toContain('sendeSchluessel: "umfrage:" + id');
    for (const p of ["../components/DispoChatFaeden.jsx", "../../dispoteam/components/TeamChat.jsx"]) expect(lies(p)).not.toContain("Umfrage");
  });
});
