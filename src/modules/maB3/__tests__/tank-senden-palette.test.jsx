// FIX-TANK · inventaire n°8 (Senden), n°9 (Neue Anfrage), n°21 (défilement interne) — BLOQUANTS.
// Tank n'ouvre plus d'écran de l'ancienne app : « Beleg senden » ouvre la feuille palette TankBlattBeleg, « Neue Anfrage »
// l'assistant dans la feuille palette TankBlattNeu (✕ et « Abbrechen » : le retour), « liste » mène à #tk-liste de la page.
// Mutants : l'ancien MeineAnfragen remis dans TankMa → ROUGE ; « neu » qui remplace la page → ROUGE ; ✕ / Abbrechen sans retour → ROUGE ;
//           un emoji dans la feuille Beleg → ROUGE ; l'ancien .kf-liste (défilement interne) dans la feuille → ROUGE.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import TankBlattBeleg from "../TankBlattBeleg.jsx";
import { belegModus, belegOptionen } from "../tankBeleg.js";

const lies = (f) => readFileSync(fileURLToPath(new URL("../" + f, import.meta.url)), "utf8");
const TANK = lies("TankMa.jsx"), NEU = lies("TankBlattNeu.jsx"), BELEG = lies("TankBlattBeleg.jsx");

const tankPalette = (q) => !/MeineAnfragen/.test(q.replace(/^\/\/.*$/gm, ""))
  && !/import KraftstoffAnfrage/.test(q)
  && !/if \(ansicht === "neu"\) return/.test(q) && !/if \(ansicht === "liste"\) return/.test(q)
  && /\{ansicht === "neu" && !nurLesen && \(\s*<Blatt onClose=\{\(\) => setAnsicht\("bild"\)\}>\s*<TankBlattNeu [^>]*onClose=\{\(\) => setAnsicht\("bild"\)\} \/>/.test(q)
  && /blatt\.art === "beleg" && [^\n]*<TankBlattBeleg /.test(q)
  && /else setBlatt\(\{ art: "beleg", id \}\)/.test(q)
  && /getElementById\("tk-liste"\)/.test(q);
const neuMitRueckweg = (q) => /<button className="mx-x mxb3-x" data-a="close" aria-label="Schließen" onClick=\{onClose\}>/.test(q)
  && /data-a="nkAbbrechen" onClick=\{\(\) => \{ [^\n]*onClose\(\); \}\}/.test(q) && /onFertig=\{onClose\}/.test(q) && /className="mx-sh-b mxb3-nk"/.test(q);

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const fehlt = { id: "a1", nummer: "KA-118", status: "angenommen", besonderheit: false, schichtId: "s1", schichtInfo: { baustelle: "BS-021 · Hafenblock" },
  betragFreigegeben: 68.4, transaktion: { id: "t1", betrag: 68.4, gesendetAm: "2026-11-02T08:00:00Z" }, beleg: { status: "fehlt" } };
const html = (a) => renderToStaticMarkup(<TankBlattBeleg anfrage={a} onEinreichen={() => {}} onErgaenzen={() => {}} onClose={() => {}} />);

describe("Tank · Senden et Neue Anfrage en feuilles palette", () => {
  it("TankMa : ni MeineAnfragen ni écran de remplacement ; Beleg → feuille, Neue Anfrage → feuille avec retour, liste → #tk-liste", () => { expect(tankPalette(TANK)).toBe(true); });
  it("TankBlattNeu : ✕ et « Abbrechen » ramènent à Tank, l'envoi aussi ; l'assistant porte la peau palette", () => { expect(neuMitRueckweg(NEU)).toBe(true); });
  it("feuille Beleg (Beleg manquant) : champs palette pleine largeur, libellés au-dessus, aucun emoji, aucun défilement interne", () => {
    const h = html(fehlt);
    expect(h).toContain('data-beleg-modus="einreichen"');
    expect(h).toMatch(/<label class="mx-fld">km-Stand \(Tacho\)<input/);
    expect(h).toMatch(/<label class="mx-fld">Betrag €<input/);
    expect(h).toContain('class="mx-file"');
    expect(h).toMatch(/class="mx-btn gold" data-a="belegSenden" disabled=""/);   // sans pièce ni Betrag : inerte, et le dit (title)
    expect(h).toContain('title="Zuerst den Beleg anhängen"');   // audit 10.11 (tank M1) : la pièce d'abord, au premier dépôt aussi
    expect(EMOJI.test(h)).toBe(false);
    expect(h).not.toMatch(/kf-liste|kf-beleg|max-height/);
  });
  it("feuille Beleg déposé, en attente : la porte n°249 (Nachreichen), sans km-Stand ; décidé : rien d'ouvert", () => {
    const nach = { ...fehlt, status: "beleg_erhalten", beleg: { status: "eingereicht", belegBetrag: 60 } };
    expect(belegModus(nach)).toBe("nachreichen");
    const h = html(nach);
    expect(h).toContain("Beleg nachreichen"); expect(h).not.toContain("km-Stand");
    expect(h).toContain('title="Zuerst den Beleg anhängen"');
    expect(belegModus({ ...fehlt, status: "abgeschlossen", beleg: { status: "akzeptiert" } })).toBe(null);
    expect(belegOptionen(fehlt)).toEqual([{ schichtId: "s1", baustelle: "BS-021 · Hafenblock" }]);
  });
  it("Mutant : l'ancien écran MeineAnfragen remis dans TankMa → ROUGE", () => {
    const mut = TANK.replace('import TankBlattBeleg from "./TankBlattBeleg.jsx";', 'import TankBlattBeleg from "./TankBlattBeleg.jsx";\nimport MeineAnfragen from "../kraftstoff/components/MeineAnfragen.jsx";');
    expect(mut).not.toBe(TANK); expect(tankPalette(mut)).toBe(false);
  });
  it("Mutant : « Beleg senden » qui retombe sur la liste → ROUGE", () => {
    const mut = TANK.replace('else setBlatt({ art: "beleg", id })', 'else setAnsicht("liste")');
    expect(mut).not.toBe(TANK); expect(tankPalette(mut)).toBe(false);
  });
  it("Mutant : ✕ ou « Abbrechen » sans retour → ROUGE", () => {
    for (const mut of [NEU.replace('aria-label="Schließen" onClick={onClose}', 'aria-label="Schließen"'), NEU.replace("entwurfVerwerfen(me && me.id); onClose(); }}", "entwurfVerwerfen(me && me.id); }}")]) {
      expect(mut).not.toBe(NEU); expect(neuMitRueckweg(mut)).toBe(false);
    }
  });
  it("Mutant : un emoji dans la feuille Beleg → ROUGE", () => {
    const mut = BELEG.replace(': tt("Beleg oder PDF hinzufügen")}</b>', ': "📷 " + tt("Beleg oder PDF hinzufügen")}</b>');
    expect(mut).not.toBe(BELEG); expect(EMOJI.test(mut.replace(/^\/\/.*$/gm, ""))).toBe(true);
    expect(EMOJI.test(BELEG.replace(/^\/\/.*$/gm, ""))).toBe(false);
  });
});
