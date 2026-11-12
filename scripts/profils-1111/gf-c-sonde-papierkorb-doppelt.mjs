// ============================================================
//  M2.p-gf-c (11.11.2026, passage 2) — SONDE NAVIGATEUR Papierkorb, restaurer.
//  Le monde de banc n'a pas de ligne au Papierkorb : la sonde en SÈME une
//  (fiche inventée, domaine « dokumente ») dans la base locale, sans toucher
//  aux fichiers du dépôt.
//  ① A (Administrator) et B (Geschäftsführung) ouvrent Personal › Papierkorb.
//  ② A clique « Wiederherstellen » DEUX fois de suite (double clic), B clique
//     en même temps depuis son écran (qui montre encore le bouton).
//  Attendu : la fiche revient UNE fois dans state:dokumente, la ligne du
//  Papierkorb est marquée une fois, au plus une ligne « wiederhergestellt »
//  au journal, le second geste reçoit « schon wiederhergestellt ».
//  Code : 0 vert ; 1 faute ; 2 banc cassé.
// ============================================================
import { starten, warten } from "./gf-c-harnais.mjs";

let h;
try {
  h = await starten();
  const fiche = { id: "d-gfc17", titel: "Dokument GFC17 (erfunden)", vorlage: "frei" };
  const txt = JSON.stringify(fiche);
  await h.db.query(`insert into public.papierkorb (domaene, schluessel, eintrag_id, daten, daten_text, grund, quelle)
    values ('dokumente', 'state:dokumente', 'd-gfc17', $1::jsonb, $1, 'Banc gf-c-sonde', 'loeschgeste')`, [txt]);
  const oeffnen = async (drole) => {
    const n = await h.nutzer(drole);
    // Limite du banc : le double PostgREST ne lit pas « vorlage:daten->>vorlage ».
    // La LECTURE du Papierkorb est donc servie ici (mêmes colonnes) ; l'écriture
    // reste la vraie porte papierkorb_wiederherstellen.
    await n.ctx.route(/\/rest\/v1\/papierkorb\?/, async (route) => {
      const rows = (await h.db.query(`select id, domaene, teil, eintrag_id, daten->>'vorlage' vorlage, daten->>'akte' akte, daten->>'titel' titel,
        daten->>'name' "name", daten->>'nummer' nummer, bezeichnung, entfernt_am, rolle, grund, quelle, wiederhergestellt_am
        from public.papierkorb order by entfernt_am desc limit 200`)).rows;
      return route.fulfill({ status: 200, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify(rows) });
    });
    const p = await n.seite();
    await h.menue(p, "Personal");
    const knopf = p.locator("[data-testid=papierkorb] [data-testid=papierkorb-wiederherstellen]").first();
    await knopf.waitFor({ timeout: 30000 });
    return { p, knopf };
  };
  const A = await oeffnen("master");
  const B = await oeffnen("chefin");
  const ab = h.marke();
  await Promise.all([
    A.knopf.evaluate((b) => { b.click(); b.click(); }),
    B.knopf.evaluate((b) => b.click()),
  ]);
  await warten(4000);
  const rpc = h.seit(ab, /rpc\/papierkorb_wiederherstellen/);
  const kv = await h.kv("state:dokumente");
  const liste = kv ? (Array.isArray(kv.value) ? kv.value : []) : [];
  const stueck = liste.filter((d) => d && d.id === "d-gfc17").length;
  const pk = (await h.db.query("select count(*)::int n from public.papierkorb where eintrag_id = 'd-gfc17' and wiederhergestellt_am is not null")).rows[0].n;
  const jour = (await h.db.query("select count(*)::int n from public.event_log where aktion = 'papierkorb_wiederhergestellt'").catch(() => ({ rows: [{ n: -1 }] }))).rows[0].n;
  const kvJour = await h.kv("state:verlauf").catch(() => null);
  const kvJourN = kvJour && Array.isArray(kvJour.value) ? kvJour.value.filter((e) => e && e.aktion === "papierkorb_wiederhergestellt").length : 0;
  const mesure = { sonde: "gf-c-sonde papierkorb", rpc_envoyes: rpc.length, rpc_statuts: rpc.map((r) => r.status), fiche_dans_liste: stueck, papierkorb_marque: pk,
    journal_table: jour, journal_kv: kvJourN, toast_A: await h.toasts(A.p), toast_B: await h.toasts(B.p), hors_127: h.fremd.length };
  console.log(JSON.stringify(mesure));
  await h.schliessen();
  process.exit(stueck === 1 && pk === 1 && (jour + kvJourN) <= 1 ? 0 : 1);
} catch (e) { console.error("BANK KAPUTT: " + (e && e.stack || e).toString().slice(0, 600)); try { await h.schliessen(); } catch { /* */ } process.exit(2); }
