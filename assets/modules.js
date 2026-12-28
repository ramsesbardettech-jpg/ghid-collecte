/**
 * Modules institutionnels de la plateforme : présentation de GHID, projets,
 * modèles d'enquête et indicateurs de suivi.
 */
(function () {
  "use strict";

  var R = window.REFERENTIEL;
  var CLE_PROJETS = "ghid_projets";

  function $(s) { return document.querySelector(s); }
  function echapper(txt) {
    return String(txt == null ? "" : txt).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function etat() { return window.ETAT_PLATEFORME || { fiches: [], temoignages: [], langue: "fr" }; }
  function libelle(e) { return e[(etat().langue === "en" ? "en" : "fr")] || e.fr; }
  function dateFr(v) {
    if (!v) return "—";
    var p = String(v).slice(0, 10).split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : v;
  }
  function projets() {
    try { return JSON.parse(localStorage.getItem(CLE_PROJETS) || "[]"); } catch (e) { return []; }
  }
  function sauverProjets(liste) { localStorage.setItem(CLE_PROJETS, JSON.stringify(liste)); }

  function zoneNom(id) {
    var z = R.zones.filter(function (x) { return x.id === id; })[0];
    return z ? libelle(z) : id;
  }
  function progNom(id) {
    var p = R.programmes.filter(function (x) { return x.id === id; })[0];
    return p ? libelle(p) : id;
  }

  /* ---------- présentation ---------- */
  function rendrePresentation() {
    var f = etat().fiches || [];
    var p = R.profil || {};
    $("#profilNom").textContent = p.nom || "Green Hope Initiative for Development";
    $("#profilSigle").textContent = p.sigle || "GHID";
    $("#profilMission").textContent = p.mission || "";
    $("#profilVision").textContent = p.vision || "";
    $("#profilHistorique").textContent = p.historique || "";

    $("#profilValeurs").innerHTML = (p.valeurs || []).map(function (v) {
      return "<li><b>" + echapper(v.titre) + "</b><span>" + echapper(v.texte) + "</span></li>";
    }).join("");

    $("#profilDomaines").innerHTML = R.programmes.map(function (pr) {
      var nombre = f.filter(function (x) { return x.programme === pr.id; }).length;
      return "<article class='zone'><h3>" + echapper(libelle(pr)) + "</h3><p class='sous'>" +
        echapper((p.programmesDetail || {})[pr.id] || "") + "</p><p class='chiffre'><b>" + nombre +
        "</b> fiche(s) rattachée(s)</p></article>";
    }).join("");

    var zonesCouvertes = {};
    f.forEach(function (x) { if (x.zone) zonesCouvertes[x.zone] = 1; });
    $("#profilChiffres").innerHTML = [
      ["Bénéficiaires enregistrés", f.length],
      ["Zones couvertes", Object.keys(zonesCouvertes).length],
      ["Témoignages recueillis", (etat().temoignages || []).length],
      ["Programmes actifs", R.programmes.length]
    ].map(function (c) {
      return "<div class='chiffre-cle'><b>" + c[1] + "</b><span>" + echapper(c[0]) + "</span></div>";
    }).join("");

    $("#profilEquipe").innerHTML = (p.equipe || []).map(function (m) {
      return "<div class='membre'><b>" + echapper(m.nom) + "</b><span>" + echapper(m.role) + "</span></div>";
    }).join("");

    $("#profilPartenaires").innerHTML = (p.partenaires || []).map(function (x) {
      return "<span class='etiquette'>" + echapper(x) + "</span>";
    }).join("") || "<p class='sous'>Partenariats à renseigner.</p>";

    $("#profilReperes").innerHTML = (p.chiffresPublies || []).map(function (c) {
      return "<div class='chiffre-cle'><b>" + echapper(c.valeur) + "</b><span>" + echapper(c.texte) + "</span></div>";
    }).join("");

    $("#profilContact").innerHTML = (p.contacts || []).map(function (c) {
      return "<li>" + echapper(c) + "</li>";
    }).join("");
  }

  /* ---------- projets ---------- */
  function rendreProjets() {
    var liste = projets();
    var f = etat().fiches || [];
    var corps = $("#corpsProjets");
    $("#compteProjets").textContent = liste.length
      ? liste.length + " projet(s) enregistré(s) sur cet appareil."
      : "Aucun projet enregistré : ajoutez le premier pour suivre son avancement.";
    corps.innerHTML = liste.map(function (p) {
      var zones = (p.zones || "").split(",").map(function (z) { return z.trim(); }).filter(Boolean);
      var realises = f.filter(function (x) {
        return x.programme === p.programme && (!zones.length || zones.indexOf(x.zone) !== -1);
      });
      var part = p.cible ? Math.min(100, Math.round(realises.length * 100 / Number(p.cible))) : 0;
      return "<tr><td>" + echapper(p.nom) + "</td><td>" + echapper(progNom(p.programme)) + "</td>" +
        "<td>" + echapper(zones.map(zoneNom).join(", ") || "toutes") + "</td>" +
        "<td>" + dateFr(p.debut) + " → " + dateFr(p.fin) + "</td>" +
        "<td>" + (p.cible || "—") + "</td><td>" + realises.length + "</td>" +
        "<td><span class='barre-fond'><span class='barre-valeur' style='width:" + part + "%'></span></span> " + part + " %</td>" +
        "<td><button class='lien' data-suppr-projet='" + echapper(p.id) + "'>Retirer</button></td></tr>";
    }).join("");
    Array.prototype.forEach.call(document.querySelectorAll("[data-suppr-projet]"), function (b) {
      b.addEventListener("click", function () {
        if (!window.confirm("Retirer ce projet du registre ?")) return;
        sauverProjets(projets().filter(function (x) { return x.id !== b.getAttribute("data-suppr-projet"); }));
        rendreProjets();
      });
    });
  }

  function ajouterProjet(ev) {
    ev.preventDefault();
    var nom = $("#projetNom").value.trim();
    if (!nom) { $("#messageProjet").textContent = "Le nom du projet est nécessaire."; return; }
    var liste = projets();
    liste.push({
      id: "P" + Date.now(),
      nom: nom,
      programme: $("#projetProgramme").value,
      zones: Array.prototype.slice.call($("#projetZones").selectedOptions).map(function (o) { return o.value; }).join(","),
      debut: $("#projetDebut").value,
      fin: $("#projetFin").value,
      cible: $("#projetCible").value,
      description: $("#projetDescription").value.trim()
    });
    sauverProjets(liste);
    $("#formulaireProjet").reset();
    $("#messageProjet").textContent = "Projet enregistré.";
    rendreProjets();
  }

  /* ---------- enquêtes ---------- */
  function rendreEnquetes() {
    $("#modeleEnquetes").innerHTML = (R.enquetes || []).map(function (m, i) {
      var questions = m.sections.reduce(function (n, s) { return n + s.questions.length; }, 0);
      return "<article class='zone'><h3>" + echapper(m.nom) + "</h3>" +
        "<p class='sous'>" + echapper(m.objet) + "</p>" +
        "<ul>" + m.sections.map(function (s) {
          return "<li>" + echapper(s.titre) + " · " + s.questions.length + " question(s)</li>";
        }).join("") + "</ul>" +
        "<p class='chiffre'><b>" + questions + "</b> questions · " + m.duree + "</p>" +
        "<button class='bouton secondaire' type='button' data-modele='" + i + "'>Préparer une fiche</button></article>";
    }).join("");
    Array.prototype.forEach.call(document.querySelectorAll("[data-modele]"), function (b) {
      b.addEventListener("click", function () {
        var m = R.enquetes[Number(b.getAttribute("data-modele"))];
        $("#programme").value = m.programme;
        $("#typeFiche").value = m.typeFiche;
        var onglet = document.querySelector(".onglets button[data-vue='collecte']");
        if (onglet) onglet.click();
      });
    });
  }

  /* ---------- indicateurs ---------- */
  function rendreIndicateurs() {
    var f = etat().fiches || [];
    var total = f.length;
    function part(n) { return total ? Math.round(n * 100 / total) : 0; }
    var indicateurs = [
      { nom: "Bénéficiaires enregistrés", valeur: total, unite: "fiches", note: "Volume total saisi sur cet appareil et transmis." },
      { nom: "Part de femmes", valeur: part(f.filter(function (x) { return x.sexe === "F"; }).length), unite: "%", note: "Suivi de l'équilibre femmes / hommes dans la collecte." },
      { nom: "Consentements documentés", valeur: part(f.filter(function (x) { return x.consentement; }).length), unite: "%", note: "Doit rester à 100 % : condition d'enregistrement." },
      { nom: "Fiches complètes (qualité ≥ 80 %)", valeur: part(f.filter(function (x) { return (x.qualite || 0) >= 80; }).length), unite: "%", note: "Mesure la rigueur des enquêteurs." },
      { nom: "Situations critiques", valeur: f.filter(function (x) { return x.urgence === "critique"; }).length, unite: "fiches", note: "À traiter en priorité par l'équipe programme." },
      { nom: "Personnes déplacées", valeur: f.filter(function (x) { return x.statut === "deplace"; }).length, unite: "fiches", note: "Suivi des mouvements de population." },
      { nom: "Fiches transmises", valeur: part(f.filter(function (x) { return x.synchronise; }).length), unite: "%", note: "Part des fiches déjà reçues par la coordination." },
      { nom: "Témoignages recueillis", valeur: (etat().temoignages || []).length, unite: "récits", note: "Matériau qualitatif pour les rapports bailleurs." }
    ];
    $("#grilleIndicateurs").innerHTML = indicateurs.map(function (i) {
      return "<article class='zone'><h3>" + echapper(i.nom) + "</h3>" +
        "<p class='chiffre'><b>" + i.valeur + "</b> " + echapper(i.unite) + "</p>" +
        "<p class='sous'>" + echapper(i.note) + "</p></article>";
    }).join("");

    var parZone = {};
    f.forEach(function (x) { parZone[x.zone] = (parZone[x.zone] || 0) + 1; });
    var max = Math.max.apply(null, Object.keys(parZone).map(function (k) { return parZone[k]; }).concat([1]));
    $("#indicateursZones").innerHTML = Object.keys(parZone).sort(function (a, b) { return parZone[b] - parZone[a]; }).map(function (k) {
      return "<div class='barre-ligne'><span>" + echapper(zoneNom(k)) + "</span>" +
        "<span class='barre-fond'><span class='barre-valeur' style='width:" + Math.round(parZone[k] * 100 / max) + "%'></span></span><b>" + parZone[k] + "</b></div>";
    }).join("") || "<p class='sous'>Aucune fiche enregistrée pour le moment.</p>";
  }

  window.RENDRE_MODULES = {
    presentation: rendrePresentation,
    projets: rendreProjets,
    enquetes: rendreEnquetes,
    indicateurs: rendreIndicateurs
  };

  document.addEventListener("DOMContentLoaded", function () {
    var form = $("#formulaireProjet");
    if (form) form.addEventListener("submit", ajouterProjet);
    var select = $("#projetZones");
    if (select) {
      select.innerHTML = R.zones.map(function (z) {
        return "<option value='" + z.id + "'>" + echapper(libelle(z)) + "</option>";
      }).join("");
    }
    var prog = $("#projetProgramme");
    if (prog) {
      prog.innerHTML = R.programmes.map(function (p) {
        return "<option value='" + p.id + "'>" + echapper(libelle(p)) + "</option>";
      }).join("");
    }
  });
})();
