// ============================================================
//  BUGS-947 / L10 · S089-6 — LE DEPOT D'UNE AU REPARTAIT D'UNE LISTE
//  PERIMEE ET ECRASAIT LE TRAVAIL D'UNE AUTRE MAIN.
//
//  Le fait : `nachreichen` traverse deux attentes (`prepFile`, `saveFile`)
//  puis ecrit `mitAuNachgereicht(antraege, ...)` avec la liste capturee AU
//  RENDU. Le commentaire du fichier l'avouait : la porte « ne peut relire que
//  la liste qu'on lui donne ». Ce qu'une autre main a pose pendant l'upload
//  — une AU sur un autre dossier, ou sur celui-la — etait donc reecrit par
//  une liste d'avant.
//
//  Ce banc mesure ① ce que la fonction pure fait d'une liste perimee face a
//  une liste fraiche, et ② le TEXTE de l'ecran, qui lit maintenant la liste
//  la plus recente apres les attentes (ce depot n'a ni jsdom ni
//  testing-library : on ne feint pas un navigateur qu'on n'a pas).
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mitAuNachgereicht, auNachreichenFehler } from "../../../modules/abwesenheit/logic.js";

const SCHIRM_SRC = readFileSync(
  new URL("../../../modules/abwesenheit/components/AbwesenheitenView.jsx", import.meta.url), "utf8");

// La liste telle qu'elle etait au rendu : deux Krankmeldungen sans piece.
const BEIM_RENDERN = Object.freeze([
  Object.freeze({ id: "A-1", name: "Anna Beispiel", typ: "krank", status: "genehmigt",
    von: "2026-06-02", bis: "2026-06-05" }),
  Object.freeze({ id: "A-2", name: "Bernd Beispiel", typ: "krank", status: "genehmigt",
    von: "2026-06-03", bis: "2026-06-04" }),
]);

// Ce que le depot a fait pendant les deux attentes : une AU est arrivee sur
// A-2 (un autre dossier), et une AU est arrivee sur A-1 aussi.
const INZWISCHEN = Object.freeze([
  Object.freeze({ ...BEIM_RENDERN[0], fileId: "F-fremd-1", fname: "AU-Original.pdf",
    auNachgereicht: { am: "2026-06-06T08:00:00.000Z", von: "Andere Sitzung" } }),
  Object.freeze({ ...BEIM_RENDERN[1], fileId: "F-fremd-2", fname: "AU-B.pdf",
    auNachgereicht: { am: "2026-06-06T08:01:00.000Z", von: "Andere Sitzung" } }),
]);

describe("S089-6 · l'AU s'ecrit sur la liste relue, pas sur celle du rendu", () => {
  it("avec la liste du rendu, l'AU d'un AUTRE dossier disparait", () => {
    const geschrieben = mitAuNachgereicht(BEIM_RENDERN, "A-1",
      { fileId: "F-neu", fname: "AU-neu.pdf", akteur: "Buero" });
    const a2 = geschrieben.find((a) => a.id === "A-2");
    // A-2 n'avait pas d'AU dans la liste du rendu : l'ecriture la perd.
    expect(a2.fileId).toBeUndefined();
    // Et A-1 recoit la nouvelle piece par-dessus celle qui existait deja.
    expect(geschrieben.find((a) => a.id === "A-1").fileId).toBe("F-neu");
  });

  it("avec la liste relue, l'AU de l'autre dossier reste et le doublon est refuse", () => {
    const geschrieben = mitAuNachgereicht(INZWISCHEN, "A-1",
      { fileId: "F-neu", fname: "AU-neu.pdf", akteur: "Buero" });
    expect(geschrieben.find((a) => a.id === "A-2").fileId).toBe("F-fremd-2");
    // La porte du n°119 relit : une AU deja la n'est jamais remplacee.
    expect(geschrieben.find((a) => a.id === "A-1").fileId).toBe("F-fremd-1");
    expect(geschrieben.find((a) => a.id === "A-1").auNachgereicht.von).toBe("Andere Sitzung");
  });

  it("la porte nomme son motif sur l'Antrag relu, et se taisait sur l'ancien", () => {
    const alt = BEIM_RENDERN.find((a) => a.id === "A-1");
    const frisch = INZWISCHEN.find((a) => a.id === "A-1");
    expect(auNachreichenFehler(alt, { fileId: "F-neu" })).toBeNull();
    expect(auNachreichenFehler(frisch, { fileId: "F-neu" }))
      .toBe("Für diese Krankmeldung liegt bereits eine AU vor");
  });

  it("l'ecran relit la liste apres les attentes, et n'ecrit plus la capture", () => {
    expect(SCHIRM_SRC).toContain("const aktuelleAntraege = useRef(antraege);");
    expect(SCHIRM_SRC).toContain("useEffect(() => { aktuelleAntraege.current = antraege; }, [antraege]);");
    expect(SCHIRM_SRC).toContain("const jetztAntraege = aktuelleAntraege.current || antraege || [];");
    expect(SCHIRM_SRC).toContain("mitAuNachgereicht(jetztAntraege, f.id, {");
    expect(SCHIRM_SRC).not.toContain("mitAuNachgereicht(antraege, f.id, {");
  });
});
