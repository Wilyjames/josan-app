// ============================================================
//  19.12.2026 · C2-ZWEI-TABS-C1 (F48) — TERRAIN Fuhrpark / Material / Lagerort à DEUX ONGLETS, état de la POSE M.
//  Déjà là (non refait) : AUDIT-16 (reprise/v2-raccord-audit16-1218, zwei-tabs-schirme.mjs, Chromium sur l'app entière) a
//  constaté Fuhrpark « même réglage » ROUGE, « même Fahrzeug » ROUGE, Material « même Artikel » JAUNE ; le correctif TERRAIN
//  (reprise/fuhrpark-gleichzeitig-1218, fix:fuhrpark_gleichzeitig_1218) N'EST PAS dans la pose m (merge-base vérifié le 19.12).
//  Ajouté ici : la preuve sur le code de la pose m, au niveau du magasin PARTAGÉ (storage.js en mémoire, setDemo : aucun réseau),
//  chaque onglet = le formulaire qu'il a lu (FuhrparkBereich.jsx VerbrauchEinstellungen envoie TOUJOURS les deux nombres ;
//  le formulaire Material recopie la fiche lue entière, `_fp` compris).
//   ① PERTE MUETTE (it.fails) — Fuhrpark Verbrauch, champs DIFFÉRENTS : A change « Auto » (8 → 7,3) ; B, écran d'avant,
//      change seulement « Bus » (14 → 13) : son envoi porte Auto = 8 lu avant → le 7,3 de A disparaît, B lit
//      « ✓ Einstellungen gespeichert ». Cause : repository.js einstellungenSpeichern (l. 571-586) écrit les deux nombres
//      sans comparer à la lecture.
//   ② Material Lagerort (champs `lager` / `standort` de la fiche) : A déplace l'article ; B, fiche d'avant, change la Notiz →
//      refus nommé « Der Artikel wurde inzwischen geändert — bitte neu öffnen » (garde `_fp`, PR-verw-c-01) — perte ÉCARTÉE.
//      (L'écran ne montre pas ce refus : constat AUDIT-16 « sans effet ni message », reste au compte 1.)
//   ③ double clic (Lagerort, même saisie deux fois) : la fiche existante, pas de double écriture — écarté.
//  VERSION ROUGE : ZWEI_TABS_ROT=1 lance ① en it(...). Noms et données inventés.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";

const ROT = process.env.ZWEI_TABS_ROT === "1";
const belegt = ROT ? it : it.fails;
const ID = "kegel-zt";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Disponent Test", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, { fahrzeuge: [], zuordnungen: [], einstellungen: { verbrauchAuto: 8, verbrauchBus: 14 }, schaeden: [], fuehrerscheine: {}, protokolle: [], dokumente: [], fahrzeugAnfragen: [] });
  MEM[MATERIAL_KEY] = { inventar: [{ id: ID, name: "Leitkegel", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 2, preis: 12.5, notiz: null, lager: null, standort: "Regal 1" }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {} };
});

describe("TERRAIN · deux onglets (pose m)", () => {
  belegt("① Fuhrpark Verbrauch : B (écran d'avant) change « Bus » sans effacer EN SILENCE l'« Auto » que A vient d'écrire", async () => {
    const lu = await fuhrparkRepository.einstellungen();
    const formA = { verbrauchAuto: lu.verbrauchAuto, verbrauchBus: lu.verbrauchBus };
    const formB = { verbrauchAuto: lu.verbrauchAuto, verbrauchBus: lu.verbrauchBus };   // B a ouvert le même panneau
    await fuhrparkRepository.einstellungenSpeichern({ ...formA, verbrauchAuto: 7.3 });
    expect((await fuhrparkRepository.einstellungen()).verbrauchAuto).toBe(7.3);
    let bFehler = null;
    try { await fuhrparkRepository.einstellungenSpeichern({ ...formB, verbrauchBus: 13 }); } catch (e) { bFehler = e.message; }
    const s = await fuhrparkRepository.einstellungen();
    const ergebnis = { auto: s.verbrauchAuto, bus: s.verbrauchBus, bFehler };
    // Attendu : 7,3 garde sa valeur, OU B est refusé (« inzwischen geändert — neu laden »).
    expect(ergebnis.auto === 7.3 || /inzwischen/.test(String(bFehler)), JSON.stringify(ergebnis)).toBe(true);
  });

  it("② Material Lagerort : la fiche d'avant de B est refusée et nommée ; le déplacement de A tient", async () => {
    const lesen = async () => (await materialRepository.uebersicht()).inventar.find((a) => a.id === ID);
    const formA = { ...(await lesen()) }; const formB = { ...(await lesen()) };
    await materialRepository.inventarSpeichern({ ...formA, lager: "buero", standort: "Regal 7", rolle: "material" });
    await expect(materialRepository.inventarSpeichern({ ...formB, notiz: "geprüft", rolle: "material" })).rejects.toThrow(/inzwischen geändert — bitte neu öffnen/);
    expect(MEM[MATERIAL_KEY].inventar.find((a) => a.id === ID)).toMatchObject({ lager: "buero", standort: "Regal 7", notiz: null });
  });

  it("③ double clic (Lagerort, même saisie deux fois) : la fiche telle quelle, sans refus ni double écriture", async () => {
    const form = { ...(await (await materialRepository.uebersicht()).inventar.find((a) => a.id === ID)) };
    const a = await materialRepository.inventarSpeichern({ ...form, standort: "Regal 9", rolle: "material" });
    const b = await materialRepository.inventarSpeichern({ ...form, standort: "Regal 9", rolle: "material" });
    expect(b.standort).toBe("Regal 9");
    expect(b.fassung ?? null).toBe(a.fassung ?? null);
    expect(MEM[MATERIAL_KEY].inventar.filter((x) => x.id === ID)).toHaveLength(1);
  });
});
