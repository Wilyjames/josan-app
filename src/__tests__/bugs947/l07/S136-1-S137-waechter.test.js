// ============================================================
//  BUGS-947 · L07 — LA SENTINELLE TÜV ET LE FORMULAIRE ABANDONNE.
//
//  S136-1  Passe la Frist de 6 s, « Abbrechen » revit (S46/KONF2) mais
//          `tuSpeichern` continue : en revenant, l ecriture appelait encore
//          `schliessen()` — `setForm(null)` chez le parent — et fermait le
//          formulaire ALORS ouvert, dont la saisie etait perdue.
//  S137-2  Une TÜV PERIMEE rend `stufe` 7 : la MEME cle que l etage « moins
//          d une semaine ». La cloche « TÜV ist ABGELAUFEN » ne partait donc
//          jamais dans une session qui avait deja vu l etage 7.
//  S137-1  Et la cle ne portait pas la DATE : une TÜV repoussee puis echue a
//          nouveau ne donnait aucune cloche neuve.
//  S137-3  Les cles entraient dans le cache AVANT l envoi, et le `catch` ne
//          faisait qu avertir la console : un envoi echoue n etait plus jamais
//          retente de la session.
//  S136-8  Le garde d entree sortait aussi sur une liste VIDE, donc
//          `raeumeAuf` ne tournait plus : les relances du dernier vehicule
//          supprime restaient dans les cloches.
//  S137-7  `new Date("YYYY-MM-DD")` est minuit UTC, `setHours` travaille en
//          heure LOCALE : a l ouest d UTC le jour reculait d un cran.
//
//  Les trois premiers vivent dans des composants React, et la maison tourne
//  ses bancs en node sans DOM : on les lit dans la SOURCE, comme le fait deja
//  le banc du champ de date. `tuevMeldungStufen` et `tuevInfo`, eux, sont
//  purs : ils se jouent pour de vrai.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisNaechsteFunktion } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { tuevMeldungStufen, tuevInfo, tuevWartungInfo, ereignisZeitlage,
  fuehrerscheinStatus } from "../../../modules/fuhrpark/logic.js";
import { berlinTag } from "../../../lib/dates.js";

const lies = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
const WAECHTER = lies("src/modules/fuhrpark/components/FuhrparkWaechter.jsx");
const BEREICH = lies("src/modules/fuhrpark/components/FuhrparkBereich.jsx");
const LOGIC = lies("src/modules/fuhrpark/logic.js");

/** Le corps de `FahrzeugFormular`, jusqu'au composant suivant. */
const BLOC_FORM = (() => {
  const i = BEREICH.indexOf("function FahrzeugFormular(");
  const j = BEREICH.indexOf("\nfunction ", i + 10);
  return BEREICH.slice(i, j < 0 ? undefined : j);
})();

describe("S136-1 — un formulaire abandonne ne ferme plus celui du voisin", () => {
  it("« Abbrechen » leve un drapeau d abandon avant de fermer", () => {
    expect(BLOC_FORM, "un ref d abandon").toMatch(/verlassen\s*=\s*useRef\(false\)/);
    expect(BLOC_FORM).toMatch(/verlassenUndSchliessen\s*=\s*\(\)\s*=>\s*\{\s*verlassen\.current\s*=\s*true;\s*schliessen\(\);/);
    expect(BLOC_FORM, "et c est lui que le bouton appelle")
      .toMatch(/onClick=\{verlassenUndSchliessen\}/);
  });

  it("l ecriture qui revient apres l abandon ne ferme rien et ne dit rien", () => {
    const i = BLOC_FORM.indexOf("await speichern({");
    expect(i).toBeGreaterThan(0);
    const apres = BLOC_FORM.slice(i);
    const garde = apres.indexOf("if (verlassen.current) return;");
    const fermeture = apres.indexOf("schliessen();");
    expect(garde, "la garde existe").toBeGreaterThan(0);
    expect(garde, "et elle passe DEVANT la fermeture").toBeLessThan(fermeture);
    const toast = apres.indexOf('toast(...fzStand(fz4Toast("✓", tt("Fahrzeug gespeichert")))');   // M12 lot 4 (05.12, GO M3) : le texte vit sous fuhrpark:emoji_lot4_1205 (AUS = hier au caractère près)
    expect(garde, "et devant le toast de succes").toBeLessThan(toast);
  });

  it("la remise a zero de l attente survit aux deux sorties (finally)", () => {
    expect(BLOC_FORM).toMatch(/\}\s*finally\s*\{[\s\S]*setWartet\(false\);[\s\S]*setBusy\(false\);/);
  });
});

describe("S137-2 / S137-1 — la cle dit ce que la cloche dit", () => {
  it("la cle porte la DATE et l ETAT, plus le seul etage", () => {
    expect(WAECHTER).toContain('`fz-tuev:${f.id}:${f.tuevBis || "-"}:${abgelaufen ? "abgelaufen" : stufe}`');
  });

  it("et c est bien le MEME etage que rend une TÜV perimee (la cause)", () => {
    const perime = tuevMeldungStufen({ id: "f1", tuevBis: "2026-01-01" }, new Date("2026-06-01T12:00:00"));
    const woche = tuevMeldungStufen({ id: "f1", tuevBis: "2026-06-05" }, new Date("2026-06-01T12:00:00"));
    expect(perime).toHaveLength(1);
    expect(perime[0].abgelaufen, "perimee").toBe(true);
    expect(woche.some((x) => x.stufe === perime[0].stufe),
      "le MEME etage 7 : sans `abgelaufen` dans la cle, les deux cloches se confondent").toBe(true);
    expect(woche.every((x) => x.abgelaufen === false)).toBe(true);
  });

  it("deux dates de TÜV donnent deux cles, meme a etage egal", () => {
    // La cle est une chaine de la source ; on la rejoue a la lettre.
    const cle = (f, { stufe, abgelaufen }) => `fz-tuev:${f.id}:${f.tuevBis || "-"}:${abgelaufen ? "abgelaufen" : stufe}`;
    const a = { id: "f1", tuevBis: "2026-06-05" };
    const b = { id: "f1", tuevBis: "2026-06-06" };
    const now = new Date("2026-06-01T12:00:00");
    expect(cle(a, tuevMeldungStufen(a, now)[0])).not.toBe(cle(b, tuevMeldungStufen(b, now)[0]));
  });
});

describe("S137-3 — le cache ne retient que ce qui est parti", () => {
  it("les cles neuves sont posees APRES `sendeAlle`", () => {
    const iEnvoi = WAECHTER.indexOf("await notificationsRepository.sendeAlle(lot)");
    const iCache = WAECHTER.indexOf("gesendet.current.add(k)");
    expect(iEnvoi).toBeGreaterThan(0);
    expect(iCache, "l ajout au cache suit l envoi").toBeGreaterThan(iEnvoi);
    expect(WAECHTER, "et plus aucun ajout dans la boucle de collecte")
      .not.toMatch(/gesendet\.current\.add\(key\)/);
  });
});

describe("S136-8 — une flotte vide reste une flotte a ranger", () => {
  it("le garde d entree ne sort que sur une liste NON LUE", () => {
    expect(WAECHTER).toMatch(/if \(!fp\.fahrzeuge\) return;/);
    expect(WAECHTER, "l ancien `!length` fermait aussi le rangement")
      .not.toMatch(/if \(!fp\.fahrzeuge \|\| !fp\.fahrzeuge\.length\) return;/);
  });
});

describe("S137-7 — une date nue est un JOUR, et ce jour est celui de Berlin", () => {
  // 16.10.2026, SECOND TOUR. Le premier correctif lisait le jour « en heure
  // locale » : c etait la moitie du chemin. Mesure sous
  // TZ=America/Los_Angeles : un TUV echu de la veille se lisait « dringend »
  // au lieu de « abgelaufen », et six clauses de la maison tombaient — dont
  // celle qui exige que `tuevInfo` et l echelier des relances ne disent pas
  // deux verites. Un correctif qui n est juste QUE parce que la machine est a
  // Berlin n est pas un correctif : le fuseau est NOMME (etalon n°252).
  it("les cinq lecteurs passent par le MEME jour de Berlin", () => {
    expect(LOGIC, "le lecteur unique").toMatch(/function tageBisBerlin\(wert, now\) \{/);
    expect(LOGIC, "et il nomme son fuseau par `berlinTag`")
      .toMatch(/const a = berlinTag\(now\);\s*\n\s*const b = berlinTag\(wert\);/);
    expect(LOGIC, "l ecart se compte entre deux JOURS de Berlin")
      .toMatch(/return berlinTageDiff\(a, b\);/);
    expect(LOGIC, "importe de la seule autorite de la maison")
      .toMatch(/import \{ berlinTag, berlinTageDiff \} from "\.\.\/\.\.\/lib\/dates\.js";/);
    // Les trois lecteurs de date, et les deux echeliers : un seul jour.
    for (const fn of ["tuevInfo", "tuevWartungInfo", "ereignisZeitlage", "tuevMeldungStufen", "fuehrerscheinStatus"]) {
      const i = LOGIC.indexOf(`export function ${fn}(`);
      expect(i, fn).toBeGreaterThan(0);
      const corps = bisNaechsteFunktion(LOGIC, i);
      expect(corps, `${fn} lit le jour par tageBisBerlin`).toMatch(/tageBisBerlin\(/);
      expect(corps, `${fn} ne refait plus un Date brut + setHours`).not.toMatch(/setHours\(0, 0, 0, 0\)/);
      // (le NOM de l ancienne forme subsiste dans le motif ecrit sur place ;
      //  ce qui ne doit plus subsister, c est la LECTURE.)
      expect(corps, `${fn} ne coupe plus la fin du jour SUR LE POSTE`)
        .not.toMatch(/new Date\([^)]*\+ "T23:59:59"\)/);
    }
    // Et l ancienne forme, locale, a disparu.
    expect(LOGIC, "`tagAnfang` lisait l horloge de la machine").not.toMatch(/function tagAnfang\(/);
  });

  it("le jour d aujourd hui vaut bien zero jour, et une date illisible rend null", () => {
    // « aujourd hui » est celui de BERLIN — c est tout le propos.
    const heute = new Date();
    const iso = berlinTag(heute);
    expect(tuevInfo(iso, heute).tage).toBe(0);
    expect(tuevWartungInfo(iso, heute).tage).toBe(0);
    expect(ereignisZeitlage(iso, heute)).toEqual({ kuenftig: false, tage: 0 });
    expect(tuevInfo("kein Datum")).toBe(null);
    expect(tuevWartungInfo("kein Datum")).toBe(null);
    expect(ereignisZeitlage("kein Datum")).toBe(null);
  });

  // ---- LA PREUVE, EN VALEURS ABSOLUES ----
  // Ces instants portent leur decalage : ils designent le MEME moment partout.
  // Les reponses sont donc les memes a Berlin, a Londres et a Los Angeles —
  // c est exactement ce qu un fuseau NOMME garantit, et ce que la version
  // « en heure locale » ne garantissait pas.
  it("une echeance se juge au jour de Berlin, sous n importe quel fuseau", () => {
    const soirDu10 = new Date("2026-09-10T23:30:00+02:00");   // encore le 10 a Berlin
    expect(tuevInfo("2026-09-10", soirDu10).tage, "le 10 est aujourd hui").toBe(0);
    expect(tuevInfo("2026-09-10", soirDu10).stufe).toBe("dringend");
    expect(tuevInfo("2026-09-11", soirDu10).tage).toBe(1);
    expect(tuevInfo("2026-09-09", soirDu10).stufe, "la veille est dehors").toBe("abgelaufen");
    expect(ereignisZeitlage("2026-09-10", soirDu10)).toEqual({ kuenftig: false, tage: 0 });

    const apresMinuit = new Date("2026-09-11T00:30:00+02:00"); // le 11 a Berlin
    expect(tuevInfo("2026-09-10", apresMinuit).stufe,
      "passe minuit a Berlin, le 10 est expire — ou que soit le lecteur").toBe("abgelaufen");
    expect(tuevInfo("2026-09-11", apresMinuit).tage).toBe(0);
  });

  it("l echelier des relances et la TUV-Ampel ne disent pas deux verites", () => {
    const now = new Date("2026-09-10T12:00:00+02:00");
    // Expire : UNE seule relance, la plus urgente, et l expiration se nomme.
    const s = tuevMeldungStufen({ tuevBis: "2026-09-09" }, now);
    expect(s).toHaveLength(1);
    expect(s[0]).toMatchObject({ stufe: 7, abgelaufen: true });
    expect(tuevInfo("2026-09-09", now).stufe).toBe("abgelaufen");
    // Le jour meme : on roule encore, et les trois echelons sont ouverts.
    expect(tuevMeldungStufen({ tuevBis: "2026-09-10" }, now).map((x) => x.stufe)).toEqual([60, 30, 7]);
    expect(tuevMeldungStufen({ tuevBis: "2026-09-10" }, now)[0].abgelaufen).toBe(false);
    expect(tuevInfo("2026-09-10", now).stufe).toBe("dringend");
    // Loin : rien.
    expect(tuevMeldungStufen({ tuevBis: "2027-09-10" }, now)).toEqual([]);
    expect(tuevInfo("2027-09-10", now).stufe).toBe("ok");
  });

  it("et le permis suit la meme regle — le dernier jour est inclus", () => {
    const now = new Date("2026-09-10T12:00:00+02:00");
    expect(fuehrerscheinStatus({ nummer: "FS", gueltigBis: "2026-09-10" }, now))
      .toMatchObject({ status: "laeuft_ab", fahrbereit: true, tage: 0 });
    expect(fuehrerscheinStatus({ nummer: "FS", gueltigBis: "2026-09-09" }, now))
      .toMatchObject({ status: "abgelaufen", fahrbereit: false, tage: -1 });
    expect(fuehrerscheinStatus({ nummer: "FS", gueltigBis: "2030-01-01" }, now))
      .toMatchObject({ status: "gueltig", fahrbereit: true });
  });
});
