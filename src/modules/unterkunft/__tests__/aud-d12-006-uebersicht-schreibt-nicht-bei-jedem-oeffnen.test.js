// ============================================================
//  AUDIT 04.11.2026 · LOT B · AUD-D12-006 (part 1) — l'Übersicht Unterkunft
//  relançait `glocke_senden` + le balayage À CHAQUE OUVERTURE (≈ 1 s, +1
//  requête), même quand rien n'avait changé. Désormais l'effet passe par une
//  porte `waechterTor` AU NIVEAU DU MODULE, partagée par toutes les
//  ouvertures : un soll identique ne réécrit pas (rejoue après 15 min, après
//  un échec, ou quand le soll change). La part 2 (les avis naissent sans que
//  personne ouvre l'écran) reste au rapport du lot (VORSCHLAG).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { waechterTor, sollSignatur } from "../../notifications/waechterTor.js";

const ECRAN = readFileSync(new URL("../components/UnterkunftUebersicht.jsx", import.meta.url), "utf8");

describe("AUD-D12-006 · une ouverture de l'Übersicht n'écrit que si le soll change", () => {
  it("la porte est posée au niveau du module (hors du composant), une seule fois", () => {
    const vorKomponente = ECRAN.slice(0, ECRAN.indexOf("export default function UnterkunftUebersicht"));
    expect(vorKomponente).toMatch(/const UEBERSICHT_TOR = waechterTor\(\);/);
    expect(ECRAN.match(/UEBERSICHT_TOR = waechterTor\(/g)).toHaveLength(1);
  });
  it("l'émission et les quatre balayages partent DANS la porte, signés par tout le soll", () => {
    expect(ECRAN).toMatch(/UEBERSICHT_TOR\.lauf\(sollSignatur\(lot, nachfassLot\.lot, zahlungSoll, vertragSoll, kapSoll, nachfassLot\.sollIds\), async \(\) => \{[\s\S]*?await notificationsRepository\.sendeAlle\(lot\);[\s\S]*?praefix: UK_NACHFASS_PRAEFIX[\s\S]*?\}\)\.catch\(/);
    expect(ECRAN).not.toMatch(/\(async \(\) => \{\s*\n\s*if \(lot\.length\) await notificationsRepository\.sendeAlle\(lot\);/);
  });
  it("la porte : deux ouvertures au même soll = une écriture ; un soll changé repart", async () => {
    const tor = waechterTor();
    let n = 0;
    const lot = [{ id: "uk-zahlung:verwaltung:z1" }];
    await tor.lauf(sollSignatur(lot, [], ["uk-zahlung:verwaltung:z1"]), async () => { n += 1; });
    await tor.lauf(sollSignatur(lot, [], ["uk-zahlung:verwaltung:z1"]), async () => { n += 1; });
    expect(n).toBe(1);
    await tor.lauf(sollSignatur([], [], []), async () => { n += 1; });
    expect(n).toBe(2);
  });
});
