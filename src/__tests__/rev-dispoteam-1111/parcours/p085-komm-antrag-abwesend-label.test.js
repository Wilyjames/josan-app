// ROUGE VOULU : une Krankmeldung masquée par le serveur (typ « abwesend », spec state:antraege, règle
// personal.gesundheit_lesen|lohn.betraege_lesen) s'affiche « Sonstiger Antrag » dans Kommunikation → Anträge —
// à verdir par la correction dans src/modules/dispoteam/komm/kommRubriken.js (l. 69, ANTRAG_TYP sans « abwesend »).
// ============================================================
//  PARCOURS 085 (11.11.2026) : vu à l'écran (compte material, monde de banc) : « Milan … · Sonstiger Antrag »,
//  rangée chez l'Einsatzleitung, alors que le serveur a rendu { typ: "abwesend", von, bis } pour une Krankmeldung.
//  Attendu : un libellé neutre, vrai et sans donnée de santé — « Abwesenheit » — jamais « Sonstiger Antrag ».
// ============================================================
import { describe, it, expect } from "vitest";
import { antragZeile } from "../../../modules/dispoteam/komm/kommRubriken.js";

// monde inventé : la forme EXACTE rendue par app_state_eigen_lesen pour un profil sans droit santé
const MASKIERT = { id: "p85-k", typ: "abwesend", name: "Erfunden Krank", status: "eingereicht", erstellt: "2026-11-10T08:00:00Z", von: "2026-11-11", bis: "2026-11-11" };

describe("PARCOURS 085 — une absence masquée garde un libellé juste", () => {
  it("ROUGE : typ « abwesend » → « Abwesenheit », pas « Sonstiger Antrag »", () => {
    const z = antragZeile(MASKIERT, Date.parse("2026-11-11T09:00:00Z"));
    expect(z.titel).not.toContain("Sonstiger Antrag");
    expect(z.typ.l).toBe("Abwesenheit");
  });
  it("témoin : Urlaub et Krank gardent leurs libellés", () => {
    expect(antragZeile({ ...MASKIERT, typ: "urlaub" }).typ.l).toBe("Urlaub / Abwesenheit");
    expect(antragZeile({ ...MASKIERT, typ: "krank" }).typ.l).toBe("Krankmeldung (AU)");
  });
});
