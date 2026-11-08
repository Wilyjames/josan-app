// ============================================================
//  07.11.2026 · B.ma2 · t-1 — le statut personnel côté écran (chat MA).
//  ① la liste d'emojis et la borne sont celles du serveur (20261108220000)
//  ② la normalisation : espaces repliés, contrôle retiré, 60 signes, emoji hors liste = rien
//  ③ « nur heute » finit le jour même ; un statut échu ou vide ne se montre pas
//  ④ les lignes du serveur → carte maId → statut
//  ⑤ le rendu : la puce à côté du nom ; « Mein Status » fermé et ouvert ; Nur-Ansicht n'édite pas
//  ⑥ le fil MA monte la puce et l'écran « Mein Status » ; Team DISPO n'est pas touché
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { STATUS_EMOJIS, STATUS_MAX, STATUS_VORSCHLAEGE, statusNormal, heuteBis, statusAktiv, statusKarte, statusLabel, statusSchluessel } from "../status.js";
import MeinStatus, { StatusPuce } from "../components/ChatStatus.jsx";

const tt = (s) => s;
const SQL0 = readFileSync(new URL("../../../../supabase/migrations/20261108220000_ma_chat_status.sql", import.meta.url), "utf8");
const SQL = readFileSync(new URL("../../../../supabase/migrations/20261108220150_ma_chat_status_ohne_gesundheit.sql", import.meta.url), "utf8");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const liste = "(" + STATUS_EMOJIS.map((e) => `'${e}'`).join(", ") + ")";

describe("statut MA · écran", () => {
  it("① la liste et la borne sont celles du serveur", () => {
    expect(STATUS_EMOJIS).toHaveLength(9);
    expect(STATUS_EMOJIS).not.toContain("🤒");   // t-1b : pas d'emoji de santé
    expect(STATUS_VORSCHLAEGE.map((v) => v.text)).not.toContain("Krank");
    expect(SQL).toContain("emoji in " + liste);
    expect(SQL).toContain("e not in " + liste);
    expect(STATUS_MAX).toBe(60);
    expect(SQL0).toContain("char_length(text) between 1 and 60");
    expect(SQL).toContain("char_length(t) > 60");
    for (const v of STATUS_VORSCHLAEGE) { expect(STATUS_EMOJIS).toContain(v.emoji); expect(v.text.length).toBeLessThanOrEqual(60); }
    expect(statusSchluessel("s_w45_b0_t1")).toMatch(/^(demo:)?chat:konv:s_w45_b0_t1$/);
  });

  it("② la normalisation", () => {
    expect(statusNormal({ emoji: "🚧", text: "  Auf   der\nBaustelle " })).toEqual({ emoji: "🚧", text: "Auf der Baustelle" });
    expect(statusNormal({ emoji: "🔥", text: "" })).toEqual({ emoji: null, text: null });
    expect(statusNormal({ text: "x".repeat(80) }).text).toHaveLength(60);
    expect(statusNormal({ text: "a\u0007b" }).text).toBe("a b");
  });

  it("③ « nur heute » et l'échéance", () => {
    const j = new Date(2026, 10, 7, 9, 30);
    const b = new Date(heuteBis(j));
    expect([b.getFullYear(), b.getMonth(), b.getDate(), b.getHours(), b.getMinutes()]).toEqual([2026, 10, 7, 23, 59]);
    expect(statusAktiv({ emoji: "☕", text: null, bis: null })).toBe(true);
    expect(statusAktiv({ emoji: null, text: null })).toBe(false);
    expect(statusAktiv({ emoji: "☕", bis: "2020-01-01T00:00:00Z" })).toBe(false);
  });

  it("④ la carte des statuts d'un fil", () => {
    const k = statusKarte([
      { ma_id: "anna-a", emoji: "🚧", status_text: "Baustelle", bis: null },
      { ma_id: "ben-b", emoji: "🔥", status_text: null, bis: null },   // emoji inconnu, sans texte : rien
      { ma_id: "cem-c", emoji: "☕", status_text: null, bis: "2020-01-01T00:00:00Z" },   // échu
      null,
    ]);
    expect([...k.keys()]).toEqual(["anna-a"]);
    expect(statusLabel(k.get("anna-a"))).toBe("🚧 Baustelle");
  });

  it("⑤ le rendu", () => {
    expect(renderToStaticMarkup(<StatusPuce status={{ emoji: "☕", text: "Pause" }} tt={tt} />)).toContain("☕ Pause");
    expect(renderToStaticMarkup(<StatusPuce status={null} tt={tt} />)).toBe("");
    const leer = renderToStaticMarkup(<MeinStatus tt={tt} anfang={null} />);
    expect(leer).toContain("Mein Status");
    expect(leer).toContain("Status setzen");
    const da = renderToStaticMarkup(<MeinStatus tt={tt} anfang={{ emoji: "🚗", text: "Unterwegs", bis: null }} />);
    expect(da).toContain("🚗 Unterwegs");
    expect(da).toContain("Ändern");
    const nur = renderToStaticMarkup(<MeinStatus tt={tt} nurLesen anfang={{ emoji: "🚗", text: "Unterwegs", bis: null }} />);
    // 08.11.2026 · MJ-V1 (C.rel-dt is3x) : en vue empruntée, le statut serait celui du compte connecté —
    // le bloc ne se rend plus (banc ma-chat-viewas-ui ①, repo espion).
    expect(nur).toBe("");
    expect(nur).not.toContain("Ändern");
  });

  it("⑥ le fil MA monte la puce ; Team DISPO n'est pas touché", () => {
    const ma = lies("../components/MaChatSchichten.jsx");
    expect(ma).toContain('<MeinStatus tt={tt} nurLesen={nurLesen} />');
    expect(ma).toContain("<StatusPuce status={statusVon(m.vonId)} tt={tt} />");
    expect(ma).toContain("useFadenStatus(aktiv.konvId");
    for (const p of ["../components/DispoChatFaeden.jsx", "../../dispoteam/components/TeamChat.jsx"]) expect(lies(p)).not.toContain("ChatStatus");
  });
});
