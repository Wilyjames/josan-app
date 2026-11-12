// 08.11.2026 · LAUF 4 · B1-r2 — les lignes Sakra-Kanal, Qualitätsstelle et Schwarzes Brett de la maquette,
// nourries par les magasins de prod : Sakra-Kanal = kanalSichtFuerLeser (ln, membre Sakra seulement),
// Qualitätsstelle = fil d'Abteilung « qm » (meineAbteilungsFaeden), Schwarzes Brett = useAnschlaege (liste + ungelesen).
import { ABTEILUNG_IKONEN } from "../../../lib/abteilungIkonen.js";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { chatsZeilen } from "../chatsZeilen.js";
import TeamChats from "../TeamChats.jsx";

const JETZT = new Date("2026-11-09T09:00:00");
const EIN = {
  sakra: { nachrichten: [{ vonName: "MA-9", text: "alt", ts: "2026-11-08T08:00:00" }, { vonName: "MA-20", text: "BS-033 ist hochgeladen.", ts: "2026-11-09T08:20:00" }], bilanz: { ungelesen: 2 } },
  brett: { liste: [{ id: "a1", titel: "Neue Sicherheitsunterweisung", von: "MA-1", ts: "2026-11-09T07:30:00" }], ungelesen: 1 },
  abtFaeden: [{ abteilungId: "qm", konvId: "k-qm", abteilung: { id: "qm", label: "Qualitätsstelle" }, letzterVon: "QM", letzterText: "Deine Erklärung ist gefragt", vomBuero: true, letzteTs: "2026-11-09T07:12:00", ungelesen: 1 }],
  dispo: { maId: "ma-13", msgs: [] },
  jetzt: JETZT,
};

describe("Team MA · Sakra-Kanal, Qualitätsstelle, Schwarzes Brett", () => {
  const z = chatsZeilen(EIN);
  const titel = z.map((r) => r.titel);
  // FIX-TEAM 09.11 · ORDRE DE LE PROPRIÉTAIRE : les conversations par dernier message (Sakra 08:20, Brett 07:30, QM 07:12), la Dispo sans message en dernier
  it("par dernier message (ordre de le propriétaire) : Sakra-Kanal, Schwarzes Brett, Qualitätsstelle, Disposition", () => {
    expect(titel).toEqual(["Sakra-Kanal", "Schwarzes Brett", "Qualitätsstelle", "Disposition"]);
  });
  it("Sakra-Kanal : dernier message « MA-20: … », heure, non lus du lecteur", () => {
    const s = z.find((r) => r.art === "sakra");
    expect(s).toMatchObject({ vorschau: "MA-20: BS-033 ist hochgeladen.", zeit: "08:20", ungelesen: 2 });
  });
  it("Schwarzes Brett : dernier Aushang « MA-1: Aushang: … », non lus", () => {
    const b = z.find((r) => r.art === "brett");
    expect(b).toMatchObject({ vorschau: "MA-1: Aushang: Neue Sicherheitsunterweisung", zeit: "07:30", ungelesen: 1 });
  });
  it("pas de Sakra-Kanal pour un non-Sakra (sakra null), pas de Brett sans Aushang", () => {
    const t = chatsZeilen({ ...EIN, sakra: null, brett: { liste: [], ungelesen: 0 } }).map((r) => r.art);
    expect(t).not.toContain("sakra"); expect(t).not.toContain("brett");
  });
  it("rendu : bouclier sur --mx-team-sakra (coque A1), punaise sur --lila", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={z} />);
    // MA-13 09.11 (le propriétaire : « multicolore j'ai dit ») : la teinte d'un fil est posée DEUX fois — sur la
    // rangée (le voile et son filet la lisent) et sur son disque. Pas une de plus : deux exactement.
    expect((h.match(/--c:var\(--mx-team-sakra\)/g) || []).length).toBe(2);   // Sakra-Kanal : rangée + disque
    // FIX-TEAM 09.11 (A 01:32Z, passe sombre) : --mx-avatar-neu tombait à 2,1:1 en sombre ; le Brett prend sa couleur de la table partagée
    expect((h.match(new RegExp("--c:" + ABTEILUNG_IKONEN.brett.farbe, "g")) || []).length).toBeGreaterThanOrEqual(1);
    // FIX-TEAM 09.11 (ordre de le propriétaire) : Qualitätsstelle = son emoticone de la table partagee (bouclier, sa couleur), plus le jeton pale
    expect((h.match(new RegExp("--c:" + ABTEILUNG_IKONEN.qualitaet.farbe, "g")) || []).length).toBe(4);   // sa conversation + sa ligne d annuaire, rangée et disque chacune
    expect(h).toContain('data-ikone="Schild"');
  });
});
