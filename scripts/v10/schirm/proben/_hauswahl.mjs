// ============================================================
//  08.10.2026 — LAUF 3 · LE SÉLECTEUR DE LA MAISON, POUR LES SONDES.
//
//  CE QUE WILFRID A DEMANDÉ, ET CE QUE LA MESURE A DIT. Clause 459 : « les
//  listes de choix natives ne paraissent plus dans l'app ». Depuis, une
//  liste de choix est une JosanWahl (src/modules/gemeinsam/JosanWahl.jsx) :
//  un bouton `.jw-knopf` qui porte l'ancre, et une feuille `role="listbox"`
//  posée PAR PORTAIL dans `document.body` (clause 511), qui porte
//  `data-anker="<ancre>.blatt"` et dont les options `role="option"`
//  n'existent dans le DOM QUE feuille ouverte.
//
//  Les sondes, elles, avaient été écrites pour un `<select>` : elles
//  cherchaient la balise `select`, lisaient `.options`, et posaient la
//  valeur par le setter de `HTMLSelectElement.prototype`. Sur un bouton,
//  `.options` vaut `undefined` et la balise `select` n'existe pas : la
//  recette sortait BLOCKED « introuvable » alors que l'écran était là
//  (mesuré le 08.10 au soir sur le staging, paquet CbCej41A, sur
//  vt2609-wirtschaft et vt2609-buero-monat).
//
//  CE N'EST PAS UN ÉCRAN QUI A CHANGÉ DE FORME, C'EST L'APP QUI EN A DEUX.
//  Il reste des `<select>` natifs (AuthGate, legacy/App.jsx, quelques
//  modules). Un outil qui ne connaîtrait qu'une forme déplacerait le défaut
//  au lieu de le fermer. Celui-ci LIT la forme sur l'élément, joue le geste
//  de CETTE forme, et la NOMME dans son verdict (`art`). Une sonde qui le
//  lit sait donc quoi elle a parlé, et un jour où un écran repasse d'une
//  forme à l'autre, le verdict le dit tout seul.
//
//  AUCUN VERDICT MUET. Toute sortie porte `{ ok, art, grund }` ; `grund` est
//  rempli dès que `ok` est faux, et jamais « false » tout court
//  ([[refus-motif-obligatoire]]). Une option introuvable REFERME la feuille
//  (par un second clic sur son bouton, `blattZu` ; Échap n'atteignait pas
//  la feuille, voir plus bas) et rend la liste des options VUES : un refus qui ne dit pas ce
//  qu'il a vu oblige à rejouer la recette pour le savoir.
//
//  LA FEUILLE SE CHERCHE PAR SON ANCRE, jamais par `.jw-blatt` tout court.
//  La feuille vit dans `body`, hors de l'enveloppe du bouton : un
//  `document.querySelector(".jw-blatt")` ramasserait la feuille d'une AUTRE
//  liste restée ouverte, et le clic poserait une valeur dans un autre champ
//  sans que rien ne le dise. Quand le bouton n'a pas d'ancre (215 des 268
//  JosanWahl de l'app n'en ont aucune), la feuille se cherche par
//  `aria-controls`, que le composant pose à l'ouverture ; et seulement si
//  les deux manquent, par `.jw-blatt` — et le verdict NOMME cette voie
//  (`blattWeg`), pour qu'une mesure faite par le dernier recours ne se lise
//  pas comme une mesure faite par l'ancre.
//
//  CE QU'IL NE FAIT PAS. Il ne pose pas une valeur sur une JosanWahl par sa
//  VALEUR : la valeur d'une option n'existe pas dans le DOM de la feuille
//  (le composant la garde dans son état React). Un appel qui ne donne
//  qu'une valeur sur une hauswahl est REFUSÉ avec son motif, et l'appelant
//  doit donner le texte affiché. C'est un refus, pas une approximation :
//  deviner la valeur depuis le texte rendrait un choix faux sans le dire
//  ([[inconnu-montre-comme-un-fait]]).
//  Il ne sert pas non plus un `<select multiple>` : le composant lui-même
//  ne le remplace pas, et choisir « une » option dans une liste multiple
//  n'est pas le même geste. Il le dit au lieu de cliquer.
// ============================================================

/** Le texte d'un écran, en une ligne — la seule forme comparable. */
const n = (s) => String(s === undefined || s === null ? "" : s).replace(/\s+/g, " ").trim();

const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/** Une cible est un SÉLECTEUR CSS quand elle commence par `.`, `#` ou `[`, ou
 *  qu'elle porte un caractère de combinaison. Sinon c'est une ANCRE — et une
 *  ancre de la maison contient des POINTS (`wirtschaft.baustelle-wahl`), qu'un
 *  sélecteur lirait comme des classes ([[un-point-dans-une-ancre-se-lit-comme-une-classe]]). */
export function istSelektor(cible) {
  const s = String(cible || "");
  return /^[.#[]/.test(s) || /[\s>~+[\]():="]/.test(s);
}

/** Le sélecteur qui trouve l'élément d'une cible. Une ancre est cherchée sous
 *  les TROIS écritures que l'app emploie — `data-anker` (la forme de la
 *  maison), `data-testid` (ce que lisent les bancs) et `id` (les zones
 *  anciennes) — parce que ne reconnaître qu'une seule ferait lire une ancre
 *  bien posée comme une ancre absente. */
export function selektorVon(cible) {
  if (istSelektor(cible)) return String(cible);
  const a = String(cible).replace(/"/g, '\\"');
  return `[data-anker="${a}"],[data-testid="${a}"],#${CSS_id(a)}`;
}

/** Un `id` ne se cite pas comme un attribut : ses points et ses deux-points
 *  doivent être échappés, sinon `#a.b` se lit « id a, classe b ». */
function CSS_id(a) {
  return a.replace(/([.:#\][,()])/g, "\\$1");
}

// ------------------------------------------------------------
//  ① LA RECONNAISSANCE — quelle forme est cet élément, et par quel chemin
//     le retrouver au tour suivant.
// ------------------------------------------------------------

/** Lit la forme de la cible dans la page. Rend
 *  `{ ok, art, weg, blattWeg, blattWegArt, gesperrt, titel, text, optionen? , grund }`.
 *  `art` vaut `"nativ"`, `"hauswahl"`, ou `null` quand la cible n'est ni l'un
 *  ni l'autre. `weg` est un sélecteur qui retrouve l'élément au tour suivant. */
export async function wahlFinden(page, cible, opts = {}) {
  const sel = typeof cible === "object" && cible !== null ? null : selektorVon(cible);
  // `sichtbar` : par RANG, seules les listes qui ont une boîte comptent — les
  // sondes d'avant filtraient déjà `getBoundingClientRect().width > 0`, et un
  // rang qui compterait les listes repliées désignerait un autre champ. Par
  // ANCRE au contraire, rien n'est filtré : une liste nommée mais sans boîte
  // est un FAIT que le verdict doit dire, pas une raison de la manquer.
  const auftrag = typeof cible === "object" && cible !== null
    ? { innerhalb: cible.innerhalb || null, index: cible.index || 0, enthaelt: cible.enthaelt || null,
        sel: cible.sel ? selektorVon(cible.sel) : null,
        sichtbar: cible.sichtbar === undefined ? !cible.sel : !!cible.sichtbar }
    : { innerhalb: opts.innerhalb || null, index: opts.index || 0, enthaelt: null, sel,
        sichtbar: opts.sichtbar === undefined ? false : !!opts.sichtbar };
  const r = await page.evaluate((a) => {
    const nn = (s) => String(s === undefined || s === null ? "" : s).replace(/\s+/g, " ").trim();
    // Le chemin de retour d'un élément SANS ancre : depuis `body`, par rang de
    // même balise. Une porte de retour se vérifie avant de poser
    // ([[verifier-la-porte-de-retour-avant-de-poser]]) : le chemin construit
    // est relu tout de suite, et s'il ne ramène pas le même élément il est
    // déclaré faux au lieu d'être rendu.
    const pfad = (el) => {
      const bouts = [];
      let e = el;
      while (e && e !== document.body && e.parentElement) {
        const gleiche = [...e.parentElement.children].filter((x) => x.tagName === e.tagName);
        bouts.unshift(e.tagName.toLowerCase() + (gleiche.length > 1 ? `:nth-of-type(${gleiche.indexOf(e) + 1})` : ""));
        e = e.parentElement;
      }
      const p = "body > " + bouts.join(" > ");
      try { return document.querySelector(p) === el ? p : null; } catch { return null; }
    };
    const ankerWeg = (el) => {
      const esc = (v) => String(v).replace(/"/g, '\\"');
      for (const nom of ["data-anker", "data-testid"]) {
        const v = el.getAttribute(nom);
        if (v) {
          const w = `[${nom}="${esc(v)}"]`;
          try { if (document.querySelectorAll(w).length === 1) return w; } catch { /* sélecteur refusé */ }
        }
      }
      return pfad(el);
    };

    // LE CONTENEUR. Une chaîne est un sélecteur CSS. Mais beaucoup d'écrans
    // n'ont de nom nulle part : les sondes trouvaient leur section par le
    // TEXTE de son onglet (« le `section.sec` dont `.sec-n` dit 🎯 »), ce
    // qu'aucun sélecteur n'écrit. `{ sel, hat, textSel, text }` dit la même
    // chose, et la dit une seule fois pour toutes les sondes.
    let wurzel;
    if (!a.innerhalb) wurzel = document;
    else if (typeof a.innerhalb === "string") {
      try { wurzel = document.querySelector(a.innerhalb); }
      catch (e) { return { ok: false, art: null, grund: `le sélecteur de conteneur « ${a.innerhalb} » est refusé par le navigateur : ${String((e && e.message) || e).slice(0, 160)}` }; }
      if (!wurzel) return { ok: false, art: null, grund: `le conteneur ${a.innerhalb} est absent de la page` };
    } else {
      const w = a.innerhalb;
      let cand;
      try { cand = [...document.querySelectorAll(w.sel)]; }
      catch (e) { return { ok: false, art: null, grund: `le sélecteur de conteneur « ${w.sel} » est refusé par le navigateur : ${String((e && e.message) || e).slice(0, 160)}` }; }
      const alle = cand.length;
      if (w.hat) cand = cand.filter((x) => !!x.querySelector(w.hat));
      // `ohne` et `hatMind` : les cartes de l'app ne portent pas de nom, et
      // les sondes les distinguaient par ce qu'elles N'ONT PAS (la carte des
      // Konditionen est celle qui n'a aucun champ de date) ou par un NOMBRE
      // (celle qui porte au moins deux listes de choix). Ces deux formes
      // n'ont pas d'écriture CSS : elles sont dites ici, une fois.
      if (w.ohne) cand = cand.filter((x) => !x.querySelector(w.ohne));
      if (w.hatMind) cand = cand.filter((x) => x.querySelectorAll(w.hatMind.sel).length >= (w.hatMind.n || 1));
      const nachHat = cand.length;
      let gelesen = [];
      if (w.text) {
        const z = nn(w.text).toLowerCase();
        // `selbst` : c'est le TEXTE DU CONTENEUR LUI-MÊME qui le reconnaît
        // (un `<label>` « 🗂 Baustelle » autour de sa liste), et non celui
        // d'un enfant nommé.
        const lesen = (x) => (w.selbst ? nn(x.textContent) : nn((x.querySelector(w.textSel || ".sec-n") || {}).textContent));
        gelesen = cand.map((x) => lesen(x).slice(0, 80)).slice(0, 12);
        cand = cand.filter((x) => {
          const t = lesen(x).toLowerCase();
          return w.genau === false ? t.includes(z) : t === z;
        });
      }
      wurzel = cand[w.index || 0];
      // `innen` : le conteneur se RECONNAÎT à sa section, mais les listes
      // vivent dans un panneau à l'intérieur. Sans ce dernier pas, un rang
      // compterait les listes de toute la section.
      if (wurzel && w.innen) {
        const i2 = wurzel.querySelector(w.innen);
        if (!i2) return { ok: false, art: null, grund: `le conteneur ${w.sel}${w.text ? ` (« ${w.text} »)` : ""} a été trouvé mais ne contient pas ${w.innen}` };
        wurzel = i2;
      }
      if (!wurzel) {
        return { ok: false, art: null,
          grund: `aucun conteneur ${w.sel}${w.hat ? ` qui contienne ${w.hat}` : ""}${w.ohne ? ` et qui ne contienne PAS ${w.ohne}` : ""}${w.hatMind ? ` et qui porte au moins ${w.hatMind.n || 1} « ${w.hatMind.sel} »` : ""}${w.text ? ` et dont ${w.selbst ? "le texte" : (w.textSel || ".sec-n")} dise « ${w.text} »` : ""} : ${alle} candidat(s), ${nachHat} après le contenu${w.text ? `, textes lus : ${JSON.stringify(gelesen)}` : ""}` };
      }
    }

    // Le NOM du conteneur dans les motifs : un `{ sel, text }` écrit tel
    // quel rendrait « [object Object] », et un motif qui ne nomme pas son
    // conteneur n'aide personne à le retrouver.
    const wName = !a.innerhalb ? "" : (typeof a.innerhalb === "string" ? a.innerhalb
      : `${a.innerhalb.sel}${a.innerhalb.text ? ` (« ${a.innerhalb.text} »)` : ""}`);

    // Les candidats, dans l'ordre du DOM et sans distinction de forme : une
    // liste de choix est un `<select>` OU le bouton d'une JosanWahl. C'est ce
    // mélange qui rend un rang (`index`) comparable d'une forme à l'autre.
    let kandidaten;
    if (a.sel) {
      let direkt;
      // Un sélecteur refusé par le navigateur est un MOTIF, pas une exception
      // qui remonte sans nom : une ancre à caractère inattendu se lirait
      // sinon comme « introuvable ».
      try { direkt = [...wurzel.querySelectorAll(a.sel)]; }
      catch (e) { return { ok: false, art: null, grund: `le sélecteur « ${a.sel} » est refusé par le navigateur : ${String((e && e.message) || e).slice(0, 160)}` }; }
      // UN ELEMENT TROUVE N'EST PAS UNE LISTE DE CHOIX. La premiere version
      // rendait l'element lui-meme en dernier recours, et `beschreiben` le
      // decrivait alors comme une « hauswahl » : un `<input>` a ancre passait
      // pour une liste de la maison, et le geste cliquait un bouton qui
      // n'existe pas. Un element qui n'est ni l'un ni l'autre est donc
      // ECARTE, et le motif dit CE QU'IL EST.
      const verworfen = [];
      kandidaten = direkt.flatMap((e) => {
        if (e.tagName === "SELECT") return [e];
        if (e.classList.contains("jw-knopf")) return [e];
        const k = e.querySelector(".jw-knopf");
        if (k) return [k];
        const s = e.querySelector("select");
        if (s) return [s];
        verworfen.push(e.tagName.toLowerCase() + (e.className ? "." + String(e.className).slice(0, 30) : ""));
        return [];
      });
      if (kandidaten.length === 0) {
        return { ok: false, art: null,
          grund: verworfen.length
            ? `${a.sel}${wName ? ` dans ${wName}` : ""} existe mais n'est pas une liste de choix : ni <select>, ni JosanWahl (.jw-knopf) — lu : ${JSON.stringify(verworfen.slice(0, 6))}`
            : `aucun élément ${a.sel}${wName ? ` dans ${wName}` : ""} dans la page` };
      }
    } else {
      kandidaten = [...wurzel.querySelectorAll("select, .jw-knopf")];
      if (kandidaten.length === 0) {
        return { ok: false, art: null, grund: `aucune liste de choix (ni <select> ni .jw-knopf)${wName ? ` dans ${wName}` : " dans la page"}` };
      }
    }
    const rohe = kandidaten.length;
    if (a.sichtbar) {
      kandidaten = kandidaten.filter((e) => e.getBoundingClientRect().width > 0);
      if (kandidaten.length === 0) {
        return { ok: false, art: null, grund: `les ${rohe} liste(s) de choix${wName ? ` de ${wName}` : ""} existent dans le DOM mais AUCUNE n'a de boîte (largeur 0) : elles sont repliées ou masquées, ce n'est pas une absence` };
      }
    }

    const beschreiben = (el) => {
      if (el.tagName === "SELECT") {
        return {
          art: "nativ", mehrfach: !!el.multiple, gruppen: el.querySelectorAll("optgroup").length,
          text: nn(el.options[el.selectedIndex] ? el.options[el.selectedIndex].textContent : ""),
          wert: el.value === undefined ? null : String(el.value),
          gesperrt: !!el.disabled, titel: nn(el.getAttribute("title")),
          optionen: [...el.options].map((o) => ({ wert: String(o.value), text: nn(o.textContent), gesperrt: !!o.disabled })),
        };
      }
      if (!el.classList.contains("jw-knopf")) {
        return { art: null, mehrfach: false, gruppen: 0, text: nn(el.textContent).slice(0, 80),
          wert: null, gesperrt: !!el.disabled, titel: nn(el.getAttribute("title")), optionen: null };
      }
      const w = el.querySelector(".jw-wert");
      return {
        art: "hauswahl", mehrfach: false, gruppen: 0,
        text: nn(w ? w.textContent : el.textContent).replace(/\s*▾$/, ""),
        wert: null, leer: !!(w && w.classList.contains("jw-leer")),
        gesperrt: !!el.disabled, titel: nn(el.getAttribute("title")),
        offen: el.getAttribute("aria-expanded") === "true",
        steuert: el.getAttribute("aria-controls") || null,
        optionen: null,
      };
    };

    // `enthaelt` : la liste dont une option (natif) ou le libellé du bouton
    // (hauswahl, feuille fermée) porte ce texte. Sur une hauswahl fermée, les
    // options n'existent pas : seule la ligne affichée est lisible, et le
    // verdict dit par QUOI la liste a été reconnue.
    let gewaehlt = null, erkanntDurch = a.enthaelt ? null : "rang";
    if (a.enthaelt) {
      const z = nn(a.enthaelt).toLowerCase();
      for (const el of kandidaten) {
        const d = beschreiben(el);
        if (d.art === "nativ" && d.optionen.some((o) => o.text.toLowerCase().includes(z))) { gewaehlt = el; erkanntDurch = "option-nativ"; break; }
        if (d.art === "hauswahl" && d.text.toLowerCase().includes(z)) { gewaehlt = el; erkanntDurch = "ligne-affichee"; break; }
      }
      if (!gewaehlt) {
        return { ok: false, art: null, erkanntDurch: null,
          grund: `aucune liste de choix ne porte « ${a.enthaelt} »${wName ? ` dans ${wName}` : ""} — ${kandidaten.length} candidate(s) lue(s) : ${JSON.stringify(kandidaten.map((e) => beschreiben(e).text).slice(0, 12))}`,
          kandidaten: kandidaten.length };
      }
    } else {
      gewaehlt = kandidaten[a.index];
      if (!gewaehlt) {
        return { ok: false, art: null, erkanntDurch: null,
          grund: `la liste de choix n° ${a.index} n'existe pas : ${kandidaten.length} candidate(s)${a.sichtbar && rohe !== kandidaten.length ? ` visible(s) sur ${rohe} dans le DOM` : ""}${wName ? ` dans ${wName}` : ""}`,
          kandidaten: kandidaten.length };
      }
    }

    const d = beschreiben(gewaehlt);
    if (!d.art) {
      return { ok: false, art: null, erkanntDurch,
        grund: `l'élément visé est un <${gewaehlt.tagName.toLowerCase()}> : ni un <select>, ni le bouton d'une JosanWahl (.jw-knopf). Texte lu : « ${d.text} »` };
    }
    const weg = ankerWeg(gewaehlt);
    if (!weg) {
      return { ok: false, art: d.art, erkanntDurch,
        grund: `la liste de choix a été trouvée (${d.art}) mais aucun chemin de retour ne la retrouve : ni data-anker, ni data-testid, ni un chemin de rang vérifiable` };
    }
    // La feuille se cherche par l'ancre du bouton, puis par `aria-controls`,
    // puis en dernier recours par `.jw-blatt` — et la voie est NOMMÉE.
    let blattWeg = null, blattWegArt = null;
    if (d.art === "hauswahl") {
      const anker = gewaehlt.getAttribute("data-anker");
      if (anker) { blattWeg = `[data-anker="${String(anker + ".blatt").replace(/"/g, '\\"')}"]`; blattWegArt = "anker"; }
      // `aria-controls` n'existe PAS tant que la feuille est fermée : le
      // composant ne le pose qu'à l'ouverture (JosanWahl.jsx, `aria-controls={offen ? blattId : undefined}`).
      // Il se relit donc APRÈS le clic, dans `waehlen` — ici, seule l'ancre
      // peut déjà nommer la feuille.
      else if (d.steuert) { blattWeg = "#" + String(d.steuert).replace(/([.:#\][,()])/g, "\\$1"); blattWegArt = "aria-controls"; }
      else { blattWeg = ".jw-blatt"; blattWegArt = "noch-unbenannt"; }
    }
    return { ok: true, ...d, weg, blattWeg, blattWegArt, erkanntDurch, kandidaten: kandidaten.length, rohe };
  }, auftrag);
  return r;
}

// ------------------------------------------------------------
//  ② LA LECTURE — ce que la liste AFFICHE, sous les deux formes.
// ------------------------------------------------------------

/** Rend `{ ok, art, text, wert, leer, gesperrt, grund }`. `text` est ce que
 *  l'écran MONTRE (l'option choisie d'un `<select>`, la ligne du bouton d'une
 *  JosanWahl) ; `wert` n'existe que sur un natif, et vaut `null` sur une
 *  hauswahl — un `null` qui DIT qu'il est inconnu, pas un zéro
 *  ([[une-source-absente-et-un-zero-disent-deux-choses]]). */
export async function lireWahl(page, cible, opts = {}) {
  const f = await wahlFinden(page, cible, opts);
  if (!f.ok) return { ok: false, art: f.art || null, text: null, wert: null, grund: f.grund };
  return {
    ok: true, art: f.art, text: f.text,
    wert: f.art === "nativ" ? f.wert : null,
    leer: f.art === "nativ" ? !f.wert : !!f.leer,
    gesperrt: !!f.gesperrt, titel: f.titel || "",
    optionen: f.art === "nativ" ? f.optionen : null,
    weg: f.weg, erkanntDurch: f.erkanntDurch,
    grund: null,
  };
}

// ------------------------------------------------------------
//  ③ LE CHOIX — le geste, de la forme que l'élément a.
// ------------------------------------------------------------

/** REFERME LA FEUILLE PAR SON BOUTON, jamais par Échap.
 *
 *  AUDIT DU 09.10.2026 (lot 9). La première écriture refermait par
 *  `page.keyboard.press("Escape")`. Or JosanWahl n'écoute Échap que sur le
 *  bouton et sur la feuille (`onKeyDown={taste}`, JosanWahl.jsx l.212 et
 *  l.235), et le bouton n'a JAMAIS le focus ici : il est ouvert par
 *  `element.click()` depuis la page, qui ne déplace pas le focus. La touche
 *  partait donc vers `document.body`, la feuille restait ouverte, et le geste
 *  suivant ramassait une feuille d'une autre liste ; pire, un écouteur Échap
 *  posé sur le document par une boîte modale aurait refermé la BOÎTE.
 *  Le composant referme sur un second clic du bouton (`basculer`, l.170) :
 *  c'est ce geste qui est joué, seulement si le bouton se dit ouvert, puis
 *  relu. Rend `{ zu, grund }` ; `zu` faux dit qu'elle est restée ouverte. */
export async function blattZu(page, weg, { ms = 1500 } = {}) {
  const t0 = Date.now();
  let geklickt = false;
  for (;;) {
    const r = await page.evaluate((w, schon) => {
      const k = document.querySelector(w);
      if (!k) return { zu: true, weg: true };
      const offen = k.getAttribute("aria-expanded") === "true";
      if (offen && !schon) { k.click(); return { zu: false, geklickt: true }; }
      return { zu: !offen };
    }, weg, geklickt);
    if (r.geklickt) geklickt = true;
    if (r.zu) return { zu: true, grund: null };
    if (Date.now() - t0 > ms) {
      return { zu: false, grund: `la feuille de ${weg} est restée ouverte ${Math.round((Date.now() - t0) / 100) / 10} s après le second clic sur son bouton` };
    }
    await schlaf(100);
  }
}

/** Le rang de l'option qui correspond à `texte`, et le NIVEAU de la
 *  correspondance. Les niveaux vont du strict au large, et celui qui a servi
 *  est rendu : un « contient » qui se lirait comme un « égale » cacherait un
 *  choix voisin pris pour le bon. */
export function treffer(optionen, texte, art) {
  if (typeof texte === "number") {
    return optionen[texte] ? { i: texte, niveau: "rang" } : { i: -1, niveau: null };
  }
  // UNE LISTE DE FRAGMENTS : l'option doit porter TOUS les fragments. Deux
  // Kästen du mode Manuell portent le même titre (un par homme) et seul celui
  // qui tient déjà la facture ajoute « · Nr. 7 » ; un seul fragment en
  // désignerait un au hasard.
  if (Array.isArray(texte)) {
    if (texte.length === 0) return { i: -1, niveau: null };
    const z = texte.map((x) => n(x).toLowerCase());
    const i = optionen.findIndex((o) => z.every((t) => n(o.text).toLowerCase().includes(t)));
    return i >= 0 ? { i, niveau: "enthalten-alle" } : { i: -1, niveau: null };
  }
  if (texte && typeof texte === "object") {
    if (art === "nativ" && texte.wert !== undefined && texte.wert !== null) {
      const i = optionen.findIndex((o) => String(o.wert) === String(texte.wert));
      if (i >= 0) return { i, niveau: "wert" };
    }
    if (texte.text) return treffer(optionen, texte.text, art);
    return { i: -1, niveau: null };
  }
  const z = n(texte);
  let i = optionen.findIndex((o) => n(o.text) === z);
  if (i >= 0) return { i, niveau: "genau" };
  if (art === "nativ") {
    i = optionen.findIndex((o) => String(o.wert) === z);
    if (i >= 0) return { i, niveau: "wert" };
  }
  const kz = z.toLowerCase();
  i = optionen.findIndex((o) => n(o.text).toLowerCase() === kz);
  if (i >= 0) return { i, niveau: "gleich-ohne-schrift" };
  // UN PICTOGRAMME DE TÊTE N'EST PAS UN NOM (leçon payée le 17.09 sur
  // `UnterkunftVertraege` : `<option>🏠 {u.name}</option>` ne s'égalait pas au
  // nom du cahier, et le refus disait « absente » pour une option présente —
  // [[un-format-qui-ne-colle-pas-se-lit-comme-une-absence]]). C'est toujours
  // une ÉGALITÉ ENTIÈRE : un homonyme n'y passe pas.
  // Aux DEUX bouts : la liste des Büro-Konditionen ecrit « {nom} ⚙ » quand
  // l homme porte deja une condition (BueroTab.jsx l.491), et le nom du
  // cahier n a pas cette roue. C est toujours une EGALITE ENTIERE du nom.
  const ohne = (x) => n(x).toLowerCase().replace(/^[^\p{L}\p{N}]+/u, "").replace(/[^\p{L}\p{N})\].]+$/u, "").trim();
  const oz = ohne(z);
  if (oz) {
    i = optionen.findIndex((o) => ohne(o.text) === oz);
    if (i >= 0) return { i, niveau: "ohne-zeichen" };
  }
  i = optionen.findIndex((o) => n(o.text).toLowerCase().includes(kz));
  if (i >= 0) return { i, niveau: "enthalten" };
  return { i: -1, niveau: null };
}

/** LE GESTE. `cible` est une ancre, un sélecteur CSS, ou
 *  `{ innerhalb, index }` / `{ innerhalb, enthaelt }` / `{ sel, index }` pour
 *  les 215 JosanWahl de l'app qui ne portent aucune ancre.
 *  `texte` est le texte AFFICHÉ de l'option, son rang (`number`), ou
 *  `{ wert, text }` quand l'appelant connaît la valeur d'un natif.
 *  `opts.ms` règle l'attente de la feuille (3 500 ms par défaut) ;
 *  `opts.genau` refuse les niveaux LARGES (« contient ») : un geste qui doit
 *  désigner UNE option nommée ne se laisse pas servir un homonyme plus long.
 *
 *  Rend `{ ok, art, grund, text, wert, treffer, weg, blattWegArt, optionen }`.
 *  `grund` est toujours rempli quand `ok` est faux, et `art` dit à quelle
 *  FORME le geste a parlé. */
export async function waehlen(page, o, cible, texte, opts = {}) {
  const ms = opts.ms === undefined ? 3500 : opts.ms;
  const marke = opts.marke || (typeof cible === "string" ? cible : JSON.stringify(cible));
  const sagen = (r) => {
    if (o && typeof o.mesure === "function") {
      o.mesure(`hauswahl_${String(marke).toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
        { ok: r.ok, art: r.art || null, treffer: r.treffer || null, text: r.text || null, grund: r.grund || null, blattWeg: r.blattWegArt || null });
    }
    return r;
  };

  // Les niveaux que `opts.genau` refuse : ceux qui élisent une option dont le
  // libellé CONTIENT ce qu'on a demandé, sans lui être égal.
  const zuWeit = (niveau) => !!opts.genau && (niveau === "enthalten" || niveau === "enthalten-alle");

  const f = await wahlFinden(page, cible, opts);
  if (!f.ok) return sagen({ ok: false, art: f.art || null, grund: f.grund, text: null, wert: null, treffer: null });
  if (f.gesperrt) {
    return sagen({ ok: false, art: f.art, weg: f.weg, text: f.text, wert: f.wert || null, treffer: null,
      grund: `la liste de choix (${f.art}, ${f.weg}) est DÉSACTIVÉE — title « ${f.titel || ""} » ; aucun clic n'a été fait` });
  }
  if (f.art === "nativ" && f.mehrfach) {
    return sagen({ ok: false, art: "nativ", weg: f.weg, text: f.text, wert: f.wert, treffer: null,
      grund: `${f.weg} est un <select multiple> : choisir « une » option n'y est pas le même geste, et la JosanWahl ne le remplace pas (JosanWahl.jsx, « ce qu'il ne fait pas »)` });
  }

  // ---- la forme NATIVE : la valeur se pose par le setter du prototype, pour
  //      que React voie l'événement (c'est le geste de toujours, inchangé).
  if (f.art === "nativ") {
    const t = treffer(f.optionen, texte, "nativ");
    if (t.i >= 0 && zuWeit(t.niveau)) {
      return sagen({ ok: false, art: "nativ", weg: f.weg, treffer: null, text: null, wert: null,
        grund: `l'appel exige une égalité (opts.genau) et « ${typeof texte === "object" ? JSON.stringify(texte) : texte} » ne correspond à « ${f.optionen[t.i].text} » que par inclusion : aucun choix n'a été posé` });
    }
    if (t.i < 0) {
      return sagen({ ok: false, art: "nativ", weg: f.weg, treffer: null, text: null, wert: null,
        grund: `option « ${typeof texte === "object" ? JSON.stringify(texte) : texte} » absente du <select> ${f.weg} — options vues : ${JSON.stringify(f.optionen.map((x) => x.text).slice(0, 20))}` });
    }
    if (f.optionen[t.i].gesperrt) {
      return sagen({ ok: false, art: "nativ", weg: f.weg, treffer: t.niveau, text: f.optionen[t.i].text, wert: f.optionen[t.i].wert,
        grund: `l'option « ${f.optionen[t.i].text} » du <select> ${f.weg} est désactivée` });
    }
    const r = await page.evaluate((w, i) => {
      const el = document.querySelector(w);
      if (!el || el.tagName !== "SELECT") return { ok: false, grund: `${w} n'est plus un <select> entre la lecture et le geste` };
      const opt = el.options[i];
      if (!opt) return { ok: false, grund: `l'option n° ${i} a disparu de ${w} entre la lecture et le geste` };
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
      setter.call(el, opt.value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, text: (opt.textContent || "").replace(/\s+/g, " ").trim(), wert: String(opt.value), gelesen: String(el.value) };
    }, f.weg, t.i);
    if (!r.ok) return sagen({ ok: false, art: "nativ", weg: f.weg, treffer: t.niveau, text: null, wert: null, grund: r.grund });
    if (r.gelesen !== r.wert) {
      return sagen({ ok: false, art: "nativ", weg: f.weg, treffer: t.niveau, text: r.text, wert: r.wert,
        grund: `le <select> ${f.weg} a refusé la valeur : posée « ${r.wert} », relue « ${r.gelesen} » (un gestionnaire l'a remise)` });
    }
    return sagen({ ok: true, art: "nativ", weg: f.weg, treffer: t.niveau, text: r.text, wert: r.wert, grund: null });
  }

  // ---- la forme DE LA MAISON : ouvrir, attendre la feuille PAR SON ANCRE,
  //      cliquer la ligne, et VÉRIFIER que le bouton affiche le choix.
  const auf = await page.evaluate((w) => {
    const k = document.querySelector(w);
    if (!k) return { ok: false, grund: `le bouton ${w} a disparu entre la lecture et le geste` };
    if (k.getAttribute("aria-expanded") === "true") return { ok: true, schon: true };
    k.scrollIntoView({ block: "center", behavior: "instant" });
    k.click();
    return { ok: true, schon: false };
  }, f.weg);
  if (!auf.ok) return sagen({ ok: false, art: "hauswahl", weg: f.weg, treffer: null, text: null, wert: null, grund: auf.grund });

  // LA FEUILLE SE NOMME MAINTENANT. Sans ancre, `wahlFinden` ne pouvait que
  // dire `.jw-blatt` ; le bouton OUVERT, lui, nomme sa feuille par
  // `aria-controls`. On relit donc cet attribut avant de chercher, pour ne
  // pas ramasser la feuille d'une autre liste restée ouverte.
  let blattWeg = f.blattWeg, blattWegArt = f.blattWegArt;
  if (blattWegArt !== "anker") {
    const id = await page.evaluate((w) => {
      const k = document.querySelector(w);
      return k ? k.getAttribute("aria-controls") : null;
    }, f.weg);
    if (id) { blattWeg = "#" + String(id).replace(/([.:#\][,()])/g, "\\$1"); blattWegArt = "aria-controls"; }
  }

  // La feuille est ATTENDUE, pas supposée : un sommeil fixe rend vrai un jour
  // et faux le jour où la machine est chargée ([[le-chargement-se-paie-avant-la-montre]]).
  const t0 = Date.now();
  let blatt = null;
  for (;;) {
    blatt = await page.evaluate((b) => {
      const f2 = document.querySelector(b);
      if (!f2) return null;
      const zeilen = [...f2.querySelectorAll('[role="option"]')];
      return {
        zeilen: zeilen.length,
        leer: !!f2.querySelector(".jw-leer-text"),
        optionen: zeilen.map((z) => ({
          wert: null,
          text: (z.querySelector(".jw-zeile-t") || z).textContent.replace(/\s+/g, " ").trim(),
          gesperrt: !!z.disabled,
        })),
      };
    }, blattWeg);
    if (blatt && (blatt.zeilen > 0 || blatt.leer)) break;
    if (Date.now() - t0 > ms) break;
    if (o && typeof o.attendre === "function") await o.attendre(120); else await schlaf(120);
  }
  const s = Math.round((Date.now() - t0) / 100) / 10;
  if (!blatt) {
    return sagen({ ok: false, art: "hauswahl", weg: f.weg, blattWegArt: blattWegArt, treffer: null, text: null, wert: null,
      grund: `la feuille ${blattWeg} (voie « ${blattWegArt} ») n'est pas apparue en ${s} s après le clic sur ${f.weg} — le bouton dit aria-expanded="${auf.schon ? "true (déjà ouverte)" : "?"}"` });
  }
  if (blatt.zeilen === 0) {
    await blattZu(page, f.weg).catch(() => null);
    return sagen({ ok: false, art: "hauswahl", weg: f.weg, blattWegArt: blattWegArt, treffer: null, text: null, wert: null, optionen: [],
      grund: `la feuille de ${f.weg} est ouverte et VIDE (« Nichts zur Auswahl. ») : l'écran ne propose rien, ce n'est pas une option manquante` });
  }

  const t = treffer(blatt.optionen, texte, "hauswahl");
  if (t.i >= 0 && zuWeit(t.niveau)) {
    await blattZu(page, f.weg).catch(() => null);
    return sagen({ ok: false, art: "hauswahl", weg: f.weg, blattWegArt: blattWegArt, treffer: null, text: null, wert: null,
      optionen: blatt.optionen.map((x) => x.text),
      grund: `l'appel exige une égalité (opts.genau) et « ${typeof texte === "object" ? JSON.stringify(texte) : texte} » ne correspond à « ${blatt.optionen[t.i].text} » que par inclusion : la feuille a été refermée sans rien choisir` });
  }
  if (t.i < 0) {
    await blattZu(page, f.weg).catch(() => null);
    const quoi = typeof texte === "object" && texte !== null && texte.wert !== undefined && !texte.text
      ? `la valeur « ${texte.wert} » ne se cherche PAS dans une JosanWahl : la valeur d'une option n'existe pas dans le DOM de la feuille (JosanWahl la garde dans son état React). Donne le texte affiché`
      : `option « ${typeof texte === "object" ? JSON.stringify(texte) : texte} » absente de la feuille de ${f.weg}`;
    return sagen({ ok: false, art: "hauswahl", weg: f.weg, blattWegArt: blattWegArt, treffer: null, text: null, wert: null,
      optionen: blatt.optionen.map((x) => x.text),
      grund: `${quoi} — options vues (${blatt.zeilen}) : ${JSON.stringify(blatt.optionen.map((x) => x.text).slice(0, 20))}` });
  }
  if (blatt.optionen[t.i].gesperrt) {
    await blattZu(page, f.weg).catch(() => null);
    return sagen({ ok: false, art: "hauswahl", weg: f.weg, blattWegArt: blattWegArt, treffer: t.niveau, text: blatt.optionen[t.i].text, wert: null,
      grund: `l'option « ${blatt.optionen[t.i].text} » de ${f.weg} est gesperrt : la feuille la montre et la refuse` });
  }

  const klick = await page.evaluate((b, i) => {
    const f2 = document.querySelector(b);
    if (!f2) return { ok: false, grund: "la feuille a disparu entre la lecture des options et le clic" };
    const z = [...f2.querySelectorAll('[role="option"]')][i];
    if (!z) return { ok: false, grund: `la ligne n° ${i} a disparu de la feuille entre la lecture et le clic` };
    const q = z.getBoundingClientRect();
    if (q.width < 1 || q.height < 1) return { ok: false, grund: `la ligne « ${(z.textContent || "").trim()}` + `» n'a pas de boîte (${Math.round(q.width)}×${Math.round(q.height)}) : elle est dans le DOM sans être à l'écran` };
    // Le point du milieu doit RENDRE la ligne : une feuille coupée par un
    // ancêtre à overflow caché était justement le défaut de la clause 511,
    // et un clic à cet endroit tombait sur `.content`
    // ([[clic-sur-l-emballage]]).
    const au = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
    if (!au || !(au === z || z.contains(au) || au.contains(z))) {
      return { ok: false, boite: { x: Math.round(q.left), y: Math.round(q.top), w: Math.round(q.width), h: Math.round(q.height) },
        grund: `le point central de la ligne « ${(z.textContent || "").trim()} » rend ${au ? au.tagName + "." + String(au.className || "").slice(0, 40) : "null"} : la feuille est recouverte ou coupée` };
    }
    const text = ((z.querySelector(".jw-zeile-t") || z).textContent || "").replace(/\s+/g, " ").trim();
    z.click();
    return { ok: true, text };
  }, blattWeg, t.i);
  if (!klick.ok) {
    await blattZu(page, f.weg).catch(() => null);
    return sagen({ ok: false, art: "hauswahl", weg: f.weg, blattWegArt: blattWegArt, treffer: t.niveau, text: null, wert: null, boite: klick.boite || null, grund: klick.grund });
  }

  // LE CHOIX SE RELIT. Un clic qui part n'est pas un choix qui tient : le
  // bouton doit MONTRER la ligne choisie, et la feuille doit s'être refermée.
  const t1 = Date.now();
  let nachher = null;
  for (;;) {
    nachher = await page.evaluate((w, b) => {
      const k = document.querySelector(w);
      if (!k) return { weg: true };
      const el = k.querySelector(".jw-wert");
      return {
        text: ((el || k).textContent || "").replace(/\s+/g, " ").trim().replace(/\s*▾$/, ""),
        offen: k.getAttribute("aria-expanded") === "true",
        blatt: !!document.querySelector(b),
      };
    }, f.weg, blattWeg);
    if (nachher && !nachher.weg && !nachher.offen && n(nachher.text) === n(klick.text)) break;
    if (Date.now() - t1 > ms) break;
    if (o && typeof o.attendre === "function") await o.attendre(120); else await schlaf(120);
  }
  if (!nachher || nachher.weg) {
    return sagen({ ok: false, art: "hauswahl", weg: f.weg, blattWegArt: blattWegArt, treffer: t.niveau, text: klick.text, wert: null,
      grund: `le bouton ${f.weg} a disparu après le clic sur « ${klick.text} » : impossible de relire ce qui a été choisi` });
  }
  if (n(nachher.text) !== n(klick.text)) {
    return sagen({ ok: false, art: "hauswahl", weg: f.weg, blattWegArt: blattWegArt, treffer: t.niveau, text: nachher.text, gewollt: klick.text, wert: null,
      grund: `« ${klick.text} » a été cliqué mais ${f.weg} affiche « ${nachher.text} » : le choix n'a pas tenu (un gestionnaire l'a remis, ou la ligne n'était pas celle qu'elle montrait)` });
  }
  return sagen({ ok: true, art: "hauswahl", weg: f.weg, blattWegArt: blattWegArt, treffer: t.niveau,
    text: nachher.text, wert: null, blatt_offen: !!nachher.offen, s, grund: null });
}

/** Les options d'une liste, sous les deux formes. Sur une hauswahl, la feuille
 *  est ouverte puis REFERMÉE : la sonde ne change pas le monde qu'elle lit
 *  ([[sonde-efface-sa-propre-preuve]] — ici, l'inverse : elle le remet).
 *  Rend `{ ok, art, optionen, grund }` ; `optionen[i].wert` vaut `null` sur
 *  une hauswahl, parce que la valeur n'y est pas lisible. */
export async function wahlOptionenLesen(page, cible, opts = {}) {
  const f = await wahlFinden(page, cible, opts);
  if (!f.ok) return { ok: false, art: f.art || null, optionen: null, grund: f.grund };
  if (f.art === "nativ") return { ok: true, art: "nativ", optionen: f.optionen, weg: f.weg, grund: null };
  const ms = opts.ms === undefined ? 3500 : opts.ms;
  const auf = await page.evaluate((w) => {
    const k = document.querySelector(w);
    if (!k) return { ok: false, grund: `le bouton ${w} a disparu entre la lecture et l'ouverture` };
    if (k.disabled) return { ok: false, grund: `le bouton ${w} est désactivé — title « ${k.getAttribute("title") || ""} »` };
    if (k.getAttribute("aria-expanded") !== "true") { k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); }
    return { ok: true };
  }, f.weg);
  if (!auf.ok) return { ok: false, art: "hauswahl", optionen: null, weg: f.weg, grund: auf.grund };
  // La feuille OUVERTE se nomme par `aria-controls` quand le bouton n'a pas
  // d'ancre : le composant ne pose cet attribut qu'à l'ouverture.
  let bWeg = f.blattWeg, bArt = f.blattWegArt;
  if (bArt !== "anker") {
    const id = await page.evaluate((w) => {
      const k = document.querySelector(w);
      return k ? k.getAttribute("aria-controls") : null;
    }, f.weg);
    if (id) { bWeg = "#" + String(id).replace(/([.:#\][,()])/g, "\\$1"); bArt = "aria-controls"; }
  }
  const t0 = Date.now();
  let blatt = null;
  for (;;) {
    blatt = await page.evaluate((b) => {
      const f2 = document.querySelector(b);
      if (!f2) return null;
      const z = [...f2.querySelectorAll('[role="option"]')];
      return { leer: !!f2.querySelector(".jw-leer-text"),
        optionen: z.map((x) => ({ wert: null, text: ((x.querySelector(".jw-zeile-t") || x).textContent || "").replace(/\s+/g, " ").trim(), gesperrt: !!x.disabled })) };
    }, bWeg);
    if (blatt && (blatt.optionen.length > 0 || blatt.leer)) break;
    if (Date.now() - t0 > ms) break;
    await schlaf(120);
  }
  const zu = await blattZu(page, f.weg).catch((e) => ({ zu: false, grund: String((e && e.message) || e).slice(0, 160) }));
  if (!blatt) {
    return { ok: false, art: "hauswahl", optionen: null, weg: f.weg, blattWegArt: bArt,
      grund: `la feuille ${bWeg} (voie « ${bArt} ») n'est pas apparue en ${Math.round((Date.now() - t0) / 100) / 10} s après le clic sur ${f.weg}` };
  }
  // `blattOffen` : une feuille restée ouverte est un FAIT que l'appelant doit
  // pouvoir lire ; la lecture des options, elle, reste juste.
  return { ok: true, art: "hauswahl", optionen: blatt.optionen, weg: f.weg, blattWegArt: bArt, grund: null,
    ...(zu.zu ? {} : { blattOffen: true, blattGrund: zu.grund }) };
}

// ------------------------------------------------------------
//  ④ LA LISTE QUE QUINZE SONDES PARTAGENT : LE SÉLECTEUR DE SEMAINE.
//
//  POURQUOI ELLE EST ICI. `.wp select` est écrit 45 fois dans 15 sondes
//  (be/einsatzleiter-2, be/lnb-1, be/lnb-3, be/material-1, be/material-2,
//  be/mitarbeiter-1, be/statistiker-3, _rz-el-gemeinsam, _vt2609-leser,
//  rz-frei-einsatzleiter, vt2609-vier-schirme, et quatre sondes d'anciens
//  laufs). Depuis le 08.10 c'est une JosanWahl (src/legacy/App.jsx l.3339),
//  et les 45 écritures cherchent une balise qui n'existe plus. Quinze
//  réparations à la main seraient quinze occasions d'en écrire une de
//  travers ; la loi est donc écrite UNE fois, ici, et chaque sonde l'appelle.
//
//  LE RANG EST LA VALEUR, ET C'EST UNE CHANCE. Les options de ce sélecteur
//  portent `value={i}` — l'indice de la semaine dans `data.weeks`. Le rang
//  dans la feuille est donc le MÊME nombre que l'ancienne valeur, et une
//  sonde qui raisonnait sur `op.wert` raisonne sur `op.i` sans changer un
//  calcul. C'est vrai ici et nulle part ailleurs : cela se dit, au lieu de
//  se supposer.
// ------------------------------------------------------------

/** La cible du sélecteur de semaine : la barre `.wp` et sa seule liste. Son
 *  `aria-label` passe par `tt()` (« Woche wählen ») et ne se cherche donc
 *  jamais par son mot ([[un-mot-se-verifie-chez-celui-qui-le-lit]]). */
export const WOCHE_WAHL = { innerhalb: ".wp", index: 0 };

/** Le sélecteur de semaine, tel que l'écran le rend. Rend
 *  `{ da, art, gewaehlt, aktuell, optionen: [{ i, wert, text }], grund }`.
 *  `gewaehlt` est le RANG de la semaine affichée (ce que les sondes
 *  appelaient `selectedIndex`), et `wert` vaut null sur une hauswahl. */
export async function wocheLesen(page) {
  const lu = await lireWahl(page, WOCHE_WAHL);
  if (!lu.ok) return { da: false, art: lu.art || null, grund: lu.grund };
  const alle = await wahlOptionenLesen(page, WOCHE_WAHL);
  if (!alle.ok) return { da: false, art: lu.art, grund: alle.grund };
  const optionen = alle.optionen.map((o, i) => ({ i, wert: o.wert, text: o.text }));
  const gewaehlt = optionen.findIndex((o) => o.text === lu.text);
  return { da: true, art: lu.art, aktuell: lu.text,
    gewaehlt: gewaehlt >= 0 ? gewaehlt : null, optionen, grund: null };
}

/** Pose la semaine par son RANG (ou par son libellé exact). Rend
 *  `{ ok, art, woche, grund }`. Le rang vaut sous les deux formes ; la valeur
 *  ne vaudrait que sur un natif. */
export async function wocheSetzen(page, ziel) {
  const r = await waehlen(page, null, WOCHE_WAHL, ziel);
  if (!r.ok) {
    return { ok: false, art: r.art || null,
      grund: `le sélecteur de semaine (.wp) n'a pas pris « ${typeof ziel === "object" ? JSON.stringify(ziel) : ziel} » : ${r.grund}` };
  }
  return { ok: true, art: r.art, woche: r.text, grund: null };
}

// ------------------------------------------------------------
//  ⑤ LE MOIS, QUAND SA VALEUR N'EST PLUS LISIBLE.
//
//  LE DÉFAUT MESURÉ. `vt2609-buero-monat` est la seconde recette que le 08.10
//  au soir a vue tomber. Son sélecteur de mois (NachweisTab.jsx l.302) rend
//  `<option value={m}>{monthLabel(m)}</option>` : la VALEUR est la clef
//  « 2026-09 », le LIBELLÉ est « September 2026 ». La sonde posait la valeur ;
//  depuis la clause 459, la feuille de la maison ne porte que des libellés, et
//  la valeur n'existe plus dans le DOM.
//
//  CE N'EST PAS UNE DETTE ICI, ET C'EST POURQUOI CE BLOC EXISTE. Le libellé
//  n'est pas un mot traduit à la main : il est CALCULÉ, et la formule est
//  écrite chez son producteur (src/lib/dates.js l.196-199) —
//  `new Date(annee, mois - 1, 1).toLocaleDateString(activeLocale(),
//  { month: "long", year: "numeric" })`. La sonde peut donc le recalculer,
//  elle-même, pour les SIX langues de la maison (src/i18n.js l.2828), et
//  chercher l'ÉGALITÉ. Aucune devinette : la même fonction, les mêmes
//  données, et l'égalité vérifiée sur ce que l'écran montre
//  ([[lire-la-forme-chez-son-producteur]]).
//
//  LES SIX LANGUES SONT ESSAYÉES, pas seulement celle qu'on croit : un compte
//  de la campagne peut rendre une autre langue (Wortlaut n°208), et une sonde
//  qui n'essaierait que l'allemand rougirait sur un écran parfait
//  ([[un-mot-se-verifie-chez-celui-qui-le-lit]]).
// ------------------------------------------------------------

/** Les locales de la maison, recopiées de src/i18n.js l.2828. Le banc les
 *  COMPARE à cette source : une septième langue ajoutée à l'app sans l'être
 *  ici rendrait cette liste muette au lieu de fausse. */
export const JOSAN_LOCALES = ["de-DE", "fr-FR", "en-GB", "tr-TR", "pl-PL", "ro-RO"];

/** Les écritures possibles du libellé d'un mois « AAAA-MM », une par langue de
 *  la maison, par la MÊME formule que `monthLabel` (src/lib/dates.js l.199).
 *  Rend `[]` quand la clef n'est pas un mois — un format qui ne colle pas se
 *  dit, il ne se maquille pas. */
export function monatMarken(monatKey) {
  const m = /^(\d{4})-(\d{1,2})$/.exec(String(monatKey === undefined || monatKey === null ? "" : monatKey).trim());
  if (!m) return [];
  const mo = Number(m[2]);
  if (mo < 1 || mo > 12) return [];
  const d = new Date(Number(m[1]), mo - 1, 1);
  const aus = [];
  for (const loc of JOSAN_LOCALES) {
    try {
      const t = n(d.toLocaleDateString(loc, { month: "long", year: "numeric" }));
      if (t && !aus.includes(t)) aus.push(t);
    } catch { /* une locale absente de cet ICU ne fait pas échouer les autres */ }
  }
  return aus;
}

/** Choisit le mois `monatKey` dans la liste `cible`. Sur un `<select>` natif
 *  c'est la VALEUR qui sert ; sur une JosanWahl, le libellé recalculé, en
 *  ÉGALITÉ. Rend `{ ok, art, text, marke, grund }` — `marke` dit par quelle
 *  écriture le mois a été reconnu, pour qu'une mesure faite en turc se lise
 *  comme telle. */
export async function monatSetzen(page, o, cible, monatKey, opts = {}) {
  const marken = monatMarken(monatKey);
  if (!marken.length) {
    return { ok: false, art: null, text: null, marke: null,
      grund: `« ${monatKey} » n'est pas un mois de la forme AAAA-MM : aucun libellé ne peut en être calculé` };
  }
  const f = await wahlFinden(page, cible, opts);
  if (!f.ok) return { ok: false, art: f.art || null, text: null, marke: null, grund: f.grund };
  if (f.art === "nativ") {
    const r = await waehlen(page, o, cible, { wert: monatKey, text: marken[0] }, { ...opts, genau: true });
    return r.ok ? { ok: true, art: "nativ", text: r.text, marke: "wert", grund: null }
      : { ok: false, art: "nativ", text: null, marke: null, grund: r.grund };
  }
  const alle = await wahlOptionenLesen(page, cible, opts);
  if (!alle.ok) return { ok: false, art: "hauswahl", text: null, marke: null, grund: alle.grund };
  const treffer2 = marken.find((mk) => alle.optionen.some((x) => n(x.text).toLowerCase() === mk.toLowerCase()));
  if (!treffer2) {
    return { ok: false, art: "hauswahl", text: null, marke: null,
      grund: `le mois « ${monatKey} » n'est pas dans la liste : aucune des ${marken.length} écriture(s) de la maison (${marken.join(" | ")}) n'égale un libellé lu (${JSON.stringify(alle.optionen.map((x) => x.text).slice(0, 20))})` };
  }
  const r = await waehlen(page, o, cible, treffer2, { ...opts, genau: true });
  return r.ok ? { ok: true, art: "hauswahl", text: r.text, marke: treffer2, grund: null }
    : { ok: false, art: "hauswahl", text: null, marke: treffer2, grund: r.grund };
}
