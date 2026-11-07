-- stubs d'essai : modèle des droits (20261028030000), réduit
create table public.rechte_katalog(recht text primary key, art text, gruppe text, label text, erklaerung text, standard text[], unentziehbar text[] not null default '{}');
create table public.role_permissions(rolle text, permission text, primary key (rolle, permission));
