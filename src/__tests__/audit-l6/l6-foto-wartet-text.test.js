// ============================================================
//  AUDIT L6 (30.11.2026, relecture d'A2) — une photo de panne / de PV qui ATTEND le réseau sur l'appareil
//  (fotosAblegen → `wartend`, A2 93c5f5139c) ne se tait plus : « · Foto wird gesendet, sobald wieder Netz da
//  ist », en avertissement, dans SchadenMelden, panneQuittung (ProfilMaquette), FahrzeugProtokollSheet et
//  josanSheet. Rouge sur la base (le mot n'existe pas, l'écran dit seulement « gemeldet »), vert après.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import * as A from "../../modules/fuhrpark/fotoAnhang.js";

const TEXT = "Foto wird gesendet, sobald wieder Netz da ist";
const quelle = (p) => fs.readFileSync(p, "utf8");

describe("L6 · la photo qui attend le réseau se dit", () => {
  it("le mot et son ajout : présent seulement quand une photo attend", () => {
    expect(A.FZ_FOTO_WARTET_TEXT).toBe(TEXT);
    expect(typeof A.fotoWartetZusatz).toBe("function");
    expect(A.fotoWartetZusatz({ ids: ["f1"], ohneNetz: false, wartend: 1 })).toBe(" · " + TEXT);
    expect(A.fotoWartetZusatz({ ids: ["f1"], ohneNetz: false })).toBe("");
    expect(A.fotoWartetZusatz(null)).toBe("");
    expect(A.fotoWartetZusatz({ wartend: 2 }, (x) => "«" + x + "»")).toBe(" · «" + TEXT + "»");   // passe par tt
  });
  it("panneQuittung : « gemeldet » + le mot, en warn ; sans attente, la quittance d'hier", () => {
    expect(A.panneQuittung({ mitFoto: true, fotoWartet: true })).toEqual({ text: "⚠ Panne gemeldet — der Fuhrpark wurde benachrichtigt · " + TEXT, art: "warn" });
    expect(A.panneQuittung({ wartet: true, mitFoto: true, fotoWartet: true }).text).toMatch(new RegExp(TEXT + "$"));
    expect(A.panneQuittung({ mitFoto: true })).toEqual({ text: "✓ Panne gemeldet — der Fuhrpark wurde benachrichtigt · mit Foto", art: undefined });
    expect(A.panneQuittung({ fotoOhneNetz: true, fotoWartet: true }).text).not.toMatch(TEXT);   // perdue ≠ en attente
  });
  it("les quatre écrans passent `wartend` au mot, et l'avertissement suit", () => {
    const s = quelle("src/modules/fuhrpark/components/SchadenMelden.jsx");
    expect(s).toMatch(/fotoWartetZusatz\(fa, tt\)/);
    expect(s).toMatch(/fa\.wartend \? "warn" :/);
    expect(quelle("src/modules/ma-profil/ProfilMaquette.jsx")).toMatch(/panneQuittung\(\{ wartet, fotoOhneNetz: fa\.ohneNetz, mitFoto: fa\.ids\.length > 0, fotoWartet: !!fa\.wartend \}\)/);
    const p = quelle("src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx");
    expect(p.match(/fotoWartetZusatz\(fzFotos, tt\)/g)).toHaveLength(1);   // le PV parti (le PV en file dit déjà « nachgesendet »)
    expect(p).toMatch(/fzFotos\.wartend \|\| \(zm && zm\.art === "warn"\) \? "warn"/);
    const j = quelle("src/modules/fuhrpark/josanSheet.jsx");
    expect(j).toMatch(/fotoWartetZusatz\(fzFotos, tt\)/);
    expect(j).toMatch(/fzFotos\.wartend \|\| \(zm && zm\.art === "warn"\) \? "warn"/);
  });
});
