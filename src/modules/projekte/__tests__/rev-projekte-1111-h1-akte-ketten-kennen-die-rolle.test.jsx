// ============================================================
//  11.11.2026 · REVUE PROJEKTE — H-1 (signalé par l'audit ketten, HAUTE).
//  Les trois chaînes de l'Akte (Audit-Probe, Abschluss der Baustelle, neuer
//  Auftrag) étaient montées SANS `drole` : « Kette abbrechen » et « Schritt
//  wiederholen » se taisent sans profil (`darfKetteSteuern(null)`), et la porte
//  refuse un profil vide — une étape en échec restait sans reprise (impasse).
//  Rendu superficiel de l'Akte, puis du bloc ouvert, puis des commandes.
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
// lib/woche.js#emptyBlock et #effektiveZelle (même bouchon) — modèle INVENTÉ, d'après la forme que les bancs et demoData.js écrivent :
// un Kasten vide (adresse, n° de facture, 7 titres, 7 jours vides, ni personnes ni matériel) ; la cellule effective d'une personne
// = la cellule, son nom étant « gemeldet ».
vi.mock("../../../lib/woche.js", async (orig) => {
  const tag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
  return { ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN,
    emptyBlock: () => ({ addr: "", rechnr: "", titles: Array(7).fill(""), days: Array.from({ length: 7 }, tag), pers: [], mat: [] }),
    effektiveZelle: (pd) => ({ ...(pd || {}), name: String((pd && pd.gemeldet) || "").trim() }) };
});
import { QueryClientContext } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { postfachBaustellen } from "../../dateien/logic.js";
import AkteAnsicht from "../components/AkteAnsicht.jsx";
import AufgabenKetteBlock from "../../ketten/components/AufgabenKetteBlock.jsx";
import ErsatzKetteHost from "../../ketten/components/ErsatzKetteHost.jsx";
import { KetteAbbrechen } from "../../ketten/components/KetteSteuerung.jsx";
import { flach, alle } from "./rev-projekte-1111-flach.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); });
afterEach(() => { setDemo(false); });

function welt() {
  const b = emptyBlock();
  for (const d of [0, 1]) { b.titles[d] = "H1-Strecke (erfunden)"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "H1-Kunde AG", anr: "A-9901" }; }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d < 2 ? { gemeldet: "H1-Muster", funktion: "150 SA" } : {})) }];
  b.mat = [];
  const weeks = [{ tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] }];
  return { weeks, key: postfachBaustellen(weeks)[0].key };
}
const akte = (drole) => {
  const { weeks, key } = welt();
  // useState n°1 = `endeOffen` : le panneau « Abschluss der Baustelle » ouvert
  return flach(AkteAnsicht, { data: { weeks }, baustelleKey: key, drole }, { zustand: { 1: true }, kontexte: new Map([[QueryClientContext, queryClient]]) });
};

describe("H-1 — les chaînes de l'Akte connaissent le profil qui les regarde", () => {
  it("les deux blocs AufgabenKette et l'hôte « Abschluss » reçoivent `drole`", () => {
    const baum = akte("projektmanager");
    const bloecke = alle(baum, (n) => n.type === AufgabenKetteBlock);
    const hosts = alle(baum, (n) => n.type === ErsatzKetteHost);
    expect(bloecke.length, "Audit-Probe + neuer Auftrag").toBe(2);
    expect(hosts.length, "Abschluss der Baustelle").toBe(1);
    for (const n of [...bloecke, ...hosts]) expect(n.props.drole, n.props.code || n.props.ketteCode).toBe("projektmanager");
  });
  const knopfFuer = (drole) => {
    const [block] = alle(akte(drole), (n) => n.type === AufgabenKetteBlock);
    const offen = flach(AufgabenKetteBlock, { ...block.props }, { zustand: { 0: true } });
    const [host] = alle(offen, (n) => n.type === ErsatzKetteHost);
    expect(host.props.drole).toBe(drole);
    // une chaîne BLOQUÉE : une étape en échec, une ouverte
    const kette = { id: "k-h1", schritte: [{ code: "a", stand: "fehlgeschlagen" }, { code: "b", stand: "offen" }], abgebrochen: null };
    return alle(flach(KetteAbbrechen, { kette, drole: host.props.drole, onAbbrechen: async () => true }),
      (n) => n.props && n.props["data-anker"] === "kette.abbrechen").length;
  };
  it("bloc ouvert, profil avec le droit `kette` (Einsatzleiter) : « Kette abbrechen » existe", () => {
    expect(knopfFuer("einsatzleiter")).toBe(1);
  });
  it("aucun droit élargi : le Projektmanager (sans `kette`) ne l'a toujours pas", () => {
    expect(knopfFuer("projektmanager")).toBe(0);
  });
});
