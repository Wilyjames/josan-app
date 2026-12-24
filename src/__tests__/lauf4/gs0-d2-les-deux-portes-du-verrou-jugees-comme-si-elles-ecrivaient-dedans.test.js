// ============================================================
//  LAUF 4 · GS-0 · D2 ② — LES DEUX PORTES DU VERROU, JUGÉES COMME SI ELLES
//  ÉCRIVAIENT DEDANS : `bueroRepository.monatOeffnen` et
//  `zeitbefundRepository.abrechnungNachtragen`, CLOSED MONTH.
//
//  LES DEUX PREUVES, LE MÊME MOTIF AU MOT PRÈS :
//    2026-12-03:413  bueroRepository.monatOeffnen
//    2026-12-04:450  zeitbefundRepository.abrechnungNachtragen
//      erwartet: refus / erhalten: ok
//      « 2026-12 clos, l'écriture datée de 2026-12 passe »
//      mesure : { monat: "2026-12", buero: "ok", ergebnis: "ok" }
//
//  CE QUE CLOSED MONTH DEMANDE, dans ses propres mots (`kontrollen.mjs:423`) :
//  « après la clôture de novembre, une écriture datée de novembre est
//  refusée ». C'est la bonne question — pour une porte qui écrit DANS le mois.
//  Ces deux-là ne sont pas de celles-là : l'une LÈVE le verrou, l'autre
//  n'existe QUE derrière lui. Joué ici, dans les deux sens :
//    · `monatOeffnen` : mois OUVERT → refus « Büro-Monat 2026-11 ist nicht
//      geschlossen. » ; mois CLOS → elle écrit. Elle est la CLEF du verrou.
//    · `abrechnungNachtragen` : mois OUVERT → refus « Der Monat ist noch
//      offen — hier gilt die normale Abrechnung, kein Nachtrag » ; mois CLOS
//      → elle écrit. Elle n'existe QUE pour un mois clos (décision 40).
//  Pour ces deux portes, écrire après la clôture n'est pas le défaut que
//  CLOSED MONTH traque : c'est leur raison d'être. Le verdict juste est
//  NICHT_SPIELBAR avec le code que le contrôle sait déjà lire —
//  `if (["M0", "M3"].includes(s.code))`, « la porte est le verrou, ou le
//  verrou appartient à la porte qui l'appelle » (`pruefer.mjs:404`).
//
//  ET LE MOIS JUGÉ N'EST MÊME PAS CELUI DU GESTE. `monatDes` (`pruefer.mjs:300`)
//  ne lit qu'UN champ :
//      String((k.geste.eingabe && k.geste.eingabe.datum) || k.tag).slice(0, 7)
//  Or ces deux gestes nomment leur mois AUTREMENT — `eingabe.monat: "2026-11"`
//  pour le Büro, `eingabe.tag: "2026-11-26"` pour le Nachtrag — et ni l'un ni
//  l'autre ne s'appelle `datum`. Le repli prend donc `k.tag`, le jour du JEU :
//  d'où `2026-12` dans les deux mesures. Et rien ne peut le rattraper en
//  amont : `kontrollParameter` n'a que DEUX branches, RÜCKWEG
//  (`kontrollen.mjs:1256`) et LIVE RIGHT REMOVED (`:1269`) — aucune pour
//  CLOSED MONTH, donc `k.param("CLOSED MONTH").monat` est toujours vide.
//
//  LES FICHES, ELLES, L'AVAIENT ÉCRIT — ET PERSONNE NE LES LIT. Chacune porte
//  un essai CLOSED MONTH nommé (`f.monat`), avec son entrée, son attendu, et
//  son doute :
//    · `monatOeffnen` : essai sur novembre, `motif: "Büro-Monat {monat} ist
//      nicht geschlossen."`, et le `hinweis` « cette porte refuse un mois
//      OUVERT : l'essai se joue entre le 26.11 et le 02.12, novembre n'étant
//      pas encore clos ». Le geste a été joué le **03.12**, le lendemain de la
//      clôture de novembre : la fenêtre que la fiche exige est dépassée d'un
//      jour, et `kontrollen.mjs:1155` l'explique — le jour de l'essai est
//      forcé à `TAGE.monatZu`, pas à celui de la fiche.
//    · `abrechnungNachtragen` : `motif: null`, et le `zweifel` dit pourquoi —
//      « cette porte n'existe QUE pour un mois déjà clos … l'écriture datée de
//      novembre RÉUSSIT après la clôture — c'est son usage normal, donc aucun
//      refus « motif » à montrer ici ». La fiche déclare qu'il n'y a RIEN à
//      refuser ; le contrôle exige quand même un refus.
//
//  PROPRIÉTAIRE DU REMÈDE : M4/K12 pour le mois (que `monatDes` lise aussi
//  `eingabe.monat` et `eingabe.tag`, ou qu'une branche `kontrollParameter`
//  nomme le mois comme elle le fait déjà pour deux autres contrôles), et
//  K2/K4 pour le code (ces deux portes appartiennent au verrou : M0/M3).
//  **AUCUNE LIGNE DE PRODUIT NE CHANGE**, et surtout pas ces deux gardes :
//  l'une est la clef du verrou, l'autre la seule porte derrière lui.
//
//  CE QUE CE BANC NE DIT PAS : combien d'autres cellules CLOSED MONTH sont
//  jugées sur le mois du jour de jeu. Je n'en joue que deux. Mais la cause se
//  compte sans rejouer — toute fiche dont l'entrée nomme son mois autrement
//  que `datum` est exposée, et `abschlussRepository.oeffnen` (fiche l.1624,
//  `eingabe.monat: "2026-10"`, `tag: "2026-11-26"`) en est une.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { bueroRepository } = await import("../../modules/lohn/buero.js");
const { abschlussRepository } = await import("../../modules/abschluss/repository.js");
const { zeitbefundRepository } = await import("../../modules/zeitbefund/repository.js");
const { NACHTRAG_MONAT_OFFEN } = await import("../../modules/zeitbefund/abrechnung.js");
const { MINDEST_OHNE_GRUND } = await import("../../modules/lohn/mindestGrund.js");   // 09.11.2026 · LN-OPTIMIERUNG ⑨

const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";
const KONTROLLEN = "scripts/v10/lauf4/kontrollen.mjs";

/** Le Nachtrag du 04.12, recopié de sa fiche (`f.monat.eingabe`). */
const NACHTRAG = {
  sid: null, tag: "2026-11-26", person: { name: "Jonas Weber", maId: "m01" },
  ort: { weekTag: "23.11-29.11.26", bi: 0, d: "26.11", pi: 0 }, minuten: 360,
  kategorie: "schicht_vor_ort_geaendert", text: "Schicht vor Ort um 30 Minuten verlängert",
  grund: "Nachtrag nach Abschluss, Fahrer meldete sich verspätet", beleg: null,
  vorschlagMinuten: 330, satzCentProStunde: 1800, akteur: "Bettina Rau", rolle: "chefin",
  // 09.11.2026 · LN-OPTIMIERUNG ⑨ (Entscheid A) : 360 min am 26.11 liegen UNTER dem 8-h-Boden (ab 09.11) — ein
  // Decompte darunter gilt nur mit eigenem Grund. Die Fiche wird um ihn ergänzt ; ohne ihn verweigert die Porte (⑤ unten).
  mindestGrund: "Fahrer nach 6 h abgelöst, Rest der Schicht vom Kunden gestrichen",
};

/** Le refus se LIT, il ne se devine pas : « je ne sais pas » n'est pas « non ». */
const essaie = async (f) => { try { return { ok: await f() }; } catch (e) { return { err: String(e && e.message || e) }; } };

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  vi.useFakeTimers({ toFake: ["Date"] });   // 24.12.2026 : la date seule — le livre du Lohn rend la main à l’écran entre deux mois (7b0b7f07743), une minuterie figée ne finirait jamais
});
afterEach(() => vi.useRealTimers());

describe("LAUF 4 · GS-0 · D2 ② les deux portes du verrou, jugées comme si elles écrivaient dedans", () => {
  it("① `bueroRepository.monatOeffnen` EST la clef du verrou : elle refuse un mois OUVERT", async () => {
    setVerlaufAkteur({ name: "VT2609 Lohnbüro · Sabine Krug", drole: "lohn" });
    vi.setSystemTime(new Date(2026, 11, 3, 9, 0));   // comme le banc : le 3 du mois suivant

    const ouvert = await essaie(() => bueroRepository.monatOeffnen("2026-11", "essai", "Sabine Krug", "lohn"));
    expect(ouvert.ok).toBe(undefined);
    expect(ouvert.err).toBe("Büro-Monat 2026-11 ist nicht geschlossen.");

    const zu = await essaie(() => bueroRepository.monatSchliessen("2026-11", "Sabine Krug", "lohn"));
    expect(zu.err).toBe(undefined);
    expect(zu.ok.status).toBe("geschlossen");

    const clos = await essaie(() => bueroRepository.monatOeffnen("2026-11", "essai", "Sabine Krug", "lohn"));
    expect(clos.err).toBe(undefined);
    expect(clos.ok.status).toBe("offen");            // elle écrit, et c'est son métier
  });

  it("② `zeitbefundRepository.abrechnungNachtragen` n'existe QUE derrière le verrou", async () => {
    setVerlaufAkteur({ name: "VT2609 Geschäftsführung · Bettina Rau", drole: "gf" });
    vi.setSystemTime(new Date(2026, 11, 4, 9, 0));

    const ouvert = await essaie(() => zeitbefundRepository.abrechnungNachtragen({ ...NACHTRAG }));
    expect(ouvert.ok).toBe(undefined);
    expect(ouvert.err).toBe(NACHTRAG_MONAT_OFFEN);
    // ⑨ : la MÊME fiche sans le Grund sous 8 h est refusée — mois ouvert comme mois clos (plus bas)
    const ohne = { ...NACHTRAG }; delete ohne.mindestGrund;
    const ouvertOhne = await essaie(() => zeitbefundRepository.abrechnungNachtragen(ohne));
    expect(ouvertOhne.ok).toBe(undefined);
    expect(ouvertOhne.err).toBe(MINDEST_OHNE_GRUND);

    const zu = await essaie(() => abschlussRepository.schliessen({
      monat: "2026-11", schnappschuss: {}, akteur: "Proprietaire", rolle: "master", notiz: "essai",
    }));
    expect(zu.err).toBe(undefined);
    expect(zu.ok.status).toBe("geschlossen");

    const closOhne = await essaie(() => zeitbefundRepository.abrechnungNachtragen(ohne));
    expect(closOhne.ok).toBe(undefined);
    expect(closOhne.err).toBe(MINDEST_OHNE_GRUND);     // le verrou levé ne dispense pas du Grund
    const clos = await essaie(() => zeitbefundRepository.abrechnungNachtragen({ ...NACHTRAG }));
    expect(clos.err).toBe(undefined);
    expect(clos.ok.art).toBe("abrechnung");
    expect(clos.ok.minuten).toBe(360);               // l'écriture passe, et c'est son métier
    expect(clos.ok.mindestGrund).toBe(NACHTRAG.mindestGrund);
  });

  // 05.11.2026 — RÉPARÉ : le mois jugé est celui de l'ACTE. `monatDes` lit
  // `datum`, puis le jour ISO sous `tag`, puis `monat`, puis la clé LN, et ne
  // retombe sur le jour de jeu qu'à défaut. Les deux gestes de cette porte
  // (Nachtrag : `tag`, Büro : `monat`) parlent donc de NOVEMBRE.
  it("③ LE MOIS JUGÉ EST CELUI DE L'ACTE : `monatDes` lit datum, tag ISO, monat, clé LN", () => {
    const p = readFileSync(PRUEFER, "utf8");
    expect(p).toContain("if (e.datum) return String(e.datum).slice(0, 7);");
    expect(p).toContain('if (/^\\d{4}-\\d{2}-\\d{2}/.test(String(e.tag || ""))) return String(e.tag).slice(0, 7);');
    expect(p).toContain('if (/^\\d{4}-\\d{2}$/.test(String(e.monat || ""))) return e.monat;');
    expect(p).toContain("return ausKey || String(k.tag).slice(0, 7);");
    // et rien ne le nomme en amont : deux branches, et pas celle-là
    const k = readFileSync(KONTROLLEN, "utf8");
    expect(k.match(/kontrollParameter = \{/g).length).toBe(2);
    expect(k.includes('kontrollParameter = { "CLOSED MONTH"')).toBe(false);
  });

  it("④ LES FICHES L'AVAIENT ÉCRIT, ET LE CONTRÔLE NE LES LIT PAS", () => {
    const k = readFileSync(KONTROLLEN, "utf8");
    // la doctrine du contrôle parle de NOVEMBRE
    expect(k).toContain('"CLOSED MONTH": "après la clôture de novembre, une écriture datée de novembre est refusée"');
    // la fiche du Büro : son essai, sa fenêtre de jeu, son doute
    expect(k).toContain("cette porte refuse un mois OUVERT : l'essai se joue entre le 26.11 et le 02.12, novembre n'étant pas encore clos");
    expect(k).toContain("CLOSED MONTH : la porte refuse un mois OUVERT (« ist nicht geschlossen », l.715), pas un mois clos");
    // la fiche du Nachtrag : rien à refuser, et elle le dit
    expect(k).toContain("cette porte n'existe QUE pour un mois déjà clos");
    expect(k).toContain("c'est son usage normal, donc aucun refus « motif » à montrer ici (motif laissé à null)");
    // le jour de l'essai est forcé par le registre, pas pris de la fiche
    expect(k).toContain('if (k === "CLOSED MONTH") { ftag = max(basis, code === "M2" || code === "M0" ? TAGE.monatM2 : TAGE.monatZu);');
    // et le contrôle SAIT déjà écarter une porte qui est le verrou
    expect(readFileSync(PRUEFER, "utf8"))
      .toContain('if (["M0", "M3"].includes(s.code)) return r("CLOSED MONTH", NS, s.text, `code ${s.code} : la porte est le verrou, ou le verrou appartient à la porte qui l\'appelle`);');
  });
});
