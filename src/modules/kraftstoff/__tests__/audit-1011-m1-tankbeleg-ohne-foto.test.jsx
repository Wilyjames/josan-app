// Audit métier 10.11.2026 · tank-fuhrpark M1 — un Tankbeleg SANS photo ni PDF passait : bouton actif, l'Anfrage
// tombait à « Beleg erhalten », la relance s'arrêtait. Désormais : les deux écrans du dépôt (feuille palette
// TankBlattBeleg, ancien BelegUpload) restent inertes sans pièce et le disent (title) ; la porte du repository refuse
// (banc de la porte : repository.test.js, « Tankbeleg SANS fichier → refusé »).
// ROUGE sur b3166c1009 : le premier dépôt n'exigeait la pièce que pour « Nachreichen ».
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import TankBlattBeleg from "../../maB3/TankBlattBeleg.jsx";
import { BelegUpload } from "../components/MeineAnfragen.jsx";

const fehlt = { id: "a1", nummer: "KA-118", status: "angenommen", besonderheit: false, schichtId: "s1", schichtInfo: { baustelle: "BS-021" },
  betragFreigegeben: 24, transaktion: { id: "t1", betrag: 24, gesendetAm: "2026-11-02T08:00:00Z" }, beleg: { status: "fehlt" } };
const lies = (f) => readFileSync(fileURLToPath(new URL(f, import.meta.url)), "utf8");

describe("audit 10.11 tank M1 — pas de Tankbeleg sans pièce", () => {
  it("feuille palette : sans fichier, « Beleg senden » est inerte et dit « Zuerst den Beleg anhängen »", () => {
    const h = renderToStaticMarkup(<TankBlattBeleg anfrage={fehlt} onEinreichen={() => {}} onErgaenzen={() => {}} onClose={() => {}} />);
    expect(h).toMatch(/data-a="belegSenden" disabled="" title="Zuerst den Beleg anhängen"/);
  });
  it("feuille palette : la règle de la pièce vaut pour les DEUX modes (plus de « nach && »)", () => {
    const q = lies("../../maB3/TankBlattBeleg.jsx");
    expect(q).toMatch(/const fehltFoto = !fotos\.length;/);
  });
  it("ancien BelegUpload : bouton inerte sans fichier, avec le motif, et senden() refuse aussi", () => {
    const h = renderToStaticMarkup(<BelegUpload anfrage={fehlt} onEinreichen={() => {}} toast={() => {}} />);
    expect(h).toMatch(/kf-beleg-send" disabled="" title="Zuerst den Beleg anhängen"/);
    const q = lies("../components/MeineAnfragen.jsx");
    const upload = q.slice(q.indexOf("export function BelegUpload"), q.indexOf("export function BelegUpload") + 6000);
    expect(upload).toMatch(/const senden = async \(\) => \{\s*if \(!fotos\.length\)/);
  });
});
