/**
 * Serveur de collecte GHID — Cloudflare Worker + D1.
 * Routes :
 *   POST /api/fiches       enregistre une fiche et ses médias (jeton enquêteur)
 *   POST /api/temoignages  enregistre un témoignage
 *   GET  /api/fiches       liste des fiches (jeton superviseur)
 *   GET  /api/stats        compteurs et qualité (jeton superviseur)
 *   GET  /api/export.csv   export CSV (jeton superviseur)
 *   GET  /health           témoin de fonctionnement
 */

const ORIGINES = [
  "https://ramsesbardettech-jpg.github.io",
  "https://rams-cod.pages.dev",
  "https://ramscod.onrender.com",
  "https://www.ghidcongo.org",
  "https://ghidcongo.org",
  "null"
];

function entetes(origine) {
  const permis = ORIGINES.includes(origine) ? origine : ORIGINES[0];
  return {
    "access-control-allow-origin": permis,
    "access-control-allow-headers": "content-type, authorization",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-max-age": "86400",
    vary: "Origin"
  };
}

function repondre(donnees, statut, origine, type) {
  const corps = type === "csv" ? donnees : JSON.stringify(donnees);
  return new Response(corps, {
    status: statut,
    headers: Object.assign({ "content-type": type === "csv" ? "text/csv; charset=utf-8" : "application/json; charset=utf-8" }, entetes(origine))
  });
}

function jeton(requete) {
  return (requete.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
}

function texte(v, max) { return String(v == null ? "" : v).slice(0, max || 500); }
function nombre(v) { const n = Number(v); return Number.isFinite(n) ? n : null; }

async function journaliser(env, action, cible, acteur, detail) {
  try {
    await env.DB.prepare("INSERT INTO journal (action, cible, acteur, detail, horodatage) VALUES (?,?,?,?,?)")
      .bind(action, cible, acteur, detail, new Date().toISOString()).run();
  } catch (e) { /* le journal ne doit jamais bloquer la collecte */ }
}

export default {
  async fetch(requete, env) {
    const origine = requete.headers.get("origin") || "";
    const url = new URL(requete.url);

    if (requete.method === "OPTIONS") return new Response(null, { status: 204, headers: entetes(origine) });
    if (url.pathname === "/health") return repondre({ ok: true, service: "ghid-collecte" }, 200, origine);

    const cle = jeton(requete);
    const enqueteur = cle && cle === env.TOKEN_ENQUETEUR;
    const superviseur = cle && cle === env.TOKEN_SUPERVISEUR;

    if (url.pathname === "/api/fiches" && requete.method === "POST") {
      if (!enqueteur && !superviseur) return repondre({ erreur: "jeton invalide" }, 401, origine);
      let corps;
      try { corps = await requete.json(); } catch (e) { return repondre({ erreur: "corps illisible" }, 400, origine); }
      const f = corps && corps.fiche;
      if (!f || !f.id) return repondre({ erreur: "fiche manquante" }, 400, origine);
      if (!f.consentement) return repondre({ erreur: "consentement absent" }, 422, origine);

      const medias = Array.isArray(corps.medias) ? corps.medias.slice(0, 6) : [];
      const volume = medias.reduce((n, m) => n + (m && m.donnee ? m.donnee.length : 0), 0);
      if (volume > 6_000_000) return repondre({ erreur: "pièces trop volumineuses" }, 413, origine);

      await env.DB.prepare(
        `INSERT OR REPLACE INTO fiches
         (id, code, date_fiche, programme, type_fiche, zone, site, nom, sexe, age, menage, telephone,
          statut, vulnerabilites, besoins, service, urgence, observation, enqueteur, consentement,
          qualite, latitude, longitude, cree, recu)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
      ).bind(
        texte(f.id, 60), texte(f.code, 40), texte(f.date, 20), texte(f.programme, 40), texte(f.type, 40),
        texte(f.zone, 60), texte(f.site, 120), texte(f.nom, 120), texte(f.sexe, 4), texte(f.age, 5),
        texte(f.menage, 5), texte(f.telephone, 30), texte(f.statut, 40), texte(f.vulnerabilites, 300),
        texte(f.besoins, 300), texte(f.service, 60), texte(f.urgence, 20), texte(f.observation, 4000),
        texte(f.enqueteur, 80), 1, nombre(f.qualite), f.position ? nombre(f.position.lat) : null,
        f.position ? nombre(f.position.lon) : null, texte(f.cree, 40), new Date().toISOString()
      ).run();

      for (const m of medias) {
        const brut = String((m && m.donnee) || "");
        const contenu = brut.includes(",") ? brut.slice(brut.indexOf(",") + 1) : brut;
        if (!contenu) continue;
        await env.DB.prepare("INSERT INTO medias (fiche_id, type_media, contenu) VALUES (?,?,?)")
          .bind(texte(f.id, 60), texte(m.type, 20) || "photo", contenu).run();
      }

      await journaliser(env, "fiche.recue", texte(f.code, 40), texte(f.enqueteur, 80), medias.length + " média(s)");
      return repondre({ ok: true, id: f.id, medias: medias.length }, 201, origine);
    }

    if (url.pathname === "/api/temoignages" && requete.method === "POST") {
      if (!enqueteur && !superviseur) return repondre({ erreur: "jeton invalide" }, 401, origine);
      let corps;
      try { corps = await requete.json(); } catch (e) { return repondre({ erreur: "corps illisible" }, 400, origine); }
      const x = corps && corps.temoignage;
      if (!x || !x.id) return repondre({ erreur: "témoignage manquant" }, 400, origine);
      await env.DB.prepare("INSERT OR REPLACE INTO temoignages (id, date_temoignage, programme, zone, theme, texte, anonyme, recu) VALUES (?,?,?,?,?,?,?,?)")
        .bind(texte(x.id, 60), texte(x.date, 20), texte(x.programme, 40), texte(x.zone, 60),
          texte(x.theme, 160), texte(x.texte, 8000), x.anonyme ? 1 : 0, new Date().toISOString()).run();
      await journaliser(env, "temoignage.recu", texte(x.id, 60), "", "");
      return repondre({ ok: true, id: x.id }, 201, origine);
    }

    if (url.pathname === "/api/fiches" && requete.method === "GET") {
      if (!superviseur) return repondre({ erreur: "jeton superviseur requis" }, 401, origine);
      const limite = Math.min(Number(url.searchParams.get("limite") || 300), 1000);
      const { results } = await env.DB.prepare(
        `SELECT id, code, date_fiche, programme, zone, site, nom, sexe, age, urgence, qualite,
                consentement, valide, recu,
                (SELECT COUNT(*) FROM medias m WHERE m.fiche_id = fiches.id) AS medias
         FROM fiches ORDER BY recu DESC LIMIT ?`
      ).bind(limite).all();
      return repondre({ total: results.length, fiches: results }, 200, origine);
    }

    if (url.pathname === "/api/stats") {
      if (!superviseur) return repondre({ erreur: "jeton superviseur requis" }, 401, origine);
      const programme = await env.DB.prepare("SELECT programme, COUNT(*) AS nombre FROM fiches GROUP BY programme ORDER BY nombre DESC").all();
      const zone = await env.DB.prepare("SELECT zone, COUNT(*) AS nombre FROM fiches GROUP BY zone ORDER BY nombre DESC").all();
      const total = await env.DB.prepare("SELECT COUNT(*) AS nombre, AVG(qualite) AS qualite FROM fiches").first();
      const temoins = await env.DB.prepare("SELECT COUNT(*) AS nombre FROM temoignages").first();
      return repondre({
        total: total ? total.nombre : 0,
        qualiteMoyenne: total && total.qualite ? Math.round(total.qualite) : 0,
        temoignages: temoins ? temoins.nombre : 0,
        parProgramme: programme.results,
        parZone: zone.results
      }, 200, origine);
    }

    if (url.pathname === "/api/export.csv") {
      if (!superviseur) return repondre({ erreur: "jeton superviseur requis" }, 401, origine);
      const { results } = await env.DB.prepare(
        "SELECT code, date_fiche, programme, zone, site, nom, sexe, age, menage, urgence, qualite, recu FROM fiches ORDER BY recu DESC"
      ).all();
      const entetesCsv = ["code", "date", "programme", "zone", "site", "nom", "sexe", "age", "menage", "urgence", "qualite", "recu"];
      const lignes = [entetesCsv.join(";")].concat(results.map(function (l) {
        return entetesCsv.map(function (c) {
          return '"' + String(l[c] == null ? "" : l[c]).replace(/"/g, '""') + '"';
        }).join(";");
      }));
      return repondre("\ufeff" + lignes.join("\r\n"), 200, origine, "csv");
    }

    return repondre({ erreur: "route inconnue" }, 404, origine);
  }
};
