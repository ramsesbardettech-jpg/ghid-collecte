-- Base D1 de la plateforme de collecte GHID · Rams Cod Innovation
CREATE TABLE IF NOT EXISTS fiches (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE,
  date_fiche TEXT,
  programme TEXT,
  type_fiche TEXT,
  zone TEXT,
  site TEXT,
  nom TEXT,
  sexe TEXT,
  age TEXT,
  menage TEXT,
  telephone TEXT,
  statut TEXT,
  vulnerabilites TEXT,
  besoins TEXT,
  service TEXT,
  urgence TEXT,
  observation TEXT,
  enqueteur TEXT,
  consentement INTEGER NOT NULL DEFAULT 0,
  qualite INTEGER,
  latitude REAL,
  longitude REAL,
  cree TEXT,
  recu TEXT,
  valide INTEGER DEFAULT 0,
  valide_par TEXT,
  valide_le TEXT
);

CREATE INDEX IF NOT EXISTS idx_fiches_zone ON fiches (zone);
CREATE INDEX IF NOT EXISTS idx_fiches_programme ON fiches (programme);
CREATE INDEX IF NOT EXISTS idx_fiches_recu ON fiches (recu);

CREATE TABLE IF NOT EXISTS temoignages (
  id TEXT PRIMARY KEY,
  date_temoignage TEXT,
  programme TEXT,
  zone TEXT,
  theme TEXT,
  texte TEXT,
  anonyme INTEGER DEFAULT 0,
  recu TEXT
);

CREATE TABLE IF NOT EXISTS medias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fiche_id TEXT NOT NULL,
  type_media TEXT,
  contenu TEXT,
  FOREIGN KEY (fiche_id) REFERENCES fiches (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_medias_fiche ON medias (fiche_id);

-- Journal des opérations, pour l'audit et la traçabilité
CREATE TABLE IF NOT EXISTS journal (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT,
  cible TEXT,
  acteur TEXT,
  detail TEXT,
  horodatage TEXT
);
