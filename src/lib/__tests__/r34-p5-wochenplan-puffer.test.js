// ============================================================
//  R3.4 · PERF P5 (27.10.2026) — WOCHENPLAN À CPU×4 (banc, 100 MA) :
//  plus longue tâche 829–1015 ms → 516–627 ms.
//   ① bedarfsprognose : congé et formation se jugent UNE fois par (personne,
//     jour), plus une fois par fonction (ROUGE SANS LE CORRECTIF : 2 fonctions
//     → deux fois plus d'appels) ; les exclusions restent les mêmes ;
//   ② slug : même résultat ; la chaîne vue ne repasse pas par normalize
//     (ROUGE SANS LE CORRECTIF) ;
//   ③ App.jsx : la hauteur de l'en-tête (--wm-kopf-oben) se lit au cadre
//     suivant — offsetHeight forçait le layout du plan dans la tâche du rendu.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie (bedarfsprognose) en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (weekEinsaetze rendait undefined → « is not a function or its return value is not iterable »).
// Ce banc vise bedarfsprognose.js : il le nourrit de la semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js,
// même modèle que cbea83d3eb). Aucun fichier de paie lu ; seuils et assertions inchangés.
vi.mock("../woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
// lib/lohn.js (PAIE, même bouchon) : bedarfsprognose ne lit que statusWirkung(status).zaehlt ; ici tous les jours ont le statut ""
// (jour planifié, compté). Modèle INVENTÉ réduit à cette propriété : seul le statut vide compte.
vi.mock("../lohn.js", async (orig) => ({ ...(await orig()), statusWirkung: (s) => ({ zaehlt: String(s ?? "").trim() === "" }) }));
const zaehler = { abw: 0, sch: 0 };
vi.mock("../../modules/einsatzsteuerung/logic.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    abwesenheitAm: (...a) => { zaehler.abw++; return echt.abwesenheitAm(...a); },
    schulungAm: (...a) => { zaehler.sch++; return echt.schulungAm(...a); } };
});
const { bedarfsprognose, AUSNAHME } = await import("../bedarfsprognose.js");
const { slug } = await import("../format.js");

afterEach(() => vi.restoreAllMocks());

const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
function kasten(titel, zeilen) {
  const b = { addr: "", rechnr: "", titles: Array(7).fill(titel), days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  for (let d = 0; d < 5; d++) b.days[d] = { ...b.days[d], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  for (const z of zeilen) {
    const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    for (const d of z.tage) p.perDay[d] = { funktion: z.funktion, gemeldet: z.name, abgerechnet: "", auto: "x" };
    b.pers.push(p);
  }
  return b;
}
const MA = [{ id: "m-a", name: "A. Muster" }, { id: "m-b", name: "B. Beispiel" }, { id: "m-c", name: "C. Muster" }];
const WOCHE = { tag: "12.10-18.10.26", monday: "2026-10-12T00:00:00.000Z", blocks: [
  kasten("Musterstadt", [{ name: "A. Muster", funktion: "150 SA", tage: [0, 1, 2, 3, 4] }]),
  kasten("Musterstadt Nord", [{ name: "B. Beispiel", funktion: "325 BÜP", tage: [0, 1, 2, 3, 4] }]),
] };
const ANTRAEGE = [{ name: "C. Muster", typ: "urlaub", status: "genehmigt", von: "2026-10-13", bis: "2026-10-14" }];
const SCHULUNGEN = [{ mitarbeiterId: "m-c", von: "2026-10-15", bis: "2026-10-15", titel: "Muster-Schulung" }];

describe("R3.4 P5 · Wochenplan", () => {
  it("① congé/formation : une fois par (personne, jour), mêmes exclusions", () => {
    zaehler.abw = 0; zaehler.sch = 0;
    const p = bedarfsprognose({ weeks: [WOCHE], sd: { mitarbeiter: MA }, verf: {}, antraege: ANTRAEGE, schulungen: SCHULUNGEN,
      maDokumente: [], dokumentTypen: [], qualis: null, jetzt: "2026-10-11T08:00:00.000Z", horizontKW: 1 });
    const zeilen = p.zeilen;
    expect(zeilen.length).toBe(2);                                   // deux fonctions
    expect(zaehler.abw).toBe(MA.length * 5);                         // 3 personnes × 5 jours, pas × 2 fonctions
    expect(zaehler.sch).toBeLessThanOrEqual(MA.length * 5);
    // le premier motif d'une personne fait foi, ses jours s'accumulent : congé 13–14, formation 15
    for (const z of zeilen) {
      expect(z.detail.ausgenommen.filter((x) => x.name === "C. Muster").map((x) => [x.grund, x.tage]))
        .toEqual([[AUSNAHME.ABWESEND, ["2026-10-13", "2026-10-14", "2026-10-15"]]]);
    }
  });

  it("② slug : même résultat, la chaîne vue n'est plus re-normalisée", () => {
    const roh = (s) => String(s ?? "").replace(/\s+/g, " ").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    for (const x of ["  Ömer  Çelik ", "A. Muster", "", null, undefined, 42, "Ärztin – BÜP", "x".repeat(300)]) {
      expect(slug(x), String(x)).toBe(roh(x));
      expect(slug(x), String(x) + " (2e)").toBe(roh(x));
    }
    slug("Zoë Müller-Lüdenscheidt");
    const spion = vi.spyOn(String.prototype, "normalize");
    for (let i = 0; i < 20; i++) slug("Zoë Müller-Lüdenscheidt");
    expect(spion).not.toHaveBeenCalled();
  });

  it("③ --wm-kopf-oben se lit au cadre suivant", () => {
    const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain('const raf=typeof requestAnimationFrame==="function"?requestAnimationFrame(kopf):(kopf(),0);');
    expect(APP).toContain('return()=>{if(raf&&typeof cancelAnimationFrame==="function")cancelAnimationFrame(raf);};');
  });
});
