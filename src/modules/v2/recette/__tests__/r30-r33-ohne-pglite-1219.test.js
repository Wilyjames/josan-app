// ============================================================
//  K-R30-R33 (compte 3, P2, 19.12.2026) — PARTIE SANS PGLITE, décision COORD3 12:13Z « (c) ».
//  R30 (Vertretung expirée, droits serveur) et R33 (clés de domaine coupées) restent NON PROUVÉS EN PGLITE : un monde PGlite
//  sans les migrations dont le NOM contient « lohn » ne se construit pas (sonde 12:08Z : 79 sautées, 219 tombent en cascade),
//  et la règle 12:00Z interdit de les rejouer. Ici : une preuve STATIQUE sur la DERNIÈRE définition de chaque fonction
//  serveur, lue dans l'arbre des migrations — les fichiers dont le nom contient « lohn » sont écartés PAR LE NOM, AVANT toute
//  lecture (jamais ouverts) ; ① prouve qu'aucun d'eux n'est postérieur aux définitions lues (aucun ne peut les remplacer).
//  Réserve dite : c'est le TEXTE de la base, pas son exécution.
//   ① périmètre : migrations « lohn » écartées par le nom, toutes antérieures aux définitions dont on dépend ;
//   ② R30 : un droit de Vertretung ne vaut que le jour Berlin entre von et bis, non retiré ; expiré = aucun rôle, aucun écran ;
//      jamais lohn ni master ; journal jamais effacé ; le lecteur reste fermé au client ;
//   ③ R33 : le lecteur unique d'AUTO dit NON sans carte, sans clé maîtresse, sans clé de domaine ; chaque porte (plan,
//      terrain, geld, res) se ferme AVANT sa première écriture ou lecture métier ; ln n'a aucun exécuteur serveur ;
//   ④ contre-épreuves : les détecteurs trouvent une garde manquante, une garde après l'écriture, une date non bornée.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";

const MIG = path.join(process.cwd(), "supabase/migrations");
const NAMEN = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort();
const PAIE_NAME = /lohn/i;                                    // par le NOM seulement : ces fichiers ne sont jamais ouverts
const ERLAUBT = NAMEN.filter((f) => !PAIE_NAME.test(f));
const GESPERRT = NAMEN.filter((f) => PAIE_NAME.test(f));
const cache = new Map();
const text = (f) => {
  if (PAIE_NAME.test(f)) throw new Error("migration de paie : jamais lue");
  if (!cache.has(f)) cache.set(f, fs.readFileSync(path.join(MIG, f), "utf8"));
  return cache.get(f);
};
const ohneKommentare = (s) => String(s).replace(/--[^\n]*/g, "");
const kopf = (fn) => new RegExp(`create\\s+or\\s+replace\\s+function\\s+public\\.${fn}\\s*\\(`, "i");

/** La DERNIÈRE définition (fichier, corps sans commentaires) d'une fonction publique, dans les migrations lisibles. */
function letzte(fn) {
  let datei = null;
  for (const f of ERLAUBT) if (kopf(fn).test(text(f))) datei = f;
  if (!datei) return null;
  const t = text(datei);
  const ab = t.search(new RegExp(`create\\s+or\\s+replace\\s+function\\s+public\\.${fn}\\s*\\((?![\\s\\S]*create\\s+or\\s+replace\\s+function\\s+public\\.${fn}\\s*\\()`, "i"));
  const rest = t.slice(ab);
  const tag = (rest.match(/\bas\s+(\$[a-z_]*\$)/i) || [])[1] || "$$";
  const start = rest.indexOf(tag);
  const ende = rest.indexOf(tag, start + tag.length);
  return { datei, kopf: rest.slice(0, start), koerper: ohneKommentare(rest.slice(start + tag.length, ende)), rest: rest.slice(ende) };
}

const SCHREIBEN = /\binsert\s+into\b|\bupdate\s+public\.|\bdelete\s+from\b/i;
/** La garde (regex) précède-t-elle la première écriture du corps ? false si absente ou après. */
function torVorSchreiben(koerper, tor) {
  const g = koerper.search(tor), s = koerper.search(SCHREIBEN);
  return g >= 0 && (s < 0 || g < s);
}
/** Le prédicat de validité d'un droit temporaire : jour Berlin entre von et bis, et non retiré. */
const GUELTIG = /entzogen_am\s+is\s+null[\s\S]{0,200}\(now\(\)\s+at\s+time\s+zone\s+'Europe\/Berlin'\)::date\s+between\s+g\.von\s+and\s+g\.bis/i;
const zuKlient = (fn, rest) => new RegExp(`revoke\\s+all\\s+on\\s+function\\s+public\\.${fn}\\s*\\([^)]*\\)\\s+from\\s+public,\\s*anon,\\s*authenticated`, "i").test(rest);

describe("① périmètre : les migrations « lohn » sont écartées par le nom et ne peuvent rien remplacer", () => {
  it("écartées avant lecture ; la plus récente est antérieure à toutes les définitions lues ci-dessous", () => {
    expect(GESPERRT.length).toBeGreaterThan(0);
    expect(() => text(GESPERRT[0])).toThrow(/jamais lue/);
    const genutzt = ["fix_vertretung_rollen_dazu", "rollen_von", "meine_vertretung_rechte", "zwilling_vertretung_rechte_erteilen",
      "autopilot_darf", "autopilot_planung_melden", "autopilot_terrain_1214_an", "autopilot_terrain_1214_darf", "autopilot_terrain_1214_lauf",
      "autopilot_terrain_1214_takt", "geld_autopilot_an", "geld_autopilot_darf", "geld_autopilot_vormerken", "tagesbericht_netz_ereignisse_psa"]
      .map((fn) => [fn, letzte(fn)]);
    for (const [fn, l] of genutzt) expect(l, fn).not.toBeNull();
    const aelteste = genutzt.map(([, l]) => l.datei).sort()[0];
    expect(GESPERRT[GESPERRT.length - 1] < aelteste).toBe(true);
  });
});

describe("② R30 · Vertretung expirée : les droits serveur tombent à l'échéance", () => {
  it("les rôles ajoutés au suppléant : seulement le jour Berlin entre von et bis, non retiré ; fonction fermée au client", () => {
    const l = letzte("fix_vertretung_rollen_dazu");
    expect(l.koerper).toMatch(GUELTIG);
    expect(zuKlient("fix_vertretung_rollen_dazu", l.rest)).toBe(true);
  });
  it("rollen_von (d'où authorize, hat_recht_fuer et les policies héritent) n'ajoute ces rôles que sous la clé, et nulle part ailleurs", () => {
    const l = letzte("rollen_von");
    expect(l.koerper).toMatch(/fix_vertretung_recht_1217_an\(\)/);
    const aufrufe = l.koerper.match(/fix_vertretung_rollen_dazu\s*\(/g) || [];
    expect(aufrufe.length).toBeGreaterThan(0);
    for (const m of l.koerper.matchAll(/fix_vertretung_rollen_dazu\s*\(/g)) {
      const davor = l.koerper.slice(Math.max(0, m.index - 200), m.index);
      expect(davor).toMatch(/fix_vertretung_recht_1217_an\(\)/);
    }
    const ausserhalb = ERLAUBT.filter((f) => f !== l.datei && /fix_vertretung_rollen_dazu\s*\(/.test(ohneKommentare(text(f)))
      && !kopf("fix_vertretung_rollen_dazu").test(text(f)));
    expect(ausserhalb).toEqual([]);
  });
  it("l'écran (meine_vertretung_rechte) : même borne ; expiré = [] ; clé AUS = []", () => {
    const l = letzte("meine_vertretung_rechte");
    expect(l.koerper).toMatch(/fix_vertretung_recht_1217_an\(\)/);
    expect(l.koerper.replace(/auth\.uid\(\)/, "p")).toMatch(GUELTIG);
    expect(l.koerper).toMatch(/'\[\]'::jsonb/);
  });
  it("accordé pour UN jour (von = bis = p_tag), jamais lohn ni master ; journal jamais effacé ; table fermée au client", () => {
    const e = letzte("zwilling_vertretung_rechte_erteilen");
    expect(e.koerper).toMatch(/values\s*\([^)]*v_tag\s*,\s*v_tag/i);
    expect(zuKlient("zwilling_vertretung_rechte_erteilen", e.rest)).toBe(true);
    const tabelle = ERLAUBT.find((f) => /create\s+table\s+if\s+not\s+exists\s+public\.zwilling_vertretung_recht\s*\(/i.test(text(f)));
    const t = ohneKommentare(text(tabelle));
    expect(t).toMatch(/profil\s+text\s+not\s+null\s+check\s*\(\s*profil\s+not\s+in\s*\(\s*'lohn'\s*,\s*'master'\s*\)\s*\)/i);
    expect(t).toMatch(/bis\s+date\s+not\s+null\s+check\s*\(\s*bis\s*>=\s*von\s*\)/i);
    expect(t).toMatch(/revoke\s+all\s+on\s+table\s+public\.zwilling_vertretung_recht\s+from\s+public,\s*anon,\s*authenticated/i);
    expect(ERLAUBT.filter((f) => /delete\s+from\s+public\.zwilling_vertretung_recht\b|truncate[^;]*zwilling_vertretung_recht\b|drop\s+table[^;]*zwilling_vertretung_recht\b/i.test(ohneKommentare(text(f))))).toEqual([]);
    const ent = letzte("zwilling_vertretung_recht_entziehen");
    expect(ent.koerper).toMatch(/set\s+entzogen_am\s*=\s*now\(\)/i);
    expect(ent.koerper).not.toMatch(/delete/i);
  });
});

describe("③ R33 · clés de domaine coupées : aucune porte serveur n'agit", () => {
  it("le lecteur unique d'AUTO : NON sans carte, sans clé maîtresse, sans clé du domaine, hors niveau ; fermé au client", () => {
    const l = letzte("autopilot_darf");
    const k = l.koerper.replace(/\s+/g, " ");
    expect(k).toMatch(/p_noetig is null or p_noetig < 1 or p_noetig > 5/);
    expect(k).toMatch(/coalesce\(\(select \(c\.value ->> 'zwilling:autopilot_1214'\) = 'an' and \(p_domaene = 'netz' or \(c\.value ->> \('autopilot:' \|\| p_domaene \|\| '_1214'\)\) = 'an'\) from public\.app_config c where c\.key = 'read_from'\), false\)/);
    expect(zuKlient("autopilot_darf", l.rest)).toBe(true);
  });
  it("plan : autopilot_planung_melden se ferme (autopilot_darf('plan', 4)) avant sa première écriture", () => {
    expect(torVorSchreiben(letzte("autopilot_planung_melden").koerper, /if\s+not\s+public\.autopilot_darf\(\s*'plan'\s*,\s*4\s*\)/i)).toBe(true);
  });
  it("terrain : deux clés (coalesce false) ; le lauf se ferme avant d'écrire ; chaque geste passe par le niveau ; le Takt n'appelle que des laufs", () => {
    expect(letzte("autopilot_terrain_1214_an").koerper.replace(/\s+/g, " ")).toMatch(/coalesce\(\(select \(c\.value ->> 'zwilling:autopilot_1214'\) = 'an'[^)]*\), false\) and coalesce\(\(select \(c\.value ->> 'autopilot:terrain_1214'\) = 'an'/);
    const darf = letzte("autopilot_terrain_1214_darf").koerper;
    expect(darf.search(/if\s+not\s+public\.autopilot_terrain_1214_an\(\)\s+then\s+return\s+false/i)).toBeGreaterThanOrEqual(0);
    const lauf = letzte("autopilot_terrain_1214_lauf").koerper;
    expect(torVorSchreiben(lauf, /if\s+not\s+public\.autopilot_terrain_1214_an\(\)/i)).toBe(true);
    expect((lauf.match(/insert\s+into\s+public\.autopilot_terrain_1214_journal/gi) || []).length).toBe((lauf.match(/autopilot_terrain_1214_darf\(/g) || []).length);
    const takt = letzte("autopilot_terrain_1214_takt").koerper;
    expect(takt).not.toMatch(SCHREIBEN);
    const gerufen = [...takt.matchAll(/public\.(autopilot_terrain_1214_[a-z_]+)\s*\(/g)].map((m) => m[1]);
    expect([...new Set(gerufen)].sort()).toEqual(["autopilot_terrain_1214_lauf", "autopilot_terrain_1214_lauf_b"]);
    const b = letzte("autopilot_terrain_1214_lauf_b");
    if (b) expect(torVorSchreiben(b.koerper, /autopilot_terrain_1214_(an|darf)\(/i)).toBe(true);
  });
  it("geld : geld_autopilot_darf dit NON sans la clé (avant le lecteur d'AUTO) ; vormerken se ferme avant d'écrire", () => {
    expect(letzte("geld_autopilot_darf").koerper).toMatch(/if\s+not\s+public\.geld_autopilot_an\(\)\s+or[^;]*then\s+return\s+false/i);
    expect(letzte("geld_autopilot_an").koerper).toMatch(/'autopilot:geld_1214'/);
    expect(letzte("geld_autopilot_an").koerper).toMatch(/'zwilling:autopilot_1214'/);
    expect(torVorSchreiben(letzte("geld_autopilot_vormerken").koerper, /if\s+not\s+public\.geld_autopilot_darf\(\s*4\s*\)/i)).toBe(true);
  });
  it("res : le fait psa du Netz ne lit rien tant que autopilot_darf('res', 1) dit NON", () => {
    const k = letzte("tagesbericht_netz_ereignisse_psa").koerper;
    const tor = k.search(/if\s+not\s+coalesce\(\s*public\.autopilot_darf\(\s*'res'\s*,\s*1\s*\)\s*,\s*false\s*\)\s+then\s+return\s+'\[\]'::jsonb/i);
    const lesen = k.search(/\bfrom\s+public\.(?!app_config\b)/i);
    expect(tor).toBeGreaterThanOrEqual(0);
    expect(lesen < 0 || tor < lesen).toBe(true);
    expect(k).not.toMatch(SCHREIBEN);
  });
  it("ln : aucun exécuteur serveur — aucune fonction ne lit autopilot:ln_1214 ni ne demande le niveau « ln »", () => {
    const treffer = ERLAUBT.filter((f) => {
      const t = ohneKommentare(text(f));
      return /'autopilot:ln_1214'/.test(t) || /autopilot_darf\(\s*'ln'/i.test(t) || /autopilot_darf[^;]*using\s+'ln'/i.test(t);
    });
    expect(treffer).toEqual([]);
  });
});

describe("④ contre-épreuves : les détecteurs voient la faute", () => {
  it("garde absente, garde APRÈS l'écriture, date non bornée, retrait ignoré", () => {
    expect(torVorSchreiben("begin insert into public.x values (1); if not public.autopilot_darf('plan', 4) then return; end if; end", /autopilot_darf\('plan'/)).toBe(false);
    expect(torVorSchreiben("begin insert into public.x values (1); end", /autopilot_darf\('plan'/)).toBe(false);
    expect(torVorSchreiben("begin if not public.autopilot_darf('plan', 4) then return; end if; insert into public.x values (1); end", /autopilot_darf\('plan'/)).toBe(true);
    expect("where g.konto = p_uid and g.entzogen_am is null and g.von <= current_date").not.toMatch(GUELTIG);
    expect("where g.konto = p_uid and (now() at time zone 'Europe/Berlin')::date between g.von and g.bis").not.toMatch(GUELTIG);
    expect("where g.konto = p_uid and g.entzogen_am is null and (now() at time zone 'Europe/Berlin')::date between g.von and g.bis").toMatch(GUELTIG);
    expect(zuKlient("f", "revoke all on function public.f(int) from public, anon;")).toBe(false);
  });
});
