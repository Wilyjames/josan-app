// MA-TELEFON · 24.12.2026
/** Plus de quatre lignes : une boîte qui défile (styles/listenBox1224.js) ; le titre reste au-dessus, le formulaire juste en dessous. Une liste courte ne change pas. */
export const lange = (zeilen) => (zeilen.length > 4 ? <div className="mx-pfs-liste">{zeilen}</div> : zeilen);
