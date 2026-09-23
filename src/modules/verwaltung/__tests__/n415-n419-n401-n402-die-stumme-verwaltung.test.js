// ------------------------------------------------------------
//  DÉFAUTS n°415, n°419 (LA TRACE) et n°401, n°402 (LA RÉPÉTITION) — R07.
//
//  MESURÉ EN PRODUCTION (K-0215 le 28.08, K-0263 et K-0151 le 29.08), par
//  filtre exact sur l'id de l'objet dans state:eventlog, jamais sur les N
//  dernières lignes (le journal est partagé entre tous les workers) :
//
//    n°415  créer un Dokumenttyp, puis basculer son Pflicht → ZÉRO ligne au
//           journal, alors que le supprimer en écrit une.
//    n°419  créer un article PSA, une Bestellung, la livrer (stock 5 → 15,
//           coût 55,55 € créé), la supprimer → ZÉRO ligne, sur les cinq gestes.
//    n°401  deux clics « Speichern » coup sur coup → DEUX documents.
//    n°402  deux clics sur la bascule Pflicht coup sur coup → UNE seule
//           bascule nette (le second clic relisait le `t` capturé).
//
//  CE QUE CE BANC N'INVENTE PAS : les actions tracées portent les mêmes
//  champs que celles qui existaient déjà (ref, vorher/nachher, details),
//  et la bascule se calcule sur l'état ÉCRIT, comme n°75 le lit.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";

const JSX = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// verlaufListe rend le plus récent EN PREMIER ; ici on lit dans l'ordre des gestes.
const spuren = async (ref) => (await verlaufListe("verwaltung")).filter((e) => e.ref === ref).map((e) => e.aktion).reverse();

describe("n°415 — le Dokumenttyp trace sa naissance et sa bascule Pflicht", () => {
  it("① créer écrit une ligne, basculer Pflicht en écrit une autre, nommée", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-N415-TYP", kategorie: "schein" });
    expect(await spuren(t.id), "K-0215 : zéro ligne à la création").toEqual(["dokumenttyp_angelegt"]);

    const t2 = await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "Verwaltung");
    expect(t2.pflicht).toBe(true);
    const ev = (await verlaufListe("verwaltung")).find((e) => e.aktion === "dokumenttyp_pflicht_geaendert" && e.ref === t.id);
    expect(ev, "K-0215 : zéro ligne à la bascule").toBeTruthy();
    expect(ev.vorher).toBe("optional");
    expect(ev.nachher).toBe("Pflicht");
  });

  it("② une édition sans changement de Pflicht reste une simple modification", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-N415-B", kategorie: "schein" });
    await verwaltungRepository.dokumentTypSpeichern({ id: t.id, name: "P-N415-B2", kategorie: "schein" });
    expect(await spuren(t.id)).toEqual(["dokumenttyp_angelegt", "dokumenttyp_geaendert"]);
  });
});

describe("n°402 — deux bascules font deux bascules", () => {
  it("③ deux clics coup sur coup ramènent Pflicht à son état de départ", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-N402", kategorie: "schein" });
    expect(!!t.pflicht).toBe(false);
    // exactement le geste mesuré : deux appels sans attendre le premier
    await Promise.all([
      verwaltungRepository.dokumentTypPflichtUmschalten(t.id),
      verwaltungRepository.dokumentTypPflichtUmschalten(t.id),
    ]);
    const u = await verwaltungRepository.uebersicht();
    expect(!!u.dokumentTypen.find((x) => x.id === t.id).pflicht, "avant=false, après=false — pas true").toBe(false);
    expect((await spuren(t.id)).filter((a) => a === "dokumenttyp_pflicht_geaendert")).toHaveLength(2);
  });

  it("④ KETTE — l'écran bascule par le repository, plus par le `t` capturé", () => {
    expect(JSX).toContain("vw.dokumentTypPflichtUmschalten(t.id");
    expect(JSX).not.toContain("pflicht: !istVoraussetzungTyp(t)");
  });
});

describe("n°401 — un seul « Speichern » en vol à la fois", () => {
  it("⑤ KETTE — la garde busy existe et désactive le bouton", () => {
    expect(JSX).toContain("const [dokBusy, setDokBusy] = useState(false);");
    // n°420 a montré qu'un état React ne garde pas contre deux clics dans le
    // même tour de pile : la garde est un ref, synchrone ; l'état sert au bouton.
    expect(JSX).toContain("const dokLaeuft = useRef(false);");
    expect(JSX).toContain("if (dokLaeuft.current) return;");
    expect(JSX).toContain("onClick={speichernDok} disabled={dokBusy}");
    expect(JSX, "la garde se relâche toujours, même sur erreur").toContain("finally { dokLaeuft.current = false; setDokBusy(false); }");
  });
});

describe("n°419 — le volet PSA n'est plus muet, sur ses cinq gestes", () => {
  it("⑥ article : créer, modifier, supprimer", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "P-N419-ARTIKEL", bestand: 5, mindest: 2 });
    await verwaltungRepository.psaArtikelSpeichern({ id: a.id, name: "P-N419-ARTIKEL", bestand: 6, mindest: 2 });
    await verwaltungRepository.psaArtikelLoeschen(a.id, { grund: "Banc: geprüfte Löschung" });
    expect(await spuren(a.id)).toEqual(["psa_artikel_angelegt", "psa_artikel_geaendert", "psa_artikel_geloescht"]);
  });

  it("⑦ Bestellung : créer, livrer (stock + coût), supprimer — chaque geste nommé", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "P-N419-HELM", bestand: 5, mindest: 2 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 55.55, lieferant: "Banc" });
    const geliefert = await verwaltungRepository.psaBestellungLiefern(b.id);
    expect(geliefert.status).toBe("geliefert");
    const u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel.find((x) => x.id === a.id).bestand, "K-0263 : 5 → 15").toBe(15);
    await verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "Banc: geprüfte Löschung" });
    expect(await spuren(b.id)).toEqual(["psa_bestellung_angelegt", "psa_bestellung_geliefert", "psa_bestellung_geloescht"]);
    const liv = (await verlaufListe("verwaltung")).find((e) => e.aktion === "psa_bestellung_geliefert" && e.ref === b.id);
    expect(liv.details.betrag).toBe(55.55);
    expect(liv.details.menge).toBe(10);
  });
});
