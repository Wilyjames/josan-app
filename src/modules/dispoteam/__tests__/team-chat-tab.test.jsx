// ============================================================
//  07.11.2026 · TEAM — l'onglet de Kommunikation (prototype B.design v6),
//  phase 1 : l'interface seule, sur le back-end Dispo-Team qui existe.
//  ROUGE sur d813a7632 (ni TeamChat, ni modus="tab", ni mise en forme) ; VERT ici.
//  Tous les noms et adresses sont ERFUNDEN (example.test).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _resetDemo } from "../../notifications/repository.js";
import { gruppeSetzen, gruppeLeeren } from "../gruppeSpeicher.js";
import { dispoGruppeRepository } from "../gruppe.js";
import * as Modern from "../modern.js";
import DispoTeamPanel, { TeamListe, TextMitFormat } from "../components/DispoTeamPanel.jsx";
import TeamChat from "../components/TeamChat.jsx";
import TeamPushHinweis from "../components/TeamPushHinweis.jsx";

const mal = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const L = (h, m) => new Date(2026, 10, 6, h, m).toISOString();
const P = {
  tom: { email: "tom.leiter@example.test", name: "Tom Leiter", drole: "teamleiter", id: "k-tom" },
  eva: { email: "eva.einsatz@example.test", name: "Eva Einsatz", drole: "einsatzleiter", id: "k-eva" },
  ben: { email: "ben.bau@example.test", name: "Ben Bau", drole: "verwaltung", id: "k-ben" },
};
const ICH_EVA = { email: P.eva.email, kontoId: "k-eva", name: "Eva Einsatz", drole: "einsatzleiter" };
const KONTO_EVA = { email: P.eva.email, id: "k-eva" };
const vonTom = (id, extra = {}) => ({ id, from: P.tom.email, fromId: "k-tom", to: [P.eva.email], toIds: ["k-eva"], text: "x " + id, ts: L(9, 0), readBy: ["k-tom", P.tom.email], ...extra });

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); gruppeLeeren(); });

describe("Team · mise en forme (affichage seul, jamais de HTML)", () => {
  it("*gras* _italique_ ~barré~ `code` et @mention deviennent des nœuds ; le reste reste du texte", () => {
    expect(Modern.textTeile("Begehung *14 Uhr* _deutlich_ ~alt~ `T4` @Tom bitte")).toEqual([
      { t: "Begehung ", art: null }, { t: "14 Uhr", art: "fett" }, { t: " ", art: null }, { t: "deutlich", art: "kursiv" },
      { t: " ", art: null }, { t: "alt", art: "durch" }, { t: " ", art: null }, { t: "T4", art: "code" }, { t: " ", art: null },
      { t: "@Tom", art: "erwaehnung" }, { t: " bitte", art: null }]);
    expect(Modern.textTeile("mot_cle_x a@b.example 3*4*5"), "un signe collé à un mot n'ouvre rien").toEqual([{ t: "mot_cle_x a@b.example 3*4*5", art: null }]);
  });
  it("le rendu échappe tout : un <script> tapé reste du texte", () => {
    const html = renderToStaticMarkup(<div><TextMitFormat text={"*fett* <script>x</script> @Ben"} /></div>);
    expect(html).toBe('<div><b>fett</b> &lt;script&gt;x&lt;/script&gt; <span class="dt-erwaehnung">@Ben</span></div>');
  });
  it("dans une bulle du fil : *gras* s'affiche en gras", () => {
    const html = mal(<DispoTeamPanel ich={ICH_EVA} dispoProfiles={P} dispoMsgs={[vonTom("a", { text: "Kran *ab Donnerstag* frei" })]} praesenz={{}} start={P.tom.email} konten={null} modus="tab" />);
    expect(html).toContain("Kran <b>ab Donnerstag</b> frei");
  });
});

describe("Team · l'onglet (modus tab)", () => {
  it("pleine page : ni fond de modale, ni dialogue, ni bouton Schließen ; titre « Team »", () => {
    const html = mal(<DispoTeamPanel ich={ICH_EVA} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} konten={null} modus="tab" />);
    expect(html).toContain('data-anker="team.chat"');
    expect(html).not.toContain("modal-bg");
    expect(html).not.toContain('role="dialog"');
    expect(html).not.toContain('aria-label="Schließen"');
    expect(html).toContain("<b>Team</b>");
  });
  it("le fil de groupe s'appelle « Ganzes Team » dans l'onglet, « Dispo » dans la fenêtre (même fil, mêmes droits)", async () => {
    await dispoGruppeRepository.senden({ email: P.tom.email, id: "k-tom", name: "Tom Leiter" }, "g1", { text: "Morgen 7 Uhr Tor 3" });
    gruppeSetzen(await dispoGruppeRepository.lesen(KONTO_EVA, P));
    const tab = mal(<DispoTeamPanel ich={ICH_EVA} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} konten={null} modus="tab" />);
    expect(tab).toContain("Ganzes Team");
    const fenster = mal(<DispoTeamPanel ich={ICH_EVA} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} konten={null} />);
    expect(fenster).not.toContain("Ganzes Team");
    expect(fenster).toContain('data-anker="dispoteam.fenster"');
  });
  it("les puces Alle / Ungelesen / Gruppen sont dans l'onglet, pas dans la fenêtre", () => {
    const tab = mal(<DispoTeamPanel ich={ICH_EVA} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} konten={null} modus="tab" />);
    for (const k of ["alle", "ungelesen", "gruppen"]) expect(tab).toContain('data-anker="team.filter.' + k + '"');
    expect(tab).toContain('aria-pressed="true" data-anker="team.filter.alle"');
    const fenster = mal(<DispoTeamPanel ich={ICH_EVA} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} konten={null} />);
    expect(fenster).not.toContain("team.filter.");
  });
  it("filtre : « Ungelesen » ne garde que les fils non lus ; « Gruppen » seulement le fil de groupe", () => {
    const g = { gespraeche: [{ email: "a", ungelesen: 2 }, { email: "b", ungelesen: 0 }], online: [{ email: "c" }], team: [{ email: "d" }], ehemalige: [], zahlOnline: 1, zahlTeam: 4, treffer: 4 };
    const u = Modern.teamFiltern(g, "ungelesen", { ungelesen: 0 });
    expect(u.gruppen.gespraeche.map((k) => k.email)).toEqual(["a"]);
    expect([u.gruppen.online.length, u.gruppen.team.length, u.mitGruppe]).toEqual([0, 0, false]);
    const gr = Modern.teamFiltern(g, "gruppen", { ungelesen: 3 });
    expect([gr.gruppen.gespraeche.length, gr.gruppen.online.length, gr.mitGruppe]).toEqual([0, 0, true]);
    expect(Modern.teamFiltern(g, "alle", null).gruppen).toBe(g);
    const html = renderToStaticMarkup(<TeamListe gruppen={g} gewaehlt="" onWahl={() => {}} tab />);
    expect(html).toContain("team.filter.ungelesen");
  });
  it("TeamChat : la messagerie se charge à l'ouverture (lazy, comme DispoTeamKopf) ; d'abord une place vide de même forme", () => {
    const html = mal(<TeamChat account={{ email: P.eva.email, id: "k-eva" }} drole="einsatzleiter" dispoProfiles={P} dispoMsgs={[]} toast={() => {}} />);
    expect(html).toMatch(/data-anker="team\.chat(\.laedt)?"/);
    expect(html).not.toContain(P.eva.email);
    expect(readFileSync(join(process.cwd(), "src/modules/dispoteam/components/TeamChat.jsx"), "utf8")).toMatch(/import KommTeam from "\.\.\/komm\/KommTeam\.jsx";/);   // KOMM-DESIGN : l'écran Team = la maquette
  });
});

describe("Team · le bandeau des notifications (règle de le propriétaire, 07.11)", () => {
  it("visible SEULEMENT tant qu'elles sont désactivées ; une fois actives, plus rien", () => {
    const sicht = Object.fromEntries(["inaktiv", "verweigert", "aktiv", "nicht_unterstuetzt", "kein_sw", "nicht_bereit", null].map((s) => [String(s), Modern.teamPushHinweisSichtbar(s)]));
    expect(sicht).toEqual({ inaktiv: true, verweigert: true, aktiv: false, nicht_unterstuetzt: false, kein_sw: false, nicht_bereit: false, null: false });
    expect(renderToStaticMarkup(<TeamPushHinweis statusVorgabe="aktiv" />)).toBe("");
    const aus = renderToStaticMarkup(<TeamPushHinweis statusVorgabe="inaktiv" />);
    expect(aus).toContain('data-anker="team.push"');
    expect(aus).toContain('data-anker="team.push.ja"');
    const blockiert = renderToStaticMarkup(<TeamPushHinweis statusVorgabe="verweigert" />);
    expect(blockiert).toContain("Browser-Einstellungen");
    expect(blockiert).not.toContain("team.push.ja");
  });
  it("ce n'est pas PushEinladung et il n'écrit AUCUNE clé (la clé de l'accueil MA reste intouchée)", () => {
    const src = readFileSync(join(process.cwd(), "src/modules/dispoteam/components/TeamPushHinweis.jsx"), "utf8");
    expect(src).not.toMatch(/localStorage|sessionStorage|PushEinladung|einladungRhythmus|EINLADUNG_RUHE_KEY/);
  });
});

describe("Team · ce que la phase 1 ne fait PAS", () => {
  const SRC = join(process.cwd(), "src/modules/dispoteam");
  const lire = (f) => readFileSync(join(SRC, f), "utf8");
  it("aucune invite push dans Dispo-Team (retrait de le propriétaire), aucun innerHTML", () => {
    for (const f of ["components/TeamChat.jsx", "components/TeamPushHinweis.jsx", "components/DispoTeamPanel.jsx"]) {
      expect(lire(f), f + " (même règle que push-einladung-team-m1 : le mot n'y figure pas)").not.toMatch(/PushEinladung/);
      expect(lire(f), f).not.toMatch(/dangerouslySetInnerHTML/);
    }
  });
  it("n-T6 : l'onglet ne se ferme pas par Échap (le gestionnaire de la fenêtre sort tout de suite en modus tab)", () => {
    const p = lire("components/DispoTeamPanel.jsx");
    const i = p.indexOf('if (modus === "tab") return undefined;'), j = p.indexOf('if (e.key === "Escape" && !e.defaultPrevented) onClose();');
    expect(i, "la sortie en modus tab existe").toBeGreaterThan(0);
    expect(j, "le gestionnaire Échap de la fenêtre existe").toBeGreaterThan(i);
    expect(p.slice(i, j).split("\n").length, "la sortie précède le gestionnaire, dans le même effet").toBeLessThan(4);
  });
  it("aucun nouvel appel serveur : TeamChat ne parle à aucun dépôt ni RPC", () => {
    const t = lire("components/TeamChat.jsx");
    expect(t).not.toMatch(/Repository|dispoRpc|supabase|\.rpc\(/);
  });
});
