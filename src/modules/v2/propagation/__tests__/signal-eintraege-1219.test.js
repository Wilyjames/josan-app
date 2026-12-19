// C2-SIGNALE (compte 2, lot 20, 19.12) — concept 12.3 « Règles de notification » : les entrées de signal demandées en
// vague 1 (lektion_revision, v2_falsch_bereit, v2_nachweis_neu_pruefen, team_posten_ohne_loesung), prêtes à brancher
// dans signale1216/signalPlan.js (lu seulement). Données seules. TZ=UTC et TZ=Europe/Berlin.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  V2_SIGNAL_EINTRAEGE, V2_SIGNAL_EINTRAEGE_SCHALTER, v2SignalEintraegeAn, v2SignalEintraege, v2SignalEintrag,
} from "../signalEintraege.js";
import * as PROPAGATION from "../index.js";
import {
  SIGNALE, KANAELE, BUERO, signalVon, paliersVon, signaleFuerProfil, planspielPlan,
} from "../../../signale1216/signalPlan.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, "../../../../..");
const AN = { [V2_SIGNAL_EINTRAEGE_SCHALTER]: "an" };
const TYPEN = ["lektion_revision", "v2_falsch_bereit", "v2_nachweis_neu_pruefen", "team_posten_ohne_loesung"];
const KATALOG = JSON.parse(readFileSync(join(WURZEL, "src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json"), "utf8"));
const ABLAEUFE = Array.isArray(KATALOG) ? KATALOG : (KATALOG.ablaeufe || Object.values(KATALOG));
function schritt(ref) {
  const [id, nr] = ref.split("#");
  const a = ABLAEUFE.find((x) => (x.id || x.key) === id);
  if (!a) return null;
  return (a.schritte || []).find((s, i) => String(s.nr ?? i + 1) === nr) || null;
}

describe("concept 12.3 — clé AUS : rien ne change", () => {
  it("clé AUS, absente, autre valeur ou carte illisible → null", () => {
    expect(V2_SIGNAL_EINTRAEGE_SCHALTER).toBe("concept:v2_signal_eintraege_1219");
    expect(v2SignalEintraegeAn()).toBe(false);
    for (const k of [{}, { [V2_SIGNAL_EINTRAEGE_SCHALTER]: "aus" }, { [V2_SIGNAL_EINTRAEGE_SCHALTER]: true }]) {
      expect(v2SignalEintraege(k)).toBeNull();
      expect(v2SignalEintrag("v2_falsch_bereit", k)).toBeNull();
    }
    expect(v2SignalEintraege(null)).toBeNull();
  });
  it("même sortie qu'avant : index.js du moteur propagation (aktiviert) n'exporte rien de nouveau", () => {
    for (const n of ["V2_SIGNAL_EINTRAEGE", "v2SignalEintraege", "v2SignalEintrag", "V2_SIGNAL_EINTRAEGE_SCHALTER"]) expect(n in PROPAGATION).toBe(false);
    const src = readFileSync(join(HIER, "../index.js"), "utf8");
    expect(src).not.toMatch(/signalEintraege/);
  });
  it("signalPlan.js porte les quatre types, recopiés par le compte 1 (besoins-c2) sous concept:v2_signal_eintraege_1219 seulement", () => {
    // C2-ROUGES-POSE-N : le BESOIN COMPTE 1 est servi (recopie, pas d'import : signalPlan.js n'importe rien). Ce que le compte 1 a gardé
    // doit être notre entrée : même nom, canal, délai, moment de départ, fin, pas du catalogue, et le même premier destinataire ;
    // ses destinataires sont une partie des nôtres (il a retiré teamleiter de v2_falsch_bereit et v2_nachweis_neu_pruefen : son choix).
    for (const e of V2_SIGNAL_EINTRAEGE) {
      const s = signalVon(e.typ);
      expect(s, e.typ).not.toBeNull();
      expect([s.name, s.kanal, s.frist, s.wann, s.ablauf, s.ende, s.moment.art, s.an[0]], e.typ).toEqual([e.name, e.kanal, e.frist, e.wann, e.ablauf, e.ende, e.moment.art, e.an[0]]);
      for (const p of s.an) expect(e.an, e.typ).toContain(p);
      expect(s.schalter, e.typ).toBe(V2_SIGNAL_EINTRAEGE_SCHALTER);
    }
  });
});

describe("concept 12.3 — les quatre entrées, forme de signalPlan.js", () => {
  it("les quatre types demandés en vague 1, uniques, jamais en double avec un type existant", () => {
    expect(V2_SIGNAL_EINTRAEGE.map((e) => e.typ)).toEqual(TYPEN);
    // jamais en double : chaque type est UNE fois au plan, et c'est la recopie sous notre clé (aucun type d'avant ne porte ce nom)
    for (const e of V2_SIGNAL_EINTRAEGE) expect(SIGNALE.filter((s) => s.typ === e.typ).map((s) => s.schalter), e.typ).toEqual([V2_SIGNAL_EINTRAEGE_SCHALTER]);
    expect(Object.isFrozen(V2_SIGNAL_EINTRAEGE)).toBe(true);
  });
  it("règle 1 : ce qui a changé, qui agit (profil du bureau, jamais une personne ni la paie), avant quand, lieu = dossier", () => {
    for (const e of V2_SIGNAL_EINTRAEGE) {
      expect(e.name).toMatch(/\S/);
      expect(e.wann).toMatch(/\S/);
      expect(e.an.length).toBeGreaterThan(0);
      for (const p of e.an) { expect(BUERO).toContain(p); expect(p).not.toBe("lohn"); }
      expect(e.frist && (Number.isInteger(e.frist.wt) || Number.isInteger(e.frist.std))).toBe(true);
      expect(e.ort).toBe("mein_zwilling");
      expect(e.moment && e.moment.art).toBeTruthy();
      expect(e.wann).not.toMatch(/\d\s*h\b/);   // « Std. », jamais « h »
    }
  });
  it("règle 2 : canaux connus ; l'action (posten ohne Lösung) sonne, les informatifs se regroupent ou restent muets", () => {
    for (const e of V2_SIGNAL_EINTRAEGE) expect(KANAELE).toContain(e.kanal);
    const k = Object.fromEntries(V2_SIGNAL_EINTRAEGE.map((e) => [e.typ, e.kanal]));
    expect(k).toEqual({ lektion_revision: "digest", v2_falsch_bereit: "digest", v2_nachweis_neu_pruefen: "still", team_posten_ohne_loesung: "sofort" });
  });
  it("règle 4 : chaque entrée dit la réponse utile qui ferme la demande (et annule les rappels)", () => {
    for (const e of V2_SIGNAL_EINTRAEGE) expect(e.ende).toMatch(/\S/);
  });
  it("règle 5 : aucune entrée ne prend la voie prioritaire du terrain", () => {
    for (const e of V2_SIGNAL_EINTRAEGE) expect(e.kanal).not.toBe("vorrang");
  });
  it("chaque pas cité existe dans le catalogue et son porteur est le premier destinataire ; sinon la raison est dite", () => {
    for (const e of V2_SIGNAL_EINTRAEGE) {
      if (e.ablauf === null) { expect(e.ohneAblauf).toMatch(/\S/); continue; }
      const s = schritt(e.ablauf);
      expect(s, e.ablauf).toBeTruthy();
      expect(s.profil).toBe(e.an[0]);
    }
  });
  it("chaque entrée cite sa source (branche @ sha du lot de vague 1) et la clé du moteur qui la produit", () => {
    for (const e of V2_SIGNAL_EINTRAEGE) {
      expect(e.quelle).toMatch(/^reprise\/c2-[a-z]+-1219 @ [0-9a-f]{10} /);
      expect(e.schalterQuelle).toMatch(/^concept:v2_[a-z]+_121\d$/);
    }
  });
});

describe("concept 12.3 — valeurs par défaut posées (destinataires, délai, palier GF)", () => {
  const W = Object.fromEntries(V2_SIGNAL_EINTRAEGE.map((e) => [e.typ, e]));
  it("lektion_revision : einsatzleiter + statistiker, digest, frist 5 Werktage", () => {
    expect(W.lektion_revision.an).toEqual(["einsatzleiter", "statistiker"]);
    expect(W.lektion_revision.frist).toEqual({ wt: 5 });
  });
  it("v2_falsch_bereit : einsatzleiter + teamleiter, digest, frist 1 Werktag, GF au 3e palier (+3 Werktage)", () => {
    expect(W.v2_falsch_bereit.an).toEqual(["einsatzleiter", "teamleiter"]);
    expect(W.v2_falsch_bereit.frist).toEqual({ wt: 1 });
    const e = v2SignalEintrag("v2_falsch_bereit", AN);
    expect(e.paliers).toEqual({ einheit: "Werktage", stufen: [{ nach: 0, an: "traeger" }, { nach: 1, an: "vertretung" }, { nach: 3, an: "chefin" }] });
    expect(e.gf).toEqual({ nach: 3, an: "chefin" });
  });
  it("v2_nachweis_neu_pruefen : einsatzleiter (porteur du pas) + teamleiter, still, 1 Werktag avant la première échéance à risque", () => {
    expect(W.v2_nachweis_neu_pruefen.an).toEqual(["einsatzleiter", "teamleiter"]);
    expect(W.v2_nachweis_neu_pruefen.moment).toEqual({ art: "vor_frist", werktage: 1, bezug: "erste_gefaehrdete_frist" });
  });
  it("team_posten_ohne_loesung : même rythme que schicht_ohne_ersatz (moment, frist, destinataire, paliers en Std.)", () => {
    const ref = signalVon("schicht_ohne_ersatz");
    const e = W.team_posten_ohne_loesung;
    expect(e.an).toEqual([...ref.an]);
    expect(e.kanal).toBe(ref.kanal);
    expect(e.moment).toEqual(ref.moment);
    expect(e.frist).toEqual(ref.frist);
    expect(paliersVon(e)).toEqual(paliersVon(ref));
    expect(v2SignalEintrag("team_posten_ohne_loesung", AN).gf).toEqual({ nach: 8, an: "chefin" });
  });
  it("la GF (chefin) et l'Admin (master) ne sont jamais au 1er palier", () => {
    for (const e of V2_SIGNAL_EINTRAEGE) { expect(e.an).not.toContain("chefin"); expect(e.an).not.toContain("master"); }
  });
  it("les paliers recopiés sont ceux de signalPlan.paliersVon, pour chaque entrée ; aucun import en retour (pas de cycle)", () => {
    for (const e of V2_SIGNAL_EINTRAEGE) expect(v2SignalEintrag(e.typ, AN).paliers).toEqual(paliersVon(e));
    expect(readFileSync(join(HIER, "../signalEintraege.js"), "utf8")).not.toMatch(/from\s+["'][^"']*signale1216/);
  });
  it("type inconnu → null, clé AN", () => {
    expect(v2SignalEintrag("gibt_es_nicht", AN)).toBeNull();
    expect(v2SignalEintraege(AN)).toBe(V2_SIGNAL_EINTRAEGE);
  });
});

describe("concept 12.3 — prêt à brancher : les lectures de signalPlan.js marchent sur la liste complétée", () => {
  // Ce que fera le compte 1 (un import + `...V2_SIGNAL_EINTRAEGE` dans SIGNALE), rejoué ici sur une copie.
  const MIT = [...SIGNALE, ...V2_SIGNAL_EINTRAEGE];
  it("les profils reçoivent leurs nouveaux types (1er palier), Lohn n'en reçoit aucun", () => {
    const fuer = (p) => MIT.filter((s) => s.an.includes(p)).map((s) => s.typ);
    expect(fuer("einsatzleiter")).toEqual(expect.arrayContaining(TYPEN));
    expect(fuer("teamleiter")).toEqual(expect.arrayContaining(["v2_falsch_bereit", "v2_nachweis_neu_pruefen"]));
    expect(fuer("statistiker")).toContain("lektion_revision");
    expect(fuer("lohn").filter((t) => TYPEN.includes(t))).toEqual([]);
  });
  it("le plan d'aujourd'hui (clé SIGNALE AN) est inchangé tant que l'import n'est pas posé", () => {
    const karte = { "concept:signale_v2_1216": "an" };
    expect(signaleFuerProfil("einsatzleiter", karte).map((s) => s.typ).filter((t) => TYPEN.includes(t))).toEqual([]);
    expect(planspielPlan(karte).map((s) => s.typ).filter((t) => TYPEN.includes(t))).toEqual([]);
  });
});
