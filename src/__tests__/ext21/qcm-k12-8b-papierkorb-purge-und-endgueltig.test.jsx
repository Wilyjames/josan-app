// ============================================================
//  QCM K12.8b — « Corbeille : suppression définitive après 30 jours →
//  a) Purge quotidienne après 30 jours (avec sauvegarde) et bouton
//     « Supprimer définitivement » réservé à l'administrateur. »
//  Inhaber-Entscheid 30.10.2026, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md.
//
//  WAS SCHON DA WAR (EXT-21, 20261030270000) und hier nur BELEGT wird:
//  die Frist (`papierkorb_frist()` = 30 Tage) und der Griff des
//  Administrators (`papierkorb_leeren`, schon auf 'administrator'
//  beschränkt). Der Entscheid sagt « réservé à l'administrateur » — also
//  bleibt diese Bindung, und die Bank hält sie fest, damit sie nicht
//  später zu einem Recht aufweicht.
//
//  WAS FEHLTE, und was hier gemessen wird:
//   ① QUOTIDIENNE — es gab keine Uhr. Die Migration von EXT-21 schrieb es
//      selbst hin: « aucun cron dans ce lot ». Eine Frist ohne Uhr ist eine
//      Zusage, die nie eintritt: der Papierkorb wuchs weiter.
//   ② AVEC SAUVEGARDE — `papierkorb_frist_leeren()` löschte ohne Netz.
//      Jetzt wandert jede Zeile ZUERST nach `papierkorb_verfallen`, in
//      derselben Anweisung, und trägt dort die GANZE Zeile als jsonb (auch
//      die Spalten, die erst morgen dazukommen).
//   ③ DER KNOPF — der Schirm hatte keinen. Seine Kopfzeile schrieb es hin:
//      « pas de vidage ». Jetzt hat er einen, und nur der Administrator
//      sieht ihn; vor der Tat steht das getippte Wort LÖSCHEN.
//
//  ROT AUF ad11ace5f: die Migration und `darfPapierkorbEndgueltigLoeschen`
//  gibt es dort nicht.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { r32Base } from "../w4/_r32.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { DROLE_ORDER } from "../../lib/roles.js";
import { AKTION_LABEL } from "../../modules/verlauf/aktionen.js";

const MIGRATION = "20261031123500_qcm_k12_8b_papierkorb_taegliche_purge_mit_sicherung.sql";
const SQL = readFileSync("supabase/migrations/" + MIGRATION, "utf8");

// ------------------------------------------------------------
//  TEIL A — DER SERVER (PGlite, die Migrationen des Depots)
// ------------------------------------------------------------
const uid = (i) => `00000000-0000-4000-8000-0000000a12${String(i).padStart(2, "0")}`;
const ROLLEN = ["administrator", "geschaeftsfuehrung", "verwaltung", "teamleiter"];
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
/** Eine Anweisung unter einer Rolle, in einer ZURÜCKGEROLLTEN Transaktion. */
async function versuch(rolle, sql, p) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)",
      [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
    await db.exec("set local role authenticated; savepoint s");
    try { const r = await db.query(sql, p); return { code: null, zeilen: r.rows, n: r.affectedRows ?? 0 }; }
    catch (e) { return { code: e.code, message: String(e.message || e), zeilen: null }; }
  } finally { await db.exec("rollback"); }
}

/** Dieselbe Rolle, aber OHNE Rollback: die Tat soll stehen bleiben. */
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** Eine Zeile in den Papierkorb legen, mit einem Alter in Tagen. */
async function korbZeile({ id, tage, domaene = "dokumente", bezeichnung = null }) {
  await q(`insert into public.papierkorb
             (domaene, schluessel, eintrag_id, daten, daten_text, entfernt_am, rolle, grund, quelle, bezeichnung)
           values ($1, 'state:dokumente', $2, $3::jsonb, $4, now() - ($5 || ' days')::interval,
                   'administrator', 'Bank K12.8b', 'loeschgeste', $6)`,
  [domaene, id, JSON.stringify({ id, vorlage: "lnw", felder: { a: { wert: "Grüße ✓" } } }),
    JSON.stringify({ id }), String(tage), bezeichnung]);
}

beforeAll(async () => {
  db = await r32Base();
  for (const [i, r] of ROLLEN.entries()) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.k128b@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3) on conflict (id) do nothing",
      [uid(i), `${r}.k128b@test`, ROLLE_ZU_DROLE[r]]);
  }
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("① Die Sicherung gibt es, und nur wer den Papierkorb liest, liest sie", () => {
  it("die Tabelle papierkorb_verfallen steht, mit ihrer Klasse", async () => {
    const t = await q("select 1 from information_schema.tables where table_schema='public' and table_name='papierkorb_verfallen'");
    expect(t).toHaveLength(1);
    const k = await q("select klasse from public.tabellen_klassen where tabelle = 'papierkorb_verfallen'");
    expect(k[0] && k[0].klasse).toBe("betrieb");
  });

  it("sie trägt die GANZE Zeile als jsonb — keine abgeschriebene Spaltenliste", async () => {
    const s = await q(`select column_name from information_schema.columns
                        where table_schema='public' and table_name='papierkorb_verfallen' and column_name='zeile'`);
    expect(s).toHaveLength(1);
    // Genau das ist der Punkt: `to_jsonb` statt einer Liste. Der Papierkorb
    // hat seit EXT-21 dreimal Spalten bekommen (teil, bezeichnung, herkunft).
    expect(SQL).toContain("to_jsonb(w)");
    expect(SQL).not.toMatch(/select\s+w\.id,\s*w\.domaene,\s*w\.schluessel,\s*w\.eintrag_id,\s*w\.daten\b/);
  });

  it("RLS: lesen nur über dasselbe Urteil wie der Papierkorb", async () => {
    // fix32a (11.11.2026) : 20261111424000 (S-DROITS-01) pose sur CHAQUE table atteignable une policy
    // RESTRICTIVE « konto_gueltig_sperre » (ET avec les autres, ne donne rien). Le banc comptait toutes
    // les policies ; il juge maintenant : UNE seule permissive (la lecture du Papierkorb), et aucune
    // restrictive hormis konto_gueltig_sperre.
    const alle = await q(`select polname, polpermissive, pg_get_expr(polqual, polrelid) ausdruck from pg_policy
                        where polrelid = 'public.papierkorb_verfallen'::regclass`);
    const p = alle.filter((x) => x.polpermissive);
    expect(p).toHaveLength(1);
    expect(p[0].ausdruck).toContain("papierkorb_darf_lesen");
    expect(alle.filter((x) => !x.polpermissive).map((x) => x.polname).filter((n) => n !== "konto_gueltig_sperre")).toEqual([]);
    const r = await q(`select relrowsecurity from pg_class where oid = 'public.papierkorb_verfallen'::regclass`);
    expect(r[0].relrowsecurity).toBe(true);
  });

  it("die Sicherung ist ein Archiv: niemand am Schirm darf dort löschen oder schreiben", async () => {
    for (const rolle of ROLLEN) {
      const ein = await versuch(rolle, `insert into public.papierkorb_verfallen
        (papierkorb_id, domaene, schluessel, entfernt_am, zeile) values (gen_random_uuid(), 'dokumente', 'k', now(), '{}'::jsonb)`);
      expect(ein.code, `${rolle} durfte schreiben`).not.toBeNull();
      // Löschen: entweder die Porte wirft, oder die RLS lässt keine Zeile
      // sehen — beides ist « nichts weggeworfen ». (Muster `abgewiesen`
      // aus __tests__/w4/_r32.js.)
      const weg = await versuch(rolle, "delete from public.papierkorb_verfallen");
      expect(weg.code !== null || weg.n === 0, `${rolle} durfte löschen`).toBe(true);
    }
  });
});

describe("② Die Purge sichert, bevor sie nimmt", () => {
  it("eine Zeile über der Frist wandert in die Sicherung und verlässt den Papierkorb", async () => {
    await korbZeile({ id: "k128b-alt", tage: 40, bezeichnung: "Alte Fiche" });
    await korbZeile({ id: "k128b-neu", tage: 3 });

    const n = Number((await q("select public.papierkorb_frist_leeren() n"))[0].n);
    expect(n).toBe(1);

    // Fort aus dem Papierkorb …
    expect(await q("select 1 from public.papierkorb where eintrag_id = 'k128b-alt'")).toHaveLength(0);
    // … und DA in der Sicherung, mit ihrer ganzen Zeile.
    const s = await q("select * from public.papierkorb_verfallen where eintrag_id = 'k128b-alt'");
    expect(s).toHaveLength(1);
    expect(s[0].bezeichnung).toBe("Alte Fiche");
    expect(s[0].domaene).toBe("dokumente");
    expect(s[0].verfallen_am).toBeTruthy();
    expect(s[0].entfernt_am).toBeTruthy();
    // Die jsonb-Zeile trägt die Felder, die keine flache Spalte hat.
    expect(s[0].zeile.daten_text).toBeTruthy();
    expect(s[0].zeile.quelle).toBe("loeschgeste");
    expect(s[0].zeile.grund).toBe("Bank K12.8b");

    // Die junge Zeile bleibt unberührt — 30 Tage heißt 30 Tage.
    expect(await q("select 1 from public.papierkorb where eintrag_id = 'k128b-neu'")).toHaveLength(1);
  });

  it("nichts über der Frist: die Purge nimmt nichts und sichert nichts", async () => {
    const vorher = Number((await q("select count(*) c from public.papierkorb_verfallen"))[0].c);
    const n = Number((await q("select public.papierkorb_frist_leeren() n"))[0].n);
    expect(n).toBe(0);
    expect(Number((await q("select count(*) c from public.papierkorb_verfallen"))[0].c)).toBe(vorher);
  });

  it("die Frist selbst ist unberührt: 30 Tage, die Zahl des Inhabers", async () => {
    expect((await q("select public.papierkorb_frist()::text f"))[0].f).toBe("30 days");
  });

  it("die Purge bleibt dem Dienst: kein Profil am Schirm ruft sie", async () => {
    for (const rolle of ROLLEN) {
      const r = await versuch(rolle, "select public.papierkorb_frist_leeren()");
      expect(r.code, `${rolle} durfte die Purge auslösen`).not.toBeNull();
    }
  });
});

describe("③ Die Uhr: einmal am Tag", () => {
  it("ein Auftrag « papierkorb-frist » steht, täglich, und ruft die Purge", async () => {
    const j = await q("select jobname, schedule, command from cron.job where jobname = 'papierkorb-frist'");
    expect(j).toHaveLength(1);
    expect(j[0].command).toContain("papierkorb_frist_leeren");
    // Täglich: fünf Felder, Minute und Stunde fest, Tag/Monat/Wochentag frei.
    expect(j[0].schedule).toMatch(/^\d{1,2} \d{1,2} \* \* \*$/);
    // Nicht zur runden Stunde — dort laufen schon die anderen Nachtläufe.
    expect(j[0].schedule).not.toMatch(/^0 \d{1,2} \* \* \*$/);
  });

  it("die Migration ist wiederholbar: ein zweiter Lauf legt keinen zweiten Auftrag", async () => {
    await db.exec(SQL.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc) extension retiree"));
    const j = await q("select count(*) c from cron.job where jobname = 'papierkorb-frist'");
    expect(Number(j[0].c)).toBe(1);
  });
});

describe("④ Der ausdrückliche Griff bleibt beim Administrator (Server)", () => {
  it("nur 'administrator' kommt durch papierkorb_leeren", async () => {
    await korbZeile({ id: "k128b-griff", tage: 1 });
    const id = (await q("select id from public.papierkorb where eintrag_id = 'k128b-griff'"))[0].id;
    for (const rolle of ROLLEN) {
      const r = await versuch(rolle, "select public.papierkorb_leeren($1) ok", [id]);
      if (rolle === "administrator") {
        expect(r.code, `administrator: ${r.message}`).toBeNull();
        expect(r.zeilen[0].ok).toBe(true);
      } else {
        expect(r.code, `${rolle} durfte endgültig löschen`).toBe("42501");
      }
    }
  });

  // REVUE papierkorb 11.11.2026 — décision n° 23 (ordre de Proprietaire, « on archive, jamais de DELETE ») :
  // le Entscheid K12.8b « ce geste n'écrit pas de sauvegarde » est remplacé (migration 20261111302000).
  // Réécrit AUSSI strict : la ligne quitte le Papierkorb ET se trouve, entière, dans la sauvegarde.
  it("dieser Griff sichert JETZT auch (Entscheid n° 23) — art 'endgueltig', die ganze Zeile", async () => {
    await korbZeile({ id: "k128b-ohne-netz", tage: 1 });
    const id = (await q("select id from public.papierkorb where eintrag_id = 'k128b-ohne-netz'"))[0].id;
    const vorher = (await q("select to_jsonb(p) z from public.papierkorb p where id = $1", [id]))[0].z;
    const r = await als("administrator", () => q("select public.papierkorb_leeren($1) ok", [id]));
    expect(r[0].ok).toBe(true);
    expect(await q("select 1 from public.papierkorb where eintrag_id = 'k128b-ohne-netz'")).toHaveLength(0);
    const a = await q("select art, zeile from public.papierkorb_verfallen where eintrag_id = 'k128b-ohne-netz'");
    expect(a).toHaveLength(1);
    expect(a[0].art).toBe("endgueltig");
    expect(a[0].zeile).toEqual(vorher);
  });
});

// ------------------------------------------------------------
//  TEIL B — DER SCHIRM. Der Knopf, den es nicht gab.
//
//  Die Kopfzeile der Ansicht schrieb den Mangel selbst hin: « pas de
//  vidage : endgültig leeren reste au serveur ». Die Porte gab es, den Weg
//  dorthin nicht. Hier wird gemessen, WER ihn sieht und WAS vor der Tat
//  steht.
// ------------------------------------------------------------
const ZEILEN = [
  { id: "pv1", domaene: "dokumente", eintrag_id: "dok-1", vorlage: "LNW-FWD", akte: "AKTE-2026-0007",
    entfernt_am: "2026-09-10T11:40:00Z", rolle: "administrator", grund: "Dublette", quelle: "loeschgeste",
    wiederhergestellt_am: null },
  { id: "pv2", domaene: "dokumente", eintrag_id: "dok-2", vorlage: "JOS-QM-CL-BAU-001", akte: null,
    entfernt_am: "2026-09-09T08:00:00Z", rolle: "service", grund: null, quelle: "dienst",
    wiederhergestellt_am: "2026-09-11T12:00:00Z" },
];

async function schirm(drole, extra = {}) {
  const { default: PapierkorbAnsicht } = await import("../../modules/papierkorb/components/PapierkorbAnsicht.jsx");
  const qc = new QueryClient();
  qc.setQueryData(["papierkorb"], ZEILEN);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(PapierkorbAnsicht, { drole, lesen: async () => ZEILEN, ...extra })));
}

describe("⑤ Der Knopf « Endgültig löschen » — nur der Administrator", () => {
  it("der Administrator (drole master) sieht ihn, auf jeder Zeile", async () => {
    const html = await schirm("master");
    const treffer = html.match(/data-testid="papierkorb-endgueltig"/g) || [];
    expect(treffer).toHaveLength(ZEILEN.length);
    expect(html).toContain("Endgültig löschen");
    expect(html).toContain("btn-danger");
  });

  it("auch neben einer schon wiederhergestellten Zeile — sie liegt weiter im Papierkorb", async () => {
    const html = await schirm("master");
    // Die zweite Zeile trägt « wiederhergestellt » UND den Knopf.
    expect(html).toContain('data-testid="papierkorb-zurueck"');
    const nachZurueck = html.slice(html.indexOf('data-testid="papierkorb-zurueck"'));
    expect(nachZurueck).toContain('data-testid="papierkorb-endgueltig"');
  });

  it("die Geschäftsführung sieht ihn NICHT, obwohl sie den Papierkorb liest und wiederherstellt", async () => {
    const html = await schirm("chefin");
    expect(html).toContain('data-testid="papierkorb"');
    expect(html).toContain('data-testid="papierkorb-wiederherstellen"');
    expect(html).not.toContain('data-testid="papierkorb-endgueltig"');
  });

  it("kein anderes Profil sieht ihn", async () => {
    const { darfPapierkorbEndgueltigLoeschen } = await import("../../modules/papierkorb/logic.js");
    for (const d of ["master", ...DROLE_ORDER]) {
      const soll = d === "master";
      expect(darfPapierkorbEndgueltigLoeschen(d), d).toBe(soll);
      if (!soll) {
        const html = await schirm(d);
        expect(html, d).not.toContain('data-testid="papierkorb-endgueltig"');
      }
    }
    expect(darfPapierkorbEndgueltigLoeschen("")).toBe(false);
    expect(darfPapierkorbEndgueltigLoeschen(null)).toBe(false);
    expect(darfPapierkorbEndgueltigLoeschen(undefined)).toBe(false);
  });

  it("der Satz oben nennt den täglichen Lauf UND die Sicherung", async () => {
    const html = await schirm("master");
    expect(html).toContain("30 Tagen");
    expect(html).toMatch(/täglich/i);
    expect(html).toContain("Sicherung");
  });
});

describe("⑥ Vor der Tat steht das getippte Wort", () => {
  it("die Box verlangt LÖSCHEN, ist als Gefahr gekennzeichnet und nennt « kein Weg zurück »", async () => {
    const QUELLE = readFileSync("src/modules/papierkorb/components/PapierkorbAnsicht.jsx", "utf8");
    const block = QUELLE.slice(QUELLE.indexOf("async function endgueltigLoeschen"));
    expect(block).toContain('wort: "LÖSCHEN"');
    expect(block).toContain("gefahr: true");
    // AUDIT-FIX modB 08.12 (B01) : la phrase vit dans logic.js (PAPIERKORB_ENDGUELTIG_DETAILS) — la porte archive désormais
    expect(block).toContain("PAPIERKORB_ENDGUELTIG_DETAILS");
    expect(readFileSync("src/modules/papierkorb/logic.js", "utf8")).toMatch(/PAPIERKORB_ENDGUELTIG_DETAILS = "[^"]*kein(en)? Weg zurück/);
    // Nichts wird ohne das Ja getan.
    expect(block).toMatch(/if \(!ja\) return;/);
  });

  it("die Porte ist die RPC des Servers, nie ein Schreiben der Tabelle", async () => {
    const QUELLE = readFileSync("src/modules/papierkorb/repository.js", "utf8");
    const block = QUELLE.slice(QUELLE.indexOf("export async function papierkorbEndgueltigLoeschen"));
    expect(block).toContain('rpc("papierkorb_leeren"');
    expect(block).not.toContain('.from("papierkorb")');
  });

  it("der Verlaufs-Code trägt sein deutsches Label und steht als Literal an der Tür", async () => {
    expect(AKTION_LABEL.papierkorb_endgueltig_geloescht).toBe("Aus dem Papierkorb endgültig gelöscht");
    expect(AKTION_LABEL.papierkorb_endgueltig_geloescht).not.toBe("papierkorb_endgueltig_geloescht");
    const QUELLE = readFileSync("src/modules/papierkorb/repository.js", "utf8");
    expect(QUELLE).toContain('aktion: "papierkorb_endgueltig_geloescht"');
  });
});
