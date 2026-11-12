// ============================================================
//  R5 (06.11.2026, demande de le propriétaire relayée par le coordinateur) — LES
//  COMPTES DISPO SANS NOM. « Tous ceux de dispo doivent avoir au moins un
//  prénom. » Le fichier des noms (HORS dépôt, donné au lancement) :
//  [{ profilId, email, name }].
//
//  LA RÈGLE, entrée par entrée :
//   · le profil existe (public.profiles), est ACTIF, role = disposition, et
//     son e-mail (minuscules) est celui du fichier — et la clé du blob ;
//     sinon REFUS nommé (l'id court, jamais l'e-mail ni le nom) ;
//   · le name n'est posé QUE s'il est vide ou absent au blob : un nom déjà
//     saisi n'est JAMAIS écrasé (« déjà rempli », sauté et dit) ;
//   · aucun autre champ ne change ; une entrée absente du blob est créée
//     COMME LE SERVEUR LA CRÉE (dispo_verzeichnis_folgen : { email, drole, id },
//     lus dans profiles) + name — sans drole, dispoProfile() l'écarterait ; un
//     profil sans drole est refusé ; et c'est dit.
//   · la clé du blob est retrouvée SANS tenir compte de la casse (une clé en
//     casse mêlée est la même entrée, jamais doublée ; deux clés : refus).
//  Fonctions PURES : le banc les joue sans base.
// ============================================================
const t = (v) => (v == null ? "" : String(v).trim());
const low = (v) => t(v).toLowerCase();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** L'id court d'un profil : ce que la sortie montre, jamais l'e-mail ni le nom. */
export const kurz = (id) => String(id || "?").slice(0, 8);

/** Le fichier des noms : une liste d'objets complets, sans doublon. Rend { liste, fehler }. */
export function namenLesen(roh) {
  const fehler = [];
  if (!Array.isArray(roh)) return { liste: [], fehler: ["le fichier des noms n'est pas une liste"] };
  const ids = new Set(), mails = new Set(), liste = [];
  roh.forEach((x, i) => {
    const id = t(x && x.profilId), mail = low(x && x.email), name = t(x && x.name);
    if (!UUID.test(id)) { fehler.push(`ligne ${i + 1} : profilId absent ou pas un uuid`); return; }
    if (!mail) { fehler.push(`${kurz(id)} : e-mail absent du fichier`); return; }
    if (!name) { fehler.push(`${kurz(id)} : nom vide dans le fichier`); return; }
    if (ids.has(id.toLowerCase()) || mails.has(mail)) { fehler.push(`${kurz(id)} : en double dans le fichier`); return; }
    ids.add(id.toLowerCase()); mails.add(mail);
    liste.push({ profilId: id.toLowerCase(), email: mail, name });
  });
  return { liste, fehler };
}

/**
 * @param {Array} p.namen    la liste lue (namenLesen)
 * @param {Array} p.profile  les lignes de public.profiles : { id, email, aktiv, role, drole }
 * @param {object} p.blob    la valeur de state:dispoprofiles (objet indexé par e-mail en minuscules)
 * @returns {{ faelle: Array, fehler: Array }}  art : "setzen" | "neu" | "schon"
 */
export function r5Plan({ namen, profile, blob }) {
  const P = new Map((Array.isArray(profile) ? profile : []).map((p) => [String(p.id).toLowerCase(), p]));
  const B = blob && typeof blob === "object" && !Array.isArray(blob) ? blob : {};
  const faelle = [], fehler = [];
  for (const n of namen || []) {
    const k = kurz(n.profilId), p = P.get(n.profilId);
    if (!p) { fehler.push(`${k} : refus — aucun profil`); continue; }
    if (p.aktiv !== true) { fehler.push(`${k} : refus — profil inactif`); continue; }
    if (t(p.role) !== "disposition") { fehler.push(`${k} : refus — le profil n'est pas Dispo (role ≠ disposition)`); continue; }
    if (low(p.email) !== n.email) { fehler.push(`${k} : refus — l'e-mail du fichier n'est pas celui du profil`); continue; }
    const keys = Object.keys(B).filter((x) => low(x) === n.email);
    if (keys.length > 1) { fehler.push(`${k} : refus — ${keys.length} clés du blob pour cet e-mail (casse différente) : à décider`); continue; }
    const key = keys.length ? keys[0] : n.email;
    const vorher = keys.length ? B[key] : undefined;
    if (vorher !== undefined && (!vorher || typeof vorher !== "object" || Array.isArray(vorher))) { fehler.push(`${k} : refus — l'entrée du blob n'est pas un objet`); continue; }
    if (vorher && vorher.email != null && low(vorher.email) !== n.email) { fehler.push(`${k} : refus — l'entrée du blob porte un autre e-mail que sa clé`); continue; }
    if (vorher === undefined) {
      if (!t(p.drole) || t(p.drole) === "mitarbeiter") { fehler.push(`${k} : refus — entrée absente du blob et profil sans drole Dispo : le serveur ne la créerait pas, l'app l'écarterait`); continue; }
      faelle.push({ profilId: n.profilId, kurz: k, email: n.email, key, art: "neu", vorher: null, nachher: { email: p.email, drole: p.drole, id: String(p.id).toLowerCase(), name: n.name } });
      continue;
    }
    if (t(vorher.name)) { faelle.push({ profilId: n.profilId, kurz: k, email: n.email, key, art: "schon", vorher, nachher: vorher }); continue; }
    faelle.push({ profilId: n.profilId, kurz: k, email: n.email, key, art: "setzen", vorher, nachher: { ...vorher, name: n.name } });
  }
  return { faelle, fehler };
}
