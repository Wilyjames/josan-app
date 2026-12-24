// ============================================================
//  T04 (12.11.2026, M1.ba-12) — la porte déclarée de maNachtraeglichRepository (torWache("kraftstoff")) ne retire
//  AUCUN droit : pour CHAQUE rôle (tous les profils de la Disposition + la session « mitarbeiter »), le geste T04 passe
//  ou est refusé EXACTEMENT comme l'écriture d'aujourd'hui de state:fuelreq par la même personne — kraftstoffRepository.einreichen,
//  la porte « kraftstoff » de c502 (prod du 34). Les gestes T04 n'existent pas sur c502 ; derrière l'interrupteur AUS ils n'écrivent rien.
//  Données inventées, magasin en mémoire (démo).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { ALLE_PROFILE } from "../../../lib/roles.js";
import { kraftstoffRepository } from "../repository.js";
import { maNachtraeglichRepository as R } from "../maNachtraeglich.js";

const MA = "ma-t04-porte";
const EIN = { "kraftstoff:ma_nachtraeglich": "ein" };
const ROLLEN = [...ALLE_PROFILE, "mitarbeiter"];

const ergebnis = async (f) => { try { await f(); return "ok"; } catch (e) { return /Keine Berechtigung/.test(String(e && e.message)) ? "porte" : "autre:" + String(e && e.message).slice(0, 60); } };
const leer = () => Object.keys(MEM).forEach((k) => delete MEM[k]);

beforeEach(() => { setDemo(true); leer(); vi.restoreAllMocks(); });
afterEach(() => { setVerlaufAkteur(null); });

describe("T04 · porte kraftstoff : aucun droit retiré, rôle par rôle", () => {
  it("la session mitarbeiter passe les trois gestes (jugée au serveur par la règle MA)", async () => {
    setVerlaufAkteur({ name: "Probe", drole: "mitarbeiter" });
    const a = await kraftstoffRepository.einreichen({ maId: MA, name: "Probe", schichtId: null, besonderheit: true, besonderheitGrund: "Probe", betragVorschlag: 20 });
    expect(await ergebnis(() => R.anfrageKorrigieren({ anfrageId: a.id, maId: MA, betragVorschlag: 18, grund: "kürzer", karte: EIN }))).toBe("ok");
    // « Beleg verloren » sur une demande à qui il ne manque aucun Beleg : refusé par la règle MÉTIER, jamais par la porte.
    const bv = await ergebnis(() => R.belegVerlustMelden({ anfrageId: a.id, maId: MA, grund: "weg", karte: EIN }));
    expect(bv).not.toBe("porte");
    expect(bv).toMatch(/^autre:Zu dieser Anfrage fehlt kein Beleg/);
    expect(await ergebnis(() => R.anfrageZurueckziehen({ anfrageId: a.id, maId: MA, grund: "doch nicht", karte: EIN }))).toBe("ok");
  });

  it(`pour chacun des ${ROLLEN.length} rôles, la porte T04 juge comme l'écriture d'aujourd'hui (einreichen, porte kraftstoff de c502)`, async () => {
    const tabelle = [];
    for (const r of ROLLEN) {
      leer();
      setVerlaufAkteur(null);   // la demande de départ, hors session
      const a = await kraftstoffRepository.einreichen({ maId: MA, name: "Probe", schichtId: null, besonderheit: true, besonderheitGrund: "Probe", betragVorschlag: 20 });
      setVerlaufAkteur({ name: "Probe", drole: r });
      const heute = await ergebnis(() => kraftstoffRepository.einreichen({ maId: MA, name: "Probe", schichtId: null, besonderheit: true, besonderheitGrund: "Probe 2", betragVorschlag: 10 }));
      const t04 = await ergebnis(() => R.anfrageZurueckziehen({ anfrageId: a.id, maId: MA, grund: "Probe", karte: EIN }));
      tabelle.push({ r, heute, t04 });
    }
    // Ni l'une ni l'autre n'échoue pour une autre raison que la porte.
    expect(tabelle.filter((z) => z.heute.startsWith("autre") || z.t04.startsWith("autre"))).toEqual([]);
    // Le cœur : même verdict, rôle par rôle.
    expect(tabelle.filter((z) => z.heute !== z.t04)).toEqual([]);
    // Et la liste est bien faite : mitarbeiter et au moins un profil passent.
    expect(tabelle.find((z) => z.r === "mitarbeiter").t04).toBe("ok");
    expect(tabelle.some((z) => z.r !== "mitarbeiter" && z.t04 === "ok")).toBe(true);
    console.log("[T04 porte] " + tabelle.map((z) => `${z.r}:${z.t04}`).join(" "));
  });

  it("les gestes T04 ne sont appelés que par l'écran du Mitarbeiter (maB3) et par Wily pour la personne connectée", () => {
    // Ordre n°18 / règle 13:18Z : /lohn/i sur le chemin ENTIER (relatif au dépôt) écarte AVANT toute lecture ; seules ces 2 exceptions exactes (« digita·lOhne », « signa·lOhne », pas de la paie) sont lues.
    const LOHN_EXAKT = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
    const rufer = fs.readdirSync("src", { recursive: true })
      .filter((f) => { const r = "src/" + String(f).split("\\").join("/"); return !/lohn/i.test(r) || LOHN_EXAKT.has(r); })
      .filter((f) => /\.(js|jsx)$/.test(f) && !/__tests__/.test(f) && !/kraftstoff[\\/]maNachtraeglich\.js$/.test(f))
      // Le pont (B57, chargé seulement clé vernetzung:pont_1218 AN) NOMME l'objet dans sa table (`objekt: "…"`, texte, jamais un appel) : seule cette ligne-là est écartée, comptée plus bas.
      .filter((f) => { const t = fs.readFileSync("src/" + f, "utf8"); return (String(f).split("\\").join("/") === "lib/vernetzung/pontDomaenen/res.js" ? t.replace(/objekt:\s*"maNachtraeglichRepository"/g, "") : t).includes("maNachtraeglichRepository"); })   // l'effacement vaut SEULEMENT pour pontDomaenen/res.js (réserve A3)
      .map((f) => f.split("\\").join("/"));
    // 25.12. (A4) : Wily, dans l'app du Mitarbeiter, dit les mêmes gestes (ma5Tueren.js) ; chaque appel porte le maId de la personne connectée, jamais celui d'un autre.
    expect(rufer.sort()).toEqual(["modules/assistent/voll1224/ma5Tueren.js", "modules/maB3/TankNachtraeglich.jsx"]);
    const rufe = fs.readFileSync("src/modules/assistent/voll1224/ma5Tueren.js", "utf8").split("maNachtraeglichRepository.").slice(1).map((t) => t.slice(0, t.indexOf("})")));
    expect(rufe.length).toBeGreaterThan(0); for (const r of rufe) expect(r, r).toContain("maId: ich().maId");
    // la ligne du pont : UNE seule, en texte, dans la table du domaine res ; elle n'appelle rien (le pont est AUS par défaut)
    const pontRes = fs.readFileSync("src/lib/vernetzung/pontDomaenen/res.js", "utf8");
    expect(pontRes.split("maNachtraeglichRepository").length - 1).toBe(1);
    // réserve A3 : exactement UN fichier de src porte la forme `objekt: "maNachtraeglichRepository"` (res.js) — un second, ailleurs, ne serait pas effacé et ferait rougir l'inventaire ci-dessus
    const portent = fs.readdirSync("src", { recursive: true }).filter((f) => { const r = "src/" + String(f).split("\\").join("/"); return /\.(js|jsx)$/.test(r) && !/__tests__/.test(r) && (!/lohn/i.test(r) || LOHN_EXAKT.has(r)); })
      .filter((f) => /objekt:\s*"maNachtraeglichRepository"/.test(fs.readFileSync("src/" + f, "utf8"))).map((f) => String(f).split("\\").join("/"));
    expect(portent).toEqual(["lib/vernetzung/pontDomaenen/res.js"]);
    expect(pontRes).toMatch(/objekt:\s*"maNachtraeglichRepository"/);
    expect(pontRes).not.toMatch(/maNachtraeglichRepository\s*[.(]/);
    const ma = fs.readFileSync("src/modules/maB3/TankMa.jsx", "utf8");
    expect(ma).toMatch(/const t04 = !nurLesen && nachtraeglichAn\(\)/);
  });
});
