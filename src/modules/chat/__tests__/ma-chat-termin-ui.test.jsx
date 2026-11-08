// ============================================================
//  07.11.2026 · B.ma2 · t-4 — le Termin (RSVP) côté écran (chat MA).
//  ① les bornes sont celles du serveur (20261108220300)
//  ② date et heure → début ; refus avant envoi ; texte de repli ; chip du calendrier
//  ③ la carte du serveur ; l'état optimiste de la Zusage
//  ④ le rendu : carte (ouverte, déjà zugesagt, abgesagt, Nur-Ansicht) et formulaire
//  ⑤ le message porte terminId ; le fil MA monte carte et formulaire ; un Termin ne se
//     réécrit pas ; Team DISPO n'est pas touché
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { renderToStaticMarkup } from "react-dom/server";
import { TERMIN_TITEL_MAX, TERMIN_ORT_MAX, beginnAus, morgenVorschlag, terminNormal, terminFehler, terminText, kalenderBlatt, wannText, termineKarte, zusageAnwenden, neueTerminId, terminSchluessel } from "../termine.js";
import { TerminKarte, TerminErstellen } from "../components/ChatTermin.jsx";
import { baueChatNachricht } from "../logic.js";

const tt = (s) => s;
/** Un fichier du lot référence-t-il le module dispoteam (import, require, nom du panneau) ? */
const bezugAufDispoteam = (src) => /dispoteam|DispoTeamPanel/i.test(src);
const SQL = readFileSync(new URL("../../../../supabase/migrations/20261108220300_ma_chat_termine.sql", import.meta.url), "utf8");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const B = new Date(2026, 10, 8, 7, 0).toISOString();
const ZEILE = { id: "ter-0001", titel: "Sicherheitsunterweisung", beginn: B, ort: "BS-021", von_name: "Anna Arndt", eigene: true, abgesagt: false, zusagen: 2, meine: false, namen: ["Ben", "Cem"] };

describe("Termin MA · écran", () => {
  it("① les bornes du serveur", () => {
    expect(TERMIN_TITEL_MAX).toBe(80); expect(SQL).toContain("char_length(titel) between 1 and 80");
    expect(TERMIN_ORT_MAX).toBe(60); expect(SQL).toContain("char_length(ort) between 1 and 60");
    expect(SQL).toContain("now() - interval '1 day'"); expect(SQL).toContain("now() + interval '365 days'");
    expect(neueTerminId()).toMatch(/^[A-Za-z0-9_-]{6,80}$/);
    expect(terminSchluessel("s_w45_b0_t1")).toMatch(/^(demo:)?chat:konv:s_w45_b0_t1$/);
  });

  it("② début, refus, texte, calendrier", () => {
    expect(beginnAus("2026-11-08", "07:00")).toBe(B);
    expect(beginnAus("2026-02-31", "07:00")).toBe(null);
    expect(beginnAus("", "07:00")).toBe(null);
    const v = morgenVorschlag(new Date(2026, 10, 7, 21, 0));
    expect(v).toEqual({ datum: "2026-11-08", uhrzeit: "07:00" });
    expect(terminNormal({ titel: "  Sicherheits-\n unterweisung ", ort: "  " })).toEqual({ titel: "Sicherheits- unterweisung", ort: null });
    const jetzt = new Date(2026, 10, 7, 21, 0).getTime();
    expect(terminFehler({ titel: "", beginn: B }, jetzt)).toBe("Name des Termins fehlt");
    expect(terminFehler({ titel: "x", beginn: null }, jetzt)).toBe("Datum und Uhrzeit wählen");
    expect(terminFehler({ titel: "x", beginn: new Date(2026, 10, 5).toISOString() }, jetzt)).toBe("Der Termin liegt in der Vergangenheit");
    expect(terminFehler({ titel: "x", beginn: new Date(2028, 0, 1).toISOString() }, jetzt)).toBe("Höchstens ein Jahr im Voraus");
    expect(terminFehler({ titel: "x", beginn: B }, jetzt)).toBe(null);
    expect(kalenderBlatt(B)).toEqual({ monat: "NOV", tag: "08" });
    expect(wannText(B)).toMatch(/08\.11\. · 07:00$/);
    expect(terminText(" Unterweisung ", B)).toMatch(/^📅 Termin: Unterweisung · .*07:00$/);
  });

  it("③ carte et état optimiste", () => {
    const t = termineKarte([ZEILE, null, { id: "x" }]).get("ter-0001");
    expect(t).toMatchObject({ vonName: "Anna Arndt", zusagen: 2, meine: false, ort: "BS-021" });
    const ja = zusageAnwenden(t, true, "Anna");
    expect(ja).toMatchObject({ meine: true, zusagen: 3 }); expect(ja.namen).toEqual(["Ben", "Cem", "Anna"]);
    expect(zusageAnwenden(ja, false, "Anna")).toMatchObject({ meine: false, zusagen: 2, namen: ["Ben", "Cem"] });
    expect(zusageAnwenden(t, false, "Anna")).toBe(t);
  });

  it("④ le rendu", () => {
    const t = termineKarte([ZEILE]).get("ter-0001");
    const offen = renderToStaticMarkup(<TerminKarte termin={t} tt={tt} onZusagen={() => {}} onAbsagen={() => {}} />);
    expect(offen).toContain("NOV"); expect(offen).toContain(">08<"); expect(offen).toContain("Sicherheitsunterweisung");
    expect(offen).toContain("BS-021"); expect(offen).toContain("2 Zusagen"); expect(offen).toContain(">Zusagen<");
    expect(offen).toContain("Termin absagen"); expect(offen).not.toContain("disabled");
    expect(renderToStaticMarkup(<TerminKarte termin={{ ...t, meine: true, zusagen: 1 }} tt={tt} onZusagen={() => {}} />)).toContain("Zugesagt ✓");
    const ab = renderToStaticMarkup(<TerminKarte termin={{ ...t, abgesagt: true }} tt={tt} onZusagen={() => {}} onAbsagen={() => {}} />);
    expect(ab).toContain("Abgesagt"); expect(ab).not.toContain("Termin absagen"); expect(ab).not.toContain(">Zusagen<");
    const nur = renderToStaticMarkup(<TerminKarte termin={t} tt={tt} gesperrt onZusagen={() => {}} onAbsagen={() => {}} />);
    expect(nur).toContain("disabled"); expect(nur).not.toContain("Termin absagen");
    expect(renderToStaticMarkup(<TerminKarte termin={null} tt={tt} />)).toBe("");
    const f = renderToStaticMarkup(<TerminErstellen tt={tt} onErstellen={async () => {}} onAbbrechen={() => {}} />);
    expect(f).toContain("Termin erstellen"); expect(f).toContain('type="date"'); expect(f).toContain('type="time"');
    expect(f).toContain("Ort (optional)"); expect(f).toContain("Name des Termins fehlt");
  });

  it("⑤ le message porte terminId ; le fil MA monte ; Team DISPO non touché", () => {
    expect(baueChatNachricht({ text: "📅 Termin: x", terminId: "ter-0001" }).terminId).toBe("ter-0001");
    expect("terminId" in baueChatNachricht({ text: "Hallo" })).toBe(false);
    const ma = lies("../components/MaChatSchichten.jsx");
    expect(ma).toContain("<TerminKarte termin={ter.von(m.terminId)}");
    expect(ma).toContain("<TerminErstellen tt={tt} onErstellen={terminSenden}");
    expect(ma).toContain("&& !m.terminId;");
    expect(ma).toContain('sendeSchluessel: "termin:" + id');
    expect(ma).toContain('data-anker="ma-chat.anhaengen.termin"');
    // 08.11.2026 · garde réécrit (décision B ; comme ⑥ de ma-chat-sprache-ui) : l'ancien `git diff d853e899c1 --
    // src/modules/dispoteam` mesurait un COMMIT FIXE, donc tout changement de dispoteam par un AUTRE lot (rouges de
    // bancs : DatumFeld, titres S38 ; KOMM) le rougissait. L'intention de ⑤ : le lot TERMIN ne touche pas Team DISPO.
    // Mesuré sur les fichiers de CE lot : aucun ne référence dispoteam ; DispoChatFaeden reste identique à d853e899c1.
    for (const f of ["../termine.js", "../components/ChatTermin.jsx", "../../../../supabase/migrations/20261108220300_ma_chat_termine.sql"])
      expect(bezugAufDispoteam(lies(f)), f + " ne référence pas dispoteam").toBe(false);
    const diff = execSync("git diff --name-only d853e899c1 -- src/modules/chat/components/DispoChatFaeden.jsx", { encoding: "utf8" }).trim();
    expect(diff).toBe("");
  });
  it("⑤bis témoin : le garde voit un import ou une mention de dispoteam par un fichier du lot (mutants)", () => {
    expect(bezugAufDispoteam('import { x } from "../../dispoteam/hooks.js";')).toBe(true);
    expect(bezugAufDispoteam('const p = require("../dispoteam/logic");')).toBe(true);
    expect(bezugAufDispoteam("// appelle DispoTeamPanel")).toBe(true);
    expect(bezugAufDispoteam('import { baueChatNachricht } from "../logic.js";')).toBe(false);
  });
});
