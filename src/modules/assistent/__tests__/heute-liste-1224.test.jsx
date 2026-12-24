// Z0 · 24.12.2026 — « Heute » de Josan : la liste commune, son nombre, et le geste qui fait le travail. Noms inventés.
// Les touchers eux-mêmes sont joués dans l'app montée : scripts/smart-profil-1223/josan-heute.mjs.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an" };
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { HeuteListeAnsicht, mitGeste } = await import("../components/HeuteListe.jsx");
const { ProfilTagAnsicht } = await import("../../smart/profil/ProfilTag.jsx");
const { HilfeZahlen } = await import("../../smart/components/LageHilfe.jsx");
const { messungSaetze } = await import("../../smart/bandMessung.js");
const { default: HeuteReiter } = await import("../components/HeuteReiter.jsx");
const { heuteLage } = await import("../../../lib/assistent/heute.js");
const { bestandVon } = await import("../../smart/lageStand.js"); const { einfachSatz } = await import("../../../components/zeilenWorte.js");
const { auftragLegen, auftragNehmen } = await import("../auftragPost.js");
beforeEach(() => { schalterLeserSetzen(() => KARTE); KARTE["josan:zwilling_eins_1223"] = "an"; auftragNehmen(); });

const JETZT = Date.parse("2026-12-24T08:00:00Z");
const e = (id, regel, mehr = {}) => ({ id, ids: [id], art: "meldung", regel, was: "LN fehlt", wo: "Hanau", person: null, wann: "Mo 21.12.2026", tag: "2026-12-21", anzahl: 1, dringend: false, schwere: "gelb", meins: true, warumDu: "Du trägst das.", folge: "", geste: "Leistungsnachweis öffnen", ziel: { view: "ln", pfad: "/ln" }, spaeter: [], ...mehr });
const L1 = [e("a", "ln_fehlt"), e("b", "ln_abgelehnt", { was: "LN abgelehnt" })];
const liste = (l) => ({ gelesen: true, profil: "lnb", eintraege: l, vorn: l, karten: l, gruppen: [], danach: [], vertagt: [], andere: null, nichtGelesen: [], laedt: [], stand: null, hinweis: null, zahlen: { offen: l.length, rot: 0 } });
const male = (x) => renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}>{x}</QueryClientProvider>), text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("Heute de Wily", () => {
  it("la même phrase que la Lage ; ce que Wily sait faire est le bouton de la ligne", () => {
    const h = male(<HeuteListeAnsicht liste={liste(L1)} profil="lnb" jetzt={JETZT} oeffnen={() => {}} onAuftrag={() => {}} />);
    expect(text(h)).toContain(einfachSatz(bestandVon(liste(L1)))); expect(text(h)).toContain("Bei dir liegen 2 Sachen."); expect(text(male(<HeuteListeAnsicht liste={liste(L1.map((x) => ({ ...x, meins: false })))} profil="lohn" jetzt={JETZT} oeffnen={() => {}} />))).toContain("Dir selbst ist nichts zugeteilt. Du siehst 2 Sachen mit"); expect(h).toMatch(/<button[^>]*>Anmahnen<\/button>/);
    expect(male(<HeuteListeAnsicht liste={liste(L1)} profil="lnb" jetzt={JETZT} oeffnen={() => {}} />)).not.toContain(">Anmahnen<");
  });
  it("le geste donne la phrase entière, « öffnen » reste dans la feuille ; rien à faire pour Wily : la chose telle quelle", () => {
    const auf = [], a = mitGeste(L1[0], "lnb", (x) => auf.push(x.satz), { jetzt: JETZT }); a.tun(); expect(auf).toEqual(["Mahne die fehlenden Leistungsnachweise der KW 52 an."]);
    expect(a.auch[0]).toMatchObject({ geste: "Leistungsnachweis öffnen", ziel: { view: "ln" } }); expect(a.auch[0].tun).toBeUndefined();
    const still = { ...L1[1], regel: "aufgabe_blockiert" }; expect(mitGeste(still, "lnb", () => {}, { jetzt: JETZT })).toBe(still);   // S5 24.12 : « LN abgelehnt » a sa question ; S2 24.12 : le Rücklauf aussi, reste sans geste la tâche bloquée dont le fait ne porte pas le titre
    expect(mitGeste({ ...L1[1], regel: "ln_ruecklauf_zu_pruefen" }, "lnb", () => {}, { jetzt: JETZT }).auch).toHaveLength(1);
  });
  it("pas lu : jamais « nichts »", () => { const h = text(male(<HeuteListeAnsicht liste={null} profil="lnb" oeffnen={() => {}} />)); expect(h).toContain("wird gelesen"); expect(h).not.toContain("nichts"); });
  it("clé éteinte : l'onglet d'hier", () => {
    KARTE["josan:zwilling_eins_1223"] = "aus"; const h = male(<HeuteReiter lage={heuteLage({ profil: "teamleiter", welt: {} })} liste={{ profil: "teamleiter" }} />);
    expect(h).not.toContain("assistent.heute.liste"); expect(h).toContain("Offene Durchführung");
  });
  it("« Dein Tag » : le bouton de Wily est sous la ligne, la ligne ouvre toujours l'écran", () => {
    const t = { phase: "morgen", tag: "2026-12-24", zuerst: null, ersteZeile: null, nichtGelesen: [], erledigt: null, auftraege: [], zeilen: [{ id: "protokoll", wort: "Übergabe-Protokoll fehlt", art: "offen", zahl: 2, punkte: [], ton: "gelb", ziel: { view: "fzprotokoll" } }] };
    const h = male(<ProfilTagAnsicht t={t} profil="fuhrpark" onGehZu={() => {}} onAuftrag={() => {}} />); expect(text(h)).toContain("Wily: Anfordern"); expect(h).toContain('<button type="button" class="pt-z');
    expect(male(<ProfilTagAnsicht t={t} profil="material" onGehZu={() => {}} onAuftrag={() => {}} />)).not.toContain("profil.tag.josan");
  });
});
it("la poste : une fois, vingt secondes", () => {
  auftragLegen({ satz: "Mahne A an." }, 1000); expect(auftragNehmen(2000)).toMatchObject({ satz: "Mahne A an.", ergaenzen: false }); expect(auftragNehmen(2000)).toBeNull();
  auftragLegen({ satz: "Mahne A an." }, 1000); expect(auftragNehmen(30000)).toBeNull(); expect(auftragLegen({ satz: " " })).toBe(false);
});
it("un seul chiffre pour « hilft Wily ? » ; rien de vu : pas de 0 %", () => {
  const m = (gezeigt, geloest) => messungSaetze({ tage: 28, seit: "2026-12-20", summe: { gezeigt, geoeffnet: 20, geloest, sprach: 3 } });
  expect(text(male(<HilfeZahlen m={m(40, 12)} />))).toContain("30 % der Hinweise von Wily führten dazu"); expect(male(<HilfeZahlen m={m(0, 0)} />)).not.toContain("lage.hilfe.zahl");
});
