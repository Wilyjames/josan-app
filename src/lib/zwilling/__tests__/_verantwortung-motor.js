// ============================================================
//  M10-A13 (04.12) — LOT T17 : LES TROIS LIGNES DU MOTEUR (clé zwilling:eskalation_verantwortung_1204).
//  netz_motor_ticken (lot A5) et netz_motor_ausfuehren (lot A14) ne sont PAS redéfinis par le lot T17 : leurs propriétaires (ou
//  l'intégration) y ajoutent ces trois lignes « -- lot T17 », telles quelles, après / avant l'ancre nommée. Les bancs du lot les
//  posent ICI sur le corps EN VIGUEUR de leur monde (ancre trouvée exactement une fois, sinon le banc est rouge) — pour prouver
//  moteur = jumeau AVEC les lignes, et « hier à l'octet » SANS elles. La fiche (docs/schalter/…) porte les mêmes lignes.
// ============================================================

export const MOTOR_ZEILEN = Object.freeze([
  { funktion: "netz_motor_ticken", wo: "nach",   // ⓕ, simulation : les destinataires calculés du palier
    anker: "      v_vorab := public.netz_motor_empfaenger(v_palier, r.funktion_id, v_heute);",
    zeile: "      if v_palier = 3 then v_vorab := public.netz_verantwortung_empfaenger(r.ablauf_id, r.funktion_id, v_heute, v_vorab); end if;   -- lot T17 : la fonction responsable de l'Ablauf au palier Leitung (clé AUS ou rien de réglé : v_vorab tel quel) (hier : —)" },
  { funktion: "netz_motor_ticken", wo: "vor",   // ⓖ : les destinataires comptés avant de sonner (plafonds)
    anker: "          v_einheit := case when r.aktion = 'erinnern' and r.palier = 4 then least(1, cardinality(v_vorab)) else cardinality(v_vorab) end;",
    zeile: "          if r.aktion = 'erinnern' and r.palier = 3 then v_vorab := public.netz_verantwortung_empfaenger(r.ablauf_id, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = r.vorgang_id), v_heute, v_vorab); end if;   -- lot T17 : la fonction responsable de l'Ablauf au palier Leitung (hier : —)" },
  { funktion: "netz_motor_ausfuehren", wo: "nach",   // le geste lui-même (moteur ou « ja » humain)
    anker: "      v_empf := public.netz_motor_empfaenger(a.palier, v.funktion_id, v_heute);",
    zeile: "      if a.palier = 3 then v_empf := public.netz_verantwortung_empfaenger(a.ablauf_id, v.funktion_id, v_heute, v_empf); end if;   -- lot T17 : la fonction responsable de l'Ablauf au palier Leitung (hier : —)" },
]);

const KOPF = Object.freeze({
  netz_motor_ticken: { sig: "public.netz_motor_ticken()", def: "public.netz_motor_ticken() returns jsonb" },
  netz_motor_ausfuehren: { sig: "public.netz_motor_ausfuehren(uuid,text)", def: "public.netz_motor_ausfuehren(p_id uuid, p_wer text) returns text" },
});

/** Un corps + les lignes du lot T17 de cette fonction. L'ancre doit s'y trouver exactement une fois (début de ligne compris). */
export function mitMotorZeilen(funktion, prosrc) {
  let s = String(prosrc);
  for (const z of MOTOR_ZEILEN.filter((x) => x.funktion === funktion)) {
    const teile = s.split(`\n${z.anker}`);
    if (teile.length !== 2) throw new Error(`lot T17 : l'ancre de ${funktion} est trouvée ${teile.length - 1} fois (attendu : 1) — ${z.anker.trim().slice(0, 70)}`);
    const rest = teile[1];
    const ende = rest.indexOf("\n");   // la fin de la ligne de l'ancre (elle peut porter un commentaire)
    s = z.wo === "vor" ? `${teile[0]}\n${z.zeile}\n${z.anker}${rest}` : `${teile[0]}\n${z.anker}${rest.slice(0, ende)}\n${z.zeile}${rest.slice(ende)}`;
  }
  return s;
}

/** Pose les trois lignes sur les corps en vigueur du monde (create or replace, mêmes signature et droits). → { vorher: { fn: prosrc } } */
export async function motorZeilenSetzen(db) {
  const vorher = {};
  for (const [name, k] of Object.entries(KOPF)) {
    const alt = (await db.query("select prosrc s from pg_proc where oid = $1::regprocedure", [k.sig])).rows[0].s;
    vorher[name] = alt;
    if (alt.includes("$t17$")) throw new Error("lot T17 : le corps porte déjà la marque du banc");
    await db.exec(`create or replace function ${k.def} language plpgsql volatile security definer set search_path = '' as $t17$${mitMotorZeilen(name, alt)}$t17$;`);
  }
  return { vorher };
}

/** Retire les lignes (le corps d'avant, à l'octet). */
export async function motorZeilenNehmen(db, vorher) {
  for (const [name, k] of Object.entries(KOPF)) {
    await db.exec(`create or replace function ${k.def} language plpgsql volatile security definer set search_path = '' as $t17$${vorher[name]}$t17$;`);
  }
}
