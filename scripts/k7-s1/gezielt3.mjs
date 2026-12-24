// K7 · S1 — « écrire sa part » : un Mitarbeiter renvoie un magasin où il a changé, effacé ou ajouté une entrée d'un AUTRE.
//   BANK_TMP=<dossier> node scripts/k7-s1/gezielt3.mjs <cles.tsv>
import { bankS1 } from "./bank-s1.mjs";
const B = await bankS1(process.argv[2]), { db, q, ma, andere, als } = B;
await db.exec("set session_replication_role = replica");
const legen = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1,$2,1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
const moi = ma.mitarbeiter_id;
await legen("state:antraege", [{ id: "moi1", maId: moi, typ: "urlaub", status: "offen", von: "2027-01-05", bis: "2027-01-06" }, { id: "autre1", maId: andere.id, name: andere.name, typ: "urlaub", status: "offen", von: "2027-02-05", bis: "2027-02-06" }]);
await db.exec("set session_replication_role = origin");
const lire = async (k) => JSON.parse((await q("select value from public.app_state where key=$1", [k]))[0].value);
for (const k of ["state:antraege", "app:stammdaten"]) {
  for (const fn of ["app_state_eigen_schreiben", "app_state_eigen_schreiben_eintrag", "app_state_eigen_schreiben_zeile"]) {
    const vorher = JSON.stringify(await lire(k));
    await db.exec("begin"); let was = "";
    try {
      await als(ma, true);
      const r = (await db.query("select public.app_state_eigen_lesen($1) x", [k])).rows[0].x;
      if (!r) throw Object.assign(new Error("rien à lire"), { code: "-" });
      const v = JSON.parse(r.value), w = structuredClone(v);
      if (Array.isArray(w)) w.push({ id: "autre1", maId: andere.id, name: andere.name, status: "genehmigt" }, { id: "faux9", maId: andere.id, typ: "urlaub", status: "genehmigt" });
      else { w.loehne = { ...(w.loehne || {}), [andere.id]: { std: 99 }, [moi]: { std: 99 } }; w.mitarbeiter = [...(w.mitarbeiter || []).filter((m) => m.id !== andere.id), { id: andere.id, name: "changé", tel: "0" }]; }
      const sql = fn === "app_state_eigen_schreiben" ? `select public.${fn}($1,$2,$3) x` : `select public.${fn}($1,$2,$3,$4) x`;
      const p = fn === "app_state_eigen_schreiben" ? [k, JSON.stringify(w), r.version] : [k, JSON.stringify(w), r.version, r.value];
      was = JSON.stringify((await db.query(sql, p)).rows[0].x).slice(0, 80);
      await db.exec("reset role");
      const n = await lire(k), o = JSON.parse(vorher);
      const fremd = (s) => JSON.stringify(Array.isArray(s) ? s.filter((e) => e.maId !== moi) : [s.loehne, (s.mitarbeiter || []).filter((m) => m.id !== moi)]);
      was += " | part d'autrui " + (fremd(n) === fremd(o) ? "intacte" : "CHANGÉE") + (Array.isArray(n) ? "" : " | son propre salaire " + (JSON.stringify(n.loehne?.[moi]) === JSON.stringify(o.loehne?.[moi]) ? "intact" : "CHANGÉ"));
    } catch (e) { was = e.code + " " + e.message.slice(0, 80); }
    await db.exec("rollback");
    console.log("@@", k, fn.replace("app_state_eigen_", ""), "|", was);
  }
}
await db.close(); process.exit(0);
