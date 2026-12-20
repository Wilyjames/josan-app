// ============================================================
//  BANC · ZWILLING — LE REGISTRE UNIQUE DES SIGNAUX (src/lib/zwilling/signalRegister.js ; concept Josan-Netz §4).
//  Condition 2 du coordinateur (zwab) : une seule source, aucune copie à la main ; le banc échoue si un signal du
//  code manque au registre, ou l'inverse.
//   ① concordance dans les deux sens : file des décisions ⇄ registre ⇄ table du Tagesbericht ;
//   ② ce qui n'est pas routé est NOMMÉ — une règle neuve sans fonction rend ce banc rouge (décision à prendre) ;
//   ③ la paie : un nom, jamais routé, jamais dans le réseau ;
//   ④ les canaux proposés (Q-S) : chaque type existe dans le code, chaque cible est un signal routé ;
//   ⑤ une entrée de la file → le signal unique (même id, état neu / in_arbeit, non lu dit) ;
//   ⑥ le registre nourrit le réseau sans lacune de fonction ; ⑦ la pureté.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import {
  signalRegister, signalVon, netzSignalRegeln, KANAL_VORSCHLAEGE, kanalZuSignal, signalAusEintrag, ROUTING_STAND,
} from "../signalRegister.js";
import { netzBauen, netzPruefen } from "../ablaufNetz.js";
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN, entscheidungId, ENTSCHEIDUNG_REF_TABELLE } from "../../entscheidungen.js";
import { VORRAT_STANDARD, istLohnRegel } from "../../../modules/tagesbericht/vorrat.js";

const FILE = [...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN, ...C2_REGELN].map((r) => r.regel);
const REG = signalRegister();

describe("① concordance dans les deux sens", () => {
  it("chaque règle de la file est au registre, une fois ; le registre n'a rien d'autre", () => {
    expect(REG.map((s) => s.typ).sort()).toEqual([...new Set(FILE)].sort());
    expect(new Set(REG.map((s) => s.typ)).size).toBe(REG.length);
    expect(REG.length).toBe(46);
  });
  it("chaque ligne de la table du Tagesbericht est au registre, avec SA fonction et SON Aufgabe", () => {
    for (const x of VORRAT_STANDARD) {
      expect(signalVon(x.typ), x.typ).toMatchObject({ funktion_id: x.funktion_id, aufgabe: x.aufgabe || null });
    }
  });
  it("chaque signal routé du registre vient de la table du Tagesbericht (aucune route inventée)", () => {
    const tb = new Map(VORRAT_STANDARD.map((x) => [x.typ, x]));
    for (const s of REG.filter((s) => s.funktion_id)) expect(tb.get(s.typ), s.typ).toMatchObject({ funktion_id: s.funktion_id });
  });
  it("chaque signal porte un état de routage de la liste fermée, et les attributs de sa règle", () => {
    for (const s of REG) expect(ROUTING_STAND, s.typ).toContain(s.stand);
    const r = ENTSCHEIDUNG_REGELN.find((x) => x.regel === "ln_fehlt");
    expect(signalVon("ln_fehlt")).toMatchObject({ familie: "file", besitzerRolle: r.besitzer, schwere: r.schwere, ziel: r.ziel, stand: "zugeordnet" });
    expect(signalVon("bestand_niedrig").familie).toBe("c2");
  });
});

describe("② ce qui n'est pas routé est nommé", () => {
  it("les signaux sans fonction sont exactement les quatre règles internes de la file — une règle neuve sans route rend ce banc rouge", () => {
    expect(REG.filter((s) => s.stand === "ohne_funktion").map((s) => s.typ).sort())
      .toEqual(["aufgabe_blockiert", "aufgabe_ueberfaellig", "bericht_kritisch", "kette_schritt_wartet"]);
  });
  it("les signaux portés sans Aufgabe fixe sont ceux que la table veut sans Aufgabe", () => {
    expect(REG.filter((s) => s.stand === "ohne_aufgabe").map((s) => s.typ).sort())
      .toEqual(VORRAT_STANDARD.filter((x) => !x.aufgabe).map((x) => x.typ).sort());
  });
});

describe("③ la paie : un nom, jamais routé", () => {
  it("les règles de paie sont au registre sans fonction ni Aufgabe, et jamais dans le réseau", () => {
    const paie = REG.filter((s) => s.stand === "paie");
    expect(paie.map((s) => s.typ).sort()).toEqual(FILE.filter((t) => istLohnRegel(t)).sort());
    expect(paie.length).toBeGreaterThan(0);
    for (const s of paie) expect(s, s.typ).toMatchObject({ funktion_id: null, aufgabe: null });
    expect(netzSignalRegeln().some((r) => istLohnRegel(r.typ))).toBe(false);
    expect(netzSignalRegeln()).toHaveLength(VORRAT_STANDARD.length);
  });
});

describe("④ les canaux proposés (Q-S)", () => {
  const src = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
  const alleQuellen = () => {
    const out = [];
    const geh = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") geh(p); }
      else if (/\.(js|jsx)$/.test(e.name)) out.push(fs.readFileSync(p, "utf8"));
    } };
    geh(path.join(process.cwd(), "src"));
    return out.join("\n");
  };
  it("chaque cible est un signal ROUTÉ du registre", () => {
    for (const [k, ziel] of Object.entries(KANAL_VORSCHLAEGE)) expect(signalVon(ziel)?.funktion_id, k).toBeTruthy();
  });
  it("chaque type de canal cité existe dans le code (aucun canal inventé)", () => {
    const alles = alleQuellen();
    const todo = src("src/modules/todo/logic.js");
    const material = src("src/modules/material/logic.js");
    const postfach = src("src/modules/postfachDomaenen/quellen.js");
    for (const k of Object.keys(KANAL_VORSCHLAEGE)) {
      const [kanal, ...rest] = k.split(":");
      const typ = rest.join(":");
      if (kanal === "glocke") expect(alles.includes(`"${typ}"`), k).toBe(true);
      else if (kanal === "todo") expect(todo.includes(`"${typ}:`), k).toBe(true);
      else if (kanal === "material") expect(material.includes(`"${typ}"`), k).toBe(true);
      else if (kanal === "postfach") expect(postfach.includes(`"${typ}"`), k).toBe(true);
      else throw new Error(`canal inconnu : ${k}`);
    }
  });
  it("kanalZuSignal : la proposition, ou null", () => {
    expect(kanalZuSignal("glocke", "fz_tuev")).toBe("fahrzeug_tuev_laeuft_ab");
    expect(kanalZuSignal("todo", "auto:beleg")).toBe("beleg_fehlt");
    expect(kanalZuSignal("glocke", "inconnu")).toBeNull();
  });
});

describe("⑤ une entrée de la file → le signal unique", () => {
  const id = entscheidungId("beleg_fehlt", "kw48");
  const e = { id, regel: "beleg_fehlt", tag: "2026-11-27", frist: "2026-12-02T23:59:00+01:00" };
  it("même id, objet, fonction, Aufgabe ; neu tant qu'aucune tâche ne le reprend", () => {
    const s = signalAusEintrag(e, { todos: [] });
    expect(s).toMatchObject({ id, typ: "beleg_fehlt", funktion_id: "tank_ln", routing: "zugeordnet", seit: "2026-11-27",
      frist: "2026-12-02", stand: "neu", aufgabeGelesen: true, quelle: "file" });
    expect(s.objekt).toBe(id.slice("beleg_fehlt:".length));
  });
  it("une tâche « Als Aufgabe » ouverte qui le reprend : in_arbeit ; close : neu de nouveau (le fait est encore là)", () => {
    const t = { id: "t1", refTabelle: ENTSCHEIDUNG_REF_TABELLE, refId: id, status: "offen" };
    expect(signalAusEintrag(e, { todos: [t] }).stand).toBe("in_arbeit");
    expect(signalAusEintrag(e, { todos: [{ ...t, status: "erledigt" }] }).stand).toBe("neu");
    expect(signalAusEintrag(e, { todos: [{ ...t, refTabelle: "ketten" }] }).stand).toBe("neu");
  });
  it("tâches non lues : neu, et dit non lu ; règle inconnue : aucun signal ; la personne n'est jamais copiée", () => {
    expect(signalAusEintrag(e)).toMatchObject({ stand: "neu", aufgabeGelesen: false });
    expect(signalAusEintrag({ id: "x:1", regel: "inconnue" })).toBeNull();
    const avecPersonne = signalAusEintrag({ ...e, person: "Nom Prénom" }, { todos: [] });
    expect(JSON.stringify(avecPersonne)).not.toContain("Nom Prénom");
  });
  it("un signal de paie garde son nom, sans fonction", () => {
    const typ = FILE.find((t) => istLohnRegel(t));
    expect(signalAusEintrag({ id: `${typ}:x`, regel: typ }, { todos: [] })).toMatchObject({ typ, funktion_id: null, routing: "paie" });
  });
});

describe("⑥ le registre nourrit le réseau", () => {
  it("avec les fonctions de la table, aucune règle ne mène à une fonction inconnue", () => {
    const fn = [...new Set(VORRAT_STANDARD.map((x) => x.funktion_id))].map((id) => ({ id, name: id }));
    const b = netzPruefen(netzBauen({ funktionen: fn, aufgaben: null, ablaeufe: [], signalRegeln: netzSignalRegeln(), ketten: [], verknuepfungen: null }));
    expect(b.filter((x) => x.code === "signal_funktion_fehlt")).toEqual([]);
  });
});

describe("⑦ la pureté", () => {
  it("aucune horloge, aucun réseau, aucun magasin, aucune table de paie lue", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/signalRegister.js"), "utf8").replace(/\/\/.*$/gm, "");
    expect(src).not.toMatch(/Date\.now|new Date\(|fetch\(|supabase|localStorage|useState/);
    expect(src).not.toMatch(/modules\/(lohn|urlaub|abwesenheit|zeitbefund)/);
  });
});
