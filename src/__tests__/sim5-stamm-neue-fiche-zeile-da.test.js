// ============================================================
//  STAMM-NEUE-FICHE-ZEILE-DA — 25.10.2026, hotfix de production (le propriétaire) :
//  « le Stammdaten ne fonctionne pas … on ne peut pas ajouter de nouveaux
//  Mitarbeiter, et quand on ajoute et on recharge ça donne le mauvais ».
//
//  LE FAIT MESURE ICI, et il est la moitié qui tue : le refus était
//  DEFINITIF. Une fiche NEUVE pour la page dont la LIGNE existe déjà (l'état
//  que laisse un geste à moitié posé — la ligne part avant le bloc,
//  garde-fou ⑧) faisait lever `kollisionWegen` à chaque passage ; la file
//  rejoue dix fois sur une relecture qui ne change RIEN, donc les dix essais
//  retombent à l'identique et le geste ENTIER meurt — la fiche neuve et tout
//  ce que la Disposition saisissait avec elle.
//
//  La règle posée est celle que ce fichier tient déjà au chemin de LECTURE
//  (`fichenAbgleichen` : « le bloc gagne et retourne aux lignes », écriture
//  sur la version relue). ③ et ④ montrent que la vraie collision — un « avant »
//  qui ne correspond plus à la ligne — refuse exactement comme avant.
//
//  DONNEES INVENTEES : « Anna Muster », « Neuer Mitarbeiter », « Abdel K. ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../lib/storage.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen, fichenRechtVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lib/lohnsaetze.js";

const faux = vi.hoisted(() => ({ zeilen: [], aufrufe: [], antwort: null, fehler: null }));

vi.mock("../data/backendFlag.js", async (echt) => {
  const m = await echt();
  return { ...m, backendFuer: (d) => (d === "verwaltung" ? "tables" : "kv") };
});
const leereAnfrage = () => {
  const b = { select() { return b; }, in() { return b; },
    then(ok, nein) { return Promise.resolve({ data: [], error: null }).then(ok, nein); } };
  return b;
};
vi.mock("../supabase.js", () => ({
  supabase: {
    from: () => leereAnfrage(),
    rpc: async (nom, args) => {
      if (nom === "stammdaten_fichen_lesen") {
        faux.aufrufe.push({ art: "lesen", refs: args.p_refs });
        return { data: faux.zeilen.filter((r) => !args.p_refs || args.p_refs.includes(r.source_key)), error: null };
      }
      faux.aufrufe.push({ art: "rpc", nom, args });
      if (faux.fehler) return { data: null, error: faux.fehler };
      return { data: faux.antwort || { ok: true, fichen: [] }, error: null };
    },
  },
}));

/** La ligne telle que `sd_fiche_ablegen` la pose pour une fiche du bloc. */
const zeileVon = (f, version = 3) => ({
  id: "uuid-" + f.id, source_key: f.id, fiche_version: version,
  name: f.name, tel: f.tel ?? null, email: f.email ?? null, start_adresse: f.start ?? null,
  funktionen: [], aktiv: true, gesperrte_funktionen: [], weitere: null,
  getragene_felder: ["name", "tel", "email", "start"].filter((k) => f[k] !== undefined),
});
const ANNA = { id: "a1", name: "Anna Muster", tel: "0170 1" };
/** Ce que « + Mitarbeiter » pose, mot pour mot (`neuerMitarbeiterMitSpur`). */
const NEU = { id: "x9", name: "Neuer Mitarbeiter", start: "", tel: "", email: "" };
const BLOB = () => ({ mitarbeiter: [{ ...ANNA }] });
const schreiber = async (k, v) => { MEM[k] = JSON.parse(JSON.stringify(v)); return true; };
const rpcs = () => faux.aufrufe.filter((x) => x.art === "rpc");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); fichenRechtVergessen();
  faux.zeilen = [zeileVon(ANNA)]; faux.aufrufe = []; faux.antwort = null; faux.fehler = null;
  MEM[STAMMDATEN_KEY] = BLOB(); MEM[LOHNSAETZE_KEY] = { loehne: {}, funktionsZusaetze: {} };
});
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; lohnsaetzeVergessen(); });

describe("① la fiche neuve dont la ligne existe déjà s'écrit, elle ne refuse plus", () => {
  it("le nom donné à la fiche neuve part à la fonction serveur sur la version relue, et le bloc suit", async () => {
    await stammdatenLesen();                       // la page lit un bloc SANS x9
    faux.zeilen = [zeileVon(ANNA), zeileVon(NEU, 7)];   // la ligne de x9 est là (geste à moitié posé)
    faux.aufrufe = [];
    const genannt = { ...NEU, name: "Abdel K." };
    const neu = { ...BLOB(), mitarbeiter: [{ ...ANNA }, genannt] };
    await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" });
    const r = rpcs();
    expect(r, "un seul envoi : la fiche neuve").toHaveLength(1);
    expect(r[0].nom).toBe("stammdaten_fiche_schreiben");
    expect(r[0].args.p_liste, "sur la version RELUE, jamais à l'aveugle")
      .toEqual([{ fiche: genannt, version: 7 }]);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter.map((m) => m.name), "le bloc porte enfin la personne")
      .toEqual(["Anna Muster", "Abdel K."]);
  });

  it("② le rejeu de la file n'est plus un cul-de-sac : le même geste, deux fois, passe deux fois", async () => {
    await stammdatenLesen();
    faux.zeilen = [zeileVon(ANNA), zeileVon(NEU, 7)];
    const neu = { ...BLOB(), mitarbeiter: [{ ...ANNA }, { ...NEU, name: "Abdel K." }] };
    for (const essai of [1, 2]) {
      const e = await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" }).catch((x) => x);
      expect(e instanceof Error, "essai " + essai).toBe(false);
    }
  });
});

describe("③④ la vraie collision refuse exactement comme avant", () => {
  it("③ un « avant » lu par la page, une ligne qui ne dit plus la même chose : collision, rien n'est envoyé", async () => {
    MEM[STAMMDATEN_KEY] = { mitarbeiter: [{ ...ANNA }] };
    await stammdatenLesen();
    faux.zeilen = [zeileVon({ ...ANNA, tel: "von jemand anderem" }, 4)];
    faux.aufrufe = [];
    const neu = { mitarbeiter: [{ ...ANNA, tel: "0170 2" }] };
    const e = await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" }).catch((x) => x);
    expect(e && e.kollision).toBe(true);
    expect(e.fiche).toEqual({ id: "a1", name: "Anna Muster" });
    expect(rpcs(), "rien n'est écrit").toHaveLength(0);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[0].tel, "le bloc reste tel quel").toBe("0170 1");
  });

  it("④ UN SEUL garde, sur la boucle des fiches changées — et la version part toujours", () => {
    // 25.10 (STAMM-AUSTRITT-ZEILE-ANDERS) : cette clause disait « les DEUX
    // boucles, la même forme ». Elle n'est plus vraie, et c'est VOULU. Sur la
    // boucle des DEPARTS le garde a été retiré : un départ n'écrit aucune
    // valeur de fiche, il ETEINT la ligne — le fait comparé n'était pas le
    // fait écrit, et son refus était définitif comme celui d'ici. Sur la
    // boucle des fiches CHANGEES il reste entier : là, le fait comparé EST le
    // fait écrit, et écraser l'édition d'un autre serait une perte.
    const SRC = readFileSync(new URL("../lib/lohnsaetze.js", import.meta.url), "utf8");
    const corps = SRC.slice(SRC.indexOf("async function fichenZuerst"), SRC.indexOf("/** L'ÉCRITURE des Stammdaten"));
    expect(corps, "le garde-fou du banc : on lit bien le corps de `fichenZuerst`").toContain("kollisionWegen");
    // Deux `kollisionWegen` subsistent et ce sont deux choses differentes :
    // le garde AVANT l'envoi (celui des fiches changees) et la traduction du
    // refus que le SERVEUR renvoie (`fiche_geaendert`), qui ne bouge pas.
    expect(corps.match(/!ficheGleich\(z\.fiche, alt\)\) throw kollisionWegen\(/g) || [],
      "un seul garde avant l'envoi, celui des fiches changées").toHaveLength(1);
    expect(corps, "le refus rendu par le serveur reste traduit tel quel")
      .toContain('if (e && e.code === "fiche_geaendert") throw kollisionWegen(');
    expect(corps, "et c'est bien celui-là")
      .toContain("if (z && alt && !ficheGleich(z.fiche, alt)) throw kollisionWegen(neu);");
    expect(corps, "l'ancienne forme, celle du refus définitif, a disparu")
      .not.toMatch(/z && \(!alt \|\| !ficheGleich/);
    expect(corps.match(/version: z \? z\.version : null/g) || [],
      "les DEUX boucles envoient la version relue : le serveur garde sa clause ④").toHaveLength(2);
  });
});
