// ============================================================
//  L-REFUS-5 · P100-10 × 050-F8 (11.11.2026) — banc LIB : les mots du Papierkorb
//  (« Papierkorb », « gelöscht », « wiederherstellen ») ne mènent à `dokumente`
//  que si l'appelant dit que le profil lit le Papierkorb (`papierkorbLesbar`).
//  ROUGE AVANT : ② (le Teamleiter était envoyé sur Personal).
//  Le témoin p050 (preuves-1111) passe par l'expression `schirme` d'App.jsx et
//  n'appelle pas la lib avec `papierkorbLesbar` : il ne verdira qu'avec l'appel
//  posé dans App.jsx (pas à moi) — ce banc prouve la part lib.
// ============================================================
import { describe, it, expect } from "vitest";
import { sucheAlles, SCHIRM_STICHWORTE } from "../../lib/globalSuche.js";
import { darfPapierkorbLesen } from "../../modules/papierkorb/logic.js";

const schirme = [{ view: "dokumente", label: "Personal", gruppe: "PERSONAL" }, { view: "konto", label: "Mein Konto", gruppe: "TEAM" }];
const allow = ["dokumente", "konto"];
const bild = (q, extra = {}) => sucheAlles(q, { schirme, allow, ...extra }).filter((r) => r.art === "Bildschirm").map((r) => r.view);

describe("050-F8 · la loupe ne promet pas un Papierkorb qu'on ne peut pas lire", () => {
  it("① défaut (rien dit) : comme avant, « Papierkorb » → dokumente (P100-10 reste)", () => {
    expect(bild("papierkorb")).toEqual(["dokumente"]);
  });
  it("② Teamleiter (papierkorbLesbar:false) : « Papierkorb », « gelöscht », « wiederherstellen » → rien", () => {
    expect(darfPapierkorbLesen("teamleiter")).toBe(false);
    for (const w of SCHIRM_STICHWORTE.dokumente) expect(bild(w, { papierkorbLesbar: darfPapierkorbLesen("teamleiter") }), w).toEqual([]);
  });
  it("③ Verwaltung (papierkorbLesbar:true) : « Papierkorb » → dokumente", () => {
    expect(bild("papierkorb", { papierkorbLesbar: darfPapierkorbLesen("verwaltung") })).toEqual(["dokumente"]);
  });
  it("④ sans le Papierkorb, l'écran Personal se trouve toujours par son nom, et « Passwort » mène à konto", () => {
    expect(bild("personal", { papierkorbLesbar: false })).toEqual(["dokumente"]);
    expect(bild("passwort", { papierkorbLesbar: false })).toEqual(["konto"]);
  });
});
