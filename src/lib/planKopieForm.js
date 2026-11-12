// ============================================================
//  07.11.2026 · HOTFIX « PLAN SENDEN » — LA FORME DE LA COPIE ENVOYÉE.
//
//  « la modification ne doit pas effacer ce qui avait deja ete envoyer
//  anterieurement... tant que la modification n es pas envoyer... ce qui a ete
//  envoyer anterieurement reste valide... et le plan senden n envoie que la
//  modification » (le propriétaire, 07.11.2026).
//
//  Le jour d'un Kasten porte, à l'index 17 de sa forme compacte (packWeek),
//  `gesendet` : une carte nom → ce que CET homme a reçu pour CETTE Schicht.
//    { "<namensSchluessel>": { s: "<sid>", am: "<ISO de l'envoi>", i: <inhalt> } }
//  `i` est `personInhalt` (lib/planKopie.js) : la case du jour et SA ligne.
//  Une entrée ne vaut que pour la Schicht dont elle porte le `sid` : un jour
//  recopié (duplication, Vorlage, Zwilling) a un autre sid, et la copie ne le
//  suit pas — ce qui n'a pas été envoyé ne passe jamais pour envoyé.
//  Ce fichier n'importe rien : woche.js le lit pour emballer et déballer.
// ============================================================

const istObjekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/** La copie propre : seules les entrées complètes, et (si `sid` est donné)
 *  seulement celles de CETTE Schicht. `null` quand il ne reste rien. */
export function kopieNormalisieren(x, sid = undefined) {
  if (!istObjekt(x)) return null;
  const out = {};
  for (const [k, e] of Object.entries(x)) {
    if (!k || !istObjekt(e)) continue;
    const s = typeof e.s === "string" ? e.s : "";
    const am = typeof e.am === "string" ? e.am : "";
    if (!s || !am || !istObjekt(e.i)) continue;
    if (sid !== undefined && s !== (sid || "")) continue;
    out[k] = { s, am, i: e.i };
  }
  return Object.keys(out).length ? out : null;
}
