// ============================================================
//  PROFILS 1111 · LOHN / BÜRO · axe L — UN MOIS DE PAIE PLEIN DANS LE MONDE DE BANC.
//  Le monde scripts/r33/boot-bank/welt.mjs porte 5 personnes de démonstration avec des
//  Einsätze : trop peu pour mesurer « le calcul d'un mois entier ». Ici, APRÈS weltBauen
//  (rien n'est changé dans welt.mjs), chaque semaine du plan reçoit des Baustellen en plus,
//  occupées par les personnes INVENTÉES « Bank Person NNN » de welt.mjs (--ma N) :
//  N personnes × les jours travaillés du modèle, Schicht « Erfolgreich », bestätigt.
//  Écrit comme welt.mjs : copie KV plan:week:<tag> + tables par la vraie RPC plan_woche_schreiben.
// ============================================================
import { KONTEN } from "../r33/boot-bank/welt.mjs";

export async function moisPlein(db, tags, { personen = 60, jeBlock = 6, log = () => {} } = {}) {
  const sd = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
  const bank = (sd.mitarbeiter || []).filter((m) => /^bank-ma-/.test(String(m.id))).slice(0, personen);
  if (!bank.length) throw new Error("moisPlein : aucune « Bank Person » — lancer le monde avec ma ≥ 6");
  const master = KONTEN.find((k) => k.drole === "master");
  let v = 50000; let ok = 0; const fehler = [];
  for (const tag of tags) {
    const w = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows[0].value);
    const vorlage = w.blocks[0];
    const funktion = (((vorlage.p || [])[0] || [])[0] || [])[0] || "100 SI";
    for (let i = 0; i * jeBlock < bank.length; i++) {
      const leute = bank.slice(i * jeBlock, (i + 1) * jeBlock);
      const b = JSON.parse(JSON.stringify(vorlage));
      b.a = `Bank-Baustelle ${String(i + 1).padStart(2, "0")}`; b.rn = `B${26100 + i}`;
      b.t = b.t.map((t) => (t ? `Bank ${String(i + 1).padStart(2, "0")}` : t));
      b.d = b.d.map((tagZeile, j) => { const z = [...tagZeile]; if (z[0]) { z[3] = "X"; z[6] = "Erfolgreich"; } z[13] = `bank-${tag.replace(/\W/g, "")}-${i}-${j}`; return z; });
      b.p = leute.map((m) => b.d.map((z) => (z[0] ? [funktion, m.name, m.name, "X"] : ["", "", "", ""])));
      w.blocks.push(b);
    }
    await db.query("update public.app_state set value = $2, version = $3 where key = $1", ["plan:week:" + tag, JSON.stringify(w), v++]);
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try {
      // la semaine existe déjà : la RPC exige ce qu'on a LU (« erst_lesen ») — on le lui redonne tel quel.
      let r = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(w)]);
      if (r.rows[0].r && r.rows[0].r.code === "erst_lesen") r = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [tag, JSON.stringify(w), JSON.stringify(r.rows[0].r.gelesen)]);
      if (r.rows[0].r && r.rows[0].r.ok) ok++; else fehler.push(tag + ":" + JSON.stringify({ ...r.rows[0].r, woche: undefined }).slice(0, 120)); }
    catch (e) { fehler.push(tag + ":" + String(e.message).slice(0, 80)); }
    finally { await db.exec("reset role"); }
  }
  // LIMITE DITE : la paie ne PAIE que les Schichten bestätigt par le Mitarbeiter ; ces Schichten inventées restent
  // « nicht bestätigt » (≈ 1 300 par mois). Le calcul du mois, le Prüfassistent et le Monatsabschluss les PARCOURENT
  // quand même toutes (c'est ce parcours qu'on chronomètre) ; le tableau de paie, lui, garde peu de lignes.
  log(`mois plein : ${bank.length} personnes inventées, ${tags.length} semaines KV, ${ok} en tables${fehler.length ? " — erreurs : " + fehler.slice(0, 2).join(" | ") : ""}`);
  return { personen: bank.length, wochen: tags.length, tabellen: ok, fehler };
}
