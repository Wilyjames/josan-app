// ============================================================
//  REVUE bestaetigung · 11.11.2026 · D5 (reste de l'audit, F01).
//
//  `rueckRepository.abwesenheitAbgleichen` (lancé par le Wochenplan à son
//  ouverture) attendait la fin de la fenêtre de chargement (jusqu'à 8 s,
//  lib/sentinelle.js) À L'INTÉRIEUR de la file sérialisée de `state:conf2` :
//  pendant ce temps, aucune confirmation (bouton du Mitarbeiter, ✓ de la
//  Dispo, validation d'un retour WhatsApp) ne pouvait passer. Il attend
//  désormais DEVANT la file, puis y entre pour lire et écrire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSeriell } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { bewaffneLadewache } from "../../lib/sentinelle.js";
import { rueckRepository, CONF2_KEY } from "../../modules/bestaetigung/repository.js";
import { emptyBlock } from "../../lib/woche.js";

function fauxDocument() {
  const l = {};
  return { addEventListener: (t, f) => { l[t] = f; }, geste: () => l.pointerdown && l.pointerdown() };
}
function woche() {
  const b = emptyBlock();
  b.titles[2] = "Bf Beispielstadt";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  return { tag: "12.10-18.10.26", monday: new Date(2026, 9, 12), blocks: [b] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("D5 · le rapprochement d'absences attend devant la file, pas dedans", () => {
  it("pendant la fenêtre de chargement, une confirmation passe sans attendre", async () => {
    const doc = fauxDocument();
    bewaffneLadewache(doc);
    let abgleichFertig = false;
    const abgleich = rueckRepository.abwesenheitAbgleichen({ week: woche(), istAbwesend: () => false, maId: () => null })
      .then((r) => { abgleichFertig = true; return r; });
    await new Promise((r) => setTimeout(r, 20));
    const stand = await Promise.race([
      sSeriell(CONF2_KEY, async () => "GESCHRIEBEN"),
      new Promise((r) => setTimeout(() => r("WARTET"), 300)),
    ]);
    doc.geste();                                   // le premier geste ferme la fenêtre (banc rouge compris)
    expect(stand).toBe("GESCHRIEBEN");
    expect(abgleichFertig).toBe(false);            // le rapprochement attendait encore le geste
    expect(await abgleich).toEqual({ faelle: [], notifs: [] });
  });

  it("GARDE · le rapprochement attend toujours la fin de la fenêtre avant de lire", async () => {
    const doc = fauxDocument();
    bewaffneLadewache(doc);
    let fertig = false;
    const p = rueckRepository.abwesenheitAbgleichen({ week: woche(), istAbwesend: () => false, maId: () => null })
      .then(() => { fertig = true; });
    await new Promise((r) => setTimeout(r, 100));
    expect(fertig).toBe(false);
    doc.geste();
    await p;
    expect(fertig).toBe(true);
  });
});
