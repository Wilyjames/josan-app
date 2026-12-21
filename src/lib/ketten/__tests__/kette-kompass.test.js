// ============================================================
//  SMART CH7 · 12.11.2026 — banc « les étapes des Ketten deviennent des tâches
//  du Kompass » (docs/PLAN-SMART-1112.md, CH7).
//
//  FIN (plan) : une chaîne de banc à trois étapes produit exactement une ligne
//  Kompass chez le responsable de l'étape en cours, qui disparaît sur le fait
//  de clôture. AUS : read_from["smart.kette_kompass"] absent = la file et la
//  Lage d'avant, au bit près.
//
//  Le module neuf est importé à la demande : avant le chantier, chaque
//  assertion EIN rougit pour elle-même (module absent → `null`), et les
//  assertions AUS restent vertes (ce sont les gardes du « rien ne change »).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { entscheidungen, entscheidungenFuer } from "../../entscheidungen.js";
import { kompassFuerProfil } from "../../kompass.js";
import { lageFuer } from "../../smart/lage.js";
import { ketteDefinition, freigabe } from "../kette.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const SCHALTER = "smart.kette_kompass";
const JETZT = "2026-11-12T08:00:00.000Z";
const PROFILE = ["einsatzleiter", "verwaltung", "material", "unterkunft", "lnb", "projektmanager", "teamleiter", "qm"];

const modul = async () => {
  try { return await import("../ketteKompass.js"); } catch { return null; }
};
const an = () => _readFromFuerBank({ [SCHALTER]: "an" });
const aus = () => _readFromFuerBank({});
afterEach(() => aus());

// La chaîne de banc : trois étapes ; la première se fait ici (oui du profil qui
// ouvre), les deux suivantes posent une tâche chez leur porteur.
const defMit = (t2, t3) => ketteDefinition({
  code: "bank_drei",
  schritte: [
    { nr: 1, code: "s1", tor: "bank.tor", bereich: "plan", umkehrbar: true, kern: true },
    { nr: 2, code: "s2", tor: "todoRepository.todoSpeichern", bereich: "koordination", umkehrbar: true,
      zugewiesen: true, traeger: t2, bedingungCode: "b2" },
    { nr: 3, code: "s3", tor: "todoRepository.todoSpeichern", bereich: "koordination", umkehrbar: true,
      zugewiesen: true, traeger: t3, bedingungCode: "b3" },
  ],
});
const fg = (rang) => freigabe({ von: "Bank", rolle: "einsatzleiter", am: "2026-11-10T09:00:00.000Z", rang });
const schritt = (code, stand, extra = {}) => ({ code, stand, rang: 0, freigabe: null, ergebnis: null, refus: null, versuche: 0, ...extra });
const ketteMit = (stands) => ({
  id: "bank_drei:B1", kette: "bank_drei", kontext: { baustelle: "Bank-Baustelle" },
  eroeffnetAm: "2026-11-10T08:00:00.000Z", eroeffnetRolle: "einsatzleiter", abgebrochen: null,
  schritte: [
    schritt("s1", stands[0], stands[0] === "erledigt" ? { freigabe: fg(1), am: "2026-11-10T09:30:00.000Z" } : {}),
    schritt("s2", stands[1], stands[1] === "erledigt" ? { freigabe: fg(2), am: "2026-11-10T10:00:00.000Z", ergebnis: { aufgaben: ["t2"] } } : {}),
    schritt("s3", stands[2], stands[2] === "erledigt" ? { freigabe: fg(3), am: "2026-11-10T10:05:00.000Z", ergebnis: { aufgaben: ["t3"] } } : {}),
  ],
});

/** Les lignes Kompass de la règle CH7 chez ce profil. */
function linien(m, profil, kette, def, todos) {
  const src = m ? m.kettenSchritteWartend([kette], { definitionen: { bank_drei: def }, todos }) : undefined;
  const k = kompassFuerProfil(profil, { ketteSchritteWartend: src }, { jetzt: JETZT, aufschuebe: [] });
  return k.aufgaben.filter((a) => a.regel === "kette_schritt_wartet");
}

describe("CH7 · AUS : rien ne change", () => {
  it("sans interrupteur, la source des étapes n'ajoute aucun fait à la file", () => {
    aus();
    const ohne = entscheidungen({ jetzt: JETZT });
    const mit = entscheidungen({ jetzt: JETZT, ketteSchritteWartend: [{ id: "x#s1", name: "X", fuer: ["verwaltung"], stand: "freigabe" }] });
    expect(mit).toEqual(ohne);
    expect(mit.some((e) => e.regel === "kette_schritt_wartet")).toBe(false);
  });

  it("sans interrupteur, la Lage n'a pas de vue « ketten » et son Kompass est celui d'avant", () => {
    aus();
    const welt = { jetzt: JETZT };
    const a = lageFuer("einsatzleiter", welt, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: { ketten: [] } });
    const b = lageFuer("einsatzleiter", welt, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} });
    expect("ketten" in a).toBe(false);
    expect(a.kompass).toEqual(b.kompass);
  });
});

describe("CH7 · EIN : une ligne chez le responsable de l'étape en cours", () => {
  it("le module des étapes existe", async () => {
    expect(await modul()).not.toBeNull();
  });

  it("étape 1 sans oui : une seule ligne, chez le profil qui a ouvert, « wartet auf dein Ja »", async () => {
    an(); const m = await modul();
    const def = defMit("verwaltung", "material");
    const k = ketteMit(["offen", "offen", "offen"]);
    const ein = linien(m, "einsatzleiter", k, def, []);
    expect(ein.length).toBe(1);
    expect(ein[0].text).toBe("Kette wartet auf dein Ja");
    expect(linien(m, "verwaltung", k, def, []).length).toBe(0);
    expect(linien(m, "material", k, def, []).length).toBe(0);
  });

  it("étape 2 posée : la ligne passe chez son porteur, puis disparaît sur le fait de clôture", async () => {
    an(); const m = await modul();
    const def = defMit("verwaltung", "material");
    const k = ketteMit(["erledigt", "erledigt", "offen"]);
    const offen = [{ id: "t2", status: "offen" }];
    const v = linien(m, "verwaltung", k, def, offen);
    expect(v.length).toBe(1);
    expect(v[0].text).toBe("Kette wartet auf deine Antwort");
    expect(linien(m, "einsatzleiter", k, def, offen).length).toBe(0);
    // Le fait de clôture : la tâche de la Verwaltung est faite.
    const fertig = [{ id: "t2", status: "erledigt" }];
    expect(linien(m, "verwaltung", k, def, fertig).length).toBe(0);
    // L'étape suivante attend l'oui de celui qui a ouvert.
    expect(linien(m, "einsatzleiter", k, def, fertig).length).toBe(1);
  });

  it("chaîne entièrement faite et conditions observées : plus aucune ligne", async () => {
    an(); const m = await modul();
    const def = defMit("verwaltung", "material");
    const k = ketteMit(["erledigt", "erledigt", "erledigt"]);
    const todos = [{ id: "t2", status: "geprueft" }, { id: "t3", status: "erledigt" }];
    for (const p of ["einsatzleiter", "verwaltung", "material"]) expect(linien(m, p, k, def, todos).length).toBe(0);
  });

  it("condition non lue : la ligne reste et le dit (jamais un faux vert)", async () => {
    an(); const m = await modul();
    const def = defMit("verwaltung", "material");
    const k = ketteMit(["erledigt", "erledigt", "offen"]);
    const src = m ? m.kettenSchritteWartend([k], { definitionen: { bank_drei: def }, todos: null }) : null;
    expect(Array.isArray(src) && src.length === 1 && src[0].ungelesen === true && src[0].fuer[0] === "verwaltung").toBe(true);
  });

  it("chacun des huit profils prévus reçoit la ligne quand l'étape l'attend, et lui seul", async () => {
    an(); const m = await modul();
    for (const p of PROFILE) {
      const andere = p === "material" ? "unterkunft" : "material";
      const def = defMit(p, andere);
      const k = ketteMit(["erledigt", "erledigt", "offen"]);
      const todos = [{ id: "t2", status: "offen" }];
      expect([p, linien(m, p, k, def, todos).length]).toEqual([p, 1]);
      expect([p, linien(m, andere, k, def, todos).length]).toEqual([p, 0]);
    }
  });

  it("source demandée mais muette (null) : « nicht gemessen », jamais zéro", () => {
    an();
    const e = entscheidungen({ jetzt: JETZT, ketteSchritteWartend: null }).filter((x) => x.regel === "kette_schritt_wartet");
    expect(e.length).toBe(1);
    expect(e[0].nichtGemessen).toBe(true);
  });

  it("source non demandée (autres écrans) : la règle se tait", () => {
    an();
    expect(entscheidungen({ jetzt: JETZT }).some((x) => x.regel === "kette_schritt_wartet")).toBe(false);
  });

  it("un autre profil ne voit jamais la ligne d'un profil nommé", () => {
    an();
    const welt = { jetzt: JETZT, ketteSchritteWartend: [{ id: "x#s2", name: "X", fuer: ["verwaltung"], stand: "antwort" }] };
    expect(entscheidungenFuer("verwaltung", welt).filter((e) => e.regel === "kette_schritt_wartet").length).toBe(1);
    expect(entscheidungenFuer("teamleiter", welt).filter((e) => e.regel === "kette_schritt_wartet").length).toBe(0);
  });

  it("la Lage montre la vue « Ketten » : läuft, wartet auf dich, seit", async () => {
    an();
    const ketten = [{
      id: "neuer_auftrag:a1", kette: "neuer_auftrag", kontext: { baustelle: "Bank-Baustelle", auftragId: "a1" },
      eroeffnetAm: "2026-11-10T08:00:00.000Z", eroeffnetRolle: "einsatzleiter", abgebrochen: null,
      stand: "vorbereitet",
      schritte: ["baustelle_anlegen", "machbarkeit_entscheiden", "posten_eroeffnen", "material_planen", "unterkunft_pruefen", "einweisung_vorbereiten"]
        .map((c) => schritt(c, "offen")),
    }];
    const l = lageFuer("einsatzleiter", { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: { ketten } });
    expect(l.ketten && l.ketten.gelesen).toBe(true);
    expect(l.ketten && l.ketten.laeuft).toBe(1);
    expect(l.ketten && l.ketten.wartetAufDich.map((w) => [w.schritt, w.art, w.seit])).toEqual([["baustelle_anlegen", "freigabe", "2026-11-10T08:00:00.000Z"]]);
    expect(l.kompass.aufgaben.filter((a) => a.regel === "kette_schritt_wartet").length).toBe(1);
    const pm = lageFuer("projektmanager", { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: { ketten } });
    expect(pm.ketten && pm.ketten.wartetAufDich.length).toBe(0);
    expect(pm.ketten && pm.ketten.wartetAufAndere).toBe(1);
    // Le magasin muet : la vue dit « nicht gelesen », sans chiffre.
    const stumm = lageFuer("einsatzleiter", { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: { ketten: null } });
    expect(stumm.ketten && stumm.ketten.gelesen).toBe(false);
    expect(stumm.ketten && stumm.ketten.laeuft).toBe(null);
  });

  it("la ligne porte la condition de clôture et la dimension Kette", async () => {
    an(); const m = await modul();
    const def = defMit("verwaltung", "material");
    const l = linien(m, "verwaltung", ketteMit(["erledigt", "erledigt", "offen"]), def, [{ id: "t2", status: "offen" }]);
    expect(l.length === 1 && typeof l[0].abschluss === "string" && l[0].abschluss.length > 0).toBe(true);
    const { dimensionVonRegel } = await import("../../smart/dimensionen.js");
    expect(dimensionVonRegel("kette_schritt_wartet")).toEqual({ id: "kette", bekannt: true });
  });
});
