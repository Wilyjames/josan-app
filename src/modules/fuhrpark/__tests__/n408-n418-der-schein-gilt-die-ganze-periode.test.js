// ------------------------------------------------------------
//  DÉFAUTS n°408 et n°418 (K-0263, 29.08) — R12, LES BORDS ET LE CYCLE DE VIE.
//
//    n°408  MESURÉ : permis de P-R01-VOLLZEIT mis à gültig bis = demain ;
//           « Neue Periode » von = J+4, bis = J+9 sur DA-AB 1350 — une période
//           ENTIÈREMENT postérieure à l'expiration — ACCEPTÉE (toast de succès,
//           une écriture réseau). Le permis n'était jugé qu'AUJOURD'HUI.
//           Wortlaut 170 : « pas de Zuordnung sans permis valable — l'absent
//           refusé comme le périmé » ; A12 : « jugé à la date de la SCHICHT ».
//           DÉCISION DE PROPRIETAIRE (02.09) : valable sur TOUTE la période.
//    n°418  MESURÉ : véhicule au statut WERKSTATT assigné « SOFORT » sans un
//           mot — aucune bande .kf-abl, seul canal d'avertissement de la carte.
//           DÉCISION DE PROPRIETAIRE (02.09) : autoriser, mais le dire et le noter.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository } from "../repository.js";
import { fahrzeugWarnung, fuehrerscheinSperrTextFuerZeitraum } from "../logic.js";

const iso = (t) => {
  const d = new Date(Date.now() + t * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
// RESSERRÉ 05.09.2026 — DÉCISION DE PROPRIETAIRE n°26c-date (ENTSCHEIDUNGEN-26 §C,
// « la date en clair ») étendue aux BORNES de la période par le défaut S48
// (« toute date du Fuhrpark en JJ.MM.AAAA »). Ce banc épinglait les bornes en
// ISO ; il épingle maintenant la forme que l'homme lit. La clause défendue —
// « le refus NOMME la période » — n'est pas desserrée : elle est mesurée sur le
// bon texte, et l'ISO y devient interdit.
const tag = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso(t)); return `${m[3]}.${m[2]}.${m[1]}`; };
const JSX = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("n°408 — le permis est jugé sur toute la période", () => {
  it("① UNIT — valable au début, expiré avant la fin : refusé, et le refus nomme la période", () => {
    const fs = { nummer: "B-1", klassen: "B", gueltigBis: iso(1) };
    expect(fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(0), iso(0)), "aujourd'hui seul : rien ne s'oppose").toBeNull();
    // Une période ENTIÈREMENT postérieure : déjà périmé à von — le refus est celui du périmé.
    const txt = fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(4), iso(9));
    expect(txt, "K-0263 : la porte acceptait").toMatch(/abgelaufen|nur gültig bis/i);
    expect(txt).not.toContain("innerhalb der Periode");
    // Valable à von, périmé avant bis : le refus NOMME la période.
    const mitten = fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(0), iso(5));
    expect(mitten, "expire EN COURS de période : refusé aussi").toMatch(/abgelaufen|nur gültig bis/i);
    expect(mitten).toContain(`innerhalb der Periode (${tag(0)} – ${tag(5)})`);
    expect(mitten, "n°26c-date : plus aucune date ISO dans un refus").not.toContain(iso(0));
    expect(fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(4), null), "période ouverte après expiration : refusé à von").toBeTruthy();
    expect(fuehrerscheinSperrTextFuerZeitraum(null, "Niemand", iso(0), iso(2)), "l'absent, comme le périmé").toBeTruthy();
  });

  it("② KETTE — « Neue Periode » refuse une période postérieure à l'expiration, accepte celle qui tient", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-N408", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-408", { nummer: "B-408", klassen: "B", gueltigBis: iso(1) });
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "ma-408", mitarbeiterName: "Vollzeit", von: iso(4), bis: iso(9) }))
      .rejects.toThrow(/abgelaufen|nur gültig bis/i);
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "ma-408", mitarbeiterName: "Vollzeit", von: iso(0), bis: iso(5) }),
      "expire en cours de période").rejects.toThrow(/innerhalb der Periode/);
    const ok = await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "ma-408", mitarbeiterName: "Vollzeit", von: iso(-3), bis: iso(0) });
    expect(ok).toBeTruthy();
    const u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen.filter((z) => z.fahrzeugId === f.id)).toHaveLength(1);
  });

  it("③ KETTE — prolonger une période au-delà de l'expiration est refusé de la même façon", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-N408B", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-408b", { nummer: "B-408b", klassen: "B", gueltigBis: iso(2) });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "ma-408b", mitarbeiterName: "Vollzeit", von: iso(-1), bis: iso(1) });
    const u = await fuhrparkRepository.uebersicht();
    const z = u.zuordnungen.find((x) => x.fahrzeugId === f.id);
    await expect(fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z.id, bis: iso(10) })).rejects.toThrow(/innerhalb der Periode/);
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z.id, bis: iso(2) });
  });
});

describe("n°418 — un véhicule à l'atelier s'assigne, mais ça se dit et ça se note", () => {
  it("④ UNIT — l'avertissement existe pour Werkstatt et stillgelegt, pas pour verfügbar", () => {
    expect(fahrzeugWarnung({ status: "werkstatt" })).toMatch(/Werkstatt/);
    expect(fahrzeugWarnung({ status: "stillgelegt" })).toMatch(/stillgelegt/);
    expect(fahrzeugWarnung({ status: "verfuegbar" })).toBeNull();
    expect(fahrzeugWarnung(null)).toBeNull();
  });

  it("⑤ KETTE — l'assignation passe, rend l'avertissement et l'écrit au journal", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-N418", typ: "auto", status: "werkstatt" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-418", { nummer: "B-418", klassen: "B", gueltigBis: "2030-12-31" });
    const r = await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-418", mitarbeiterName: "Storno", akteur: "Banc" });
    expect(r.mitarbeiterId, "K-0263 : accepté — et c'est voulu").toBe("ma-418");
    expect(r.hinweis).toMatch(/Werkstatt/);
    const ev = (await verlaufListe("fuhrpark")).find((e) => e.aktion === "zuordnung_mit_hinweis" && e.ref === f.id);
    expect(ev, "le journal le note").toBeTruthy();
    expect(ev.details.status).toBe("werkstatt");
    const ok = await fuhrparkRepository.speichern({ kennzeichen: "DA-N418B", typ: "auto" });
    const r2 = await fuhrparkRepository.zuordnen({ fahrzeugId: ok.id, mitarbeiterId: "ma-418", mitarbeiterName: "Storno", akteur: "Banc",
      grund: "zweites Fahrzeug der Bank (R33, Entscheid 27.10)" });
    expect(r2.hinweis, "un véhicule verfügbar : rien à dire").toBeNull();
  });

  it("⑥ KETTE — la carte porte la bande, aux deux endroits, sans remplacer la Sperre TÜV", () => {
    expect(JSX.split("const warnung = fahrzeugWarnung(f);").length - 1).toBe(2);
    expect(JSX.split('{!sperre && warnung && <div className="kf-abl kf-hinweis">{fz4I("⚠")}{tt(warnung)}</div>}').length - 1).toBe(2);   // M12 lot 4 (05.12, GO M3) : le texte vit sous fuhrpark:emoji_lot4_1205 (AUS = hier au caractère près)
    expect(JSX).toContain("fahrzeugWarnung");
  });
});
