// MA-TELEFON · 24.12.2026 — ce qui quitte l'appareil au départ VOULU (« Abmelden »), en plus du miroir du compte. Qui garde un brouillon s'inscrit ici ;
// entwurfAblage.js (`alleEntwuerfeLoeschen`, appelée par AuthGate dans signOut seulement) les appelle tous. Une session qui tombe seule n'appelle rien.
const putzer = new Set();
export function beimAbmelden(fn) { putzer.add(fn); return () => putzer.delete(fn); }
export function abmeldenPutzen() { for (const f of putzer) try { f(); } catch { /* un brouillon qui résiste ne retient personne */ } }
