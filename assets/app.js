/**
 * Plateforme de collecte humanitaire — logique de l'application.
 * Stockage local IndexedDB, fonctionnement hors réseau, contrôle qualité,
 * tableau de bord, exports et synchronisation vers le serveur.
 */
(function () {
  "use strict";

  var R = window.REFERENTIEL;
  var BASE = "ghid_collecte";
  var VERSION = 1;
  var db = null;

  var etat = {
    langue: "fr",
    reglages: { serveur: "", jeton: "", email: "info@ghidcongo.org", conservation: 24, enqueteur: "" },
    fiches: [],
    temoignages: [],
    etape: 1,
    position: null,
    photos: [],
    audio: null,
    filtre: { texte: "", programme: "", zone: "" }
  };

  /* ---------- utilitaires ---------- */
  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function t(cle) { return (R.traductions[etat.langue] && R.traductions[etat.langue][cle]) || cle; }
  function libelle(entree) { return entree[etat.langue] || entree.fr; }
  function echapper(txt) {
    return String(txt == null ? "" : txt).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function jour(valeur) {
    var d = valeur ? new Date(valeur) : new Date();
    return d.toISOString().slice(0, 10);
  }
  function formaterDate(valeur) {
    if (!valeur) return "";
    var p = String(valeur).slice(0, 10).split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : valeur;
  }
  function message(id, texte, ok) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = texte;
    el.className = "message " + (ok ? "ok" : "erreur");
    clearTimeout(el._minuteur);
    el._minuteur = setTimeout(function () { el.className = "message"; }, 8000);
  }
  function telecharger(contenu, type, nom) {
    var blob = new Blob([contenu], { type: type });
    var lien = document.createElement("a");
    lien.href = URL.createObjectURL(blob);
    lien.download = nom;
    document.body.appendChild(lien);
    lien.click();
    document.body.removeChild(lien);
    setTimeout(function () { URL.revokeObjectURL(lien.href); }, 3000);
  }

  /* ---------- base locale ---------- */
  function ouvrirBase() {
    return new Promise(function (resoudre, rejeter) {
      if (!("indexedDB" in window)) { rejeter(new Error("IndexedDB absent")); return; }
      var demande = indexedDB.open(BASE, VERSION);
      demande.onupgradeneeded = function (ev) {
        var base = ev.target.result;
        if (!base.objectStoreNames.contains("fiches")) base.createObjectStore("fiches", { keyPath: "id" });
        if (!base.objectStoreNames.contains("temoignages")) base.createObjectStore("temoignages", { keyPath: "id" });
        if (!base.objectStoreNames.contains("reglages")) base.createObjectStore("reglages", { keyPath: "cle" });
      };
      demande.onsuccess = function () { db = demande.result; resoudre(db); };
      demande.onerror = function () { rejeter(demande.error); };
    });
  }

  function lireTout(magasin) {
    return new Promise(function (resoudre, rejeter) {
      var tr = db.transaction(magasin, "readonly");
      var req = tr.objectStore(magasin).getAll();
      req.onsuccess = function () { resoudre(req.result || []); };
      req.onerror = function () { rejeter(req.error); };
    });
  }

  function ecrire(magasin, valeur) {
    return new Promise(function (resoudre, rejeter) {
      var tr = db.transaction(magasin, "readwrite");
      var req = tr.objectStore(magasin).put(valeur);
      req.onsuccess = function () { resoudre(true); };
      req.onerror = function () { rejeter(req.error); };
    });
  }

  function supprimer(magasin, cle) {
    return new Promise(function (resoudre, rejeter) {
      var tr = db.transaction(magasin, "readwrite");
      var req = tr.objectStore(magasin).delete(cle);
      req.onsuccess = function () { resoudre(true); };
      req.onerror = function () { rejeter(req.error); };
    });
  }

  function lireReglages() {
    return new Promise(function (resoudre) {
      var tr = db.transaction("reglages", "readonly");
      var req = tr.objectStore("reglages").get("principal");
      req.onsuccess = function () { resoudre(req.result ? req.result.valeur : null); };
      req.onerror = function () { resoudre(null); };
    });
  }

  function sauverReglages() {
    return ecrire("reglages", { cle: "principal", valeur: etat.reglages });
  }

  /* ---------- traductions ---------- */
  function appliquerTraductions() {
    $$("[data-i18n]").forEach(function (el) {
      var cle = el.getAttribute("data-i18n");
      var valeur = t(cle);
      if (valeur && valeur !== cle) el.textContent = valeur;
    });
    document.documentElement.lang = etat.langue;
    $("#btnLangue").textContent = etat.langue === "fr" ? "EN" : "FR";
    $("#texteConsentement").textContent = R.consentement[etat.langue] || R.consentement.fr;
    $("#etatReseau").querySelector("span:last-child").textContent =
      navigator.onLine ? t("online") : t("offline");
    $("#etatReseau").classList.toggle("hors", !navigator.onLine);
  }

  /* ---------- listes de référence ---------- */
  function remplirListes() {
    var programmes = R.programmes.map(function (p) {
      return '<option value="' + p.id + '">' + echapper(libelle(p)) + "</option>";
    }).join("");
    var zones = R.zones.map(function (z) {
      return '<option value="' + z.id + '">' + echapper(libelle(z)) + "</option>";
    }).join("");
    var services = R.services.map(function (s) {
      return '<option value="' + s.id + '">' + echapper(libelle(s)) + "</option>";
    }).join("");

    ["#programme", "#temoinProgramme", "#filtreProgramme"].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      var avant = el.value;
      el.innerHTML = (sel === "#filtreProgramme" ? '<option value="">' + t("fieldProgram") + "</option>" : "") + programmes;
      if (avant) el.value = avant;
    });
    ["#zone", "#temoinZone", "#filtreZone"].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      var avant = el.value;
      el.innerHTML = (sel === "#filtreZone" ? '<option value="">' + t("fieldZone") + "</option>" : "") + zones;
      if (avant) el.value = avant;
    });
    $("#service").innerHTML = services;

    var vulnerabilites = R.vulnerabilites.map(function (v) {
      return '<label><input type="checkbox" name="vulnerabilite" value="' + v.id + '">' + echapper(libelle(v)) + "</label>";
    }).join("");
    $("#casesVulnerabilites").innerHTML = vulnerabilites;

    var besoins = R.besoins.map(function (b) {
      return '<label><input type="checkbox" name="besoin" value="' + b.id + '">' + echapper(libelle(b)) + "</label>";
    }).join("");
    $("#casesBesoins").innerHTML = besoins;
  }

  /* ---------- navigation ---------- */
  function afficherVue(nom) {
    $$(".vue").forEach(function (v) { v.classList.toggle("active", v.id === "vue-" + nom); });
    $$(".onglets button").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.vue === nom)); });
    if (nom === "tableau") rendreTableau();
    if (nom === "beneficiaires") rendreBeneficiaires();
    if (nom === "temoignages") rendreTemoignages();
    if (nom === "zones") rendreZones();
    if (nom === "rapports") rendreRapports();
    if (nom === "reglages") rendreReglages();
    if (window.RENDRE_MODULES && window.RENDRE_MODULES[nom]) window.RENDRE_MODULES[nom]();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $$(".onglets button").forEach(function (b) {
    b.addEventListener("click", function () { afficherVue(b.dataset.vue); });
  });
  $$("[data-aller]").forEach(function (b) {
    b.addEventListener("click", function () { afficherVue(b.dataset.aller); });
  });

  /* ---------- formulaire : étapes ---------- */
  function afficherEtape(n) {
    etat.etape = n;
    $$("#formulaire fieldset").forEach(function (fs) {
      fs.classList.toggle("active", Number(fs.dataset.etape) === n);
    });
    $$("#etapes li").forEach(function (li) {
      var num = Number(li.dataset.etape);
      li.classList.toggle("active", num === n);
      li.classList.toggle("faite", num < n);
    });
    $("#btnPrecedent").style.visibility = n === 1 ? "hidden" : "visible";
    $("#btnSuivant").style.display = n < 4 ? "inline-block" : "none";
    $("#btnEnregistrer").style.display = n === 4 ? "inline-block" : "none";
    if (n === 4) calculerQualite();
  }

  function validerEtape(n) {
    if (n === 1) {
      if (!$("#programme").value) { message("messageFormulaire", "Choisissez un programme.", false); return false; }
      if (!$("#date").value) { $("#date").value = jour(); }
      if (!$("#code").value.trim()) $("#code").value = genererCode();
    }
    if (n === 2 && !$("#zone").value) {
      message("messageFormulaire", "Choisissez une zone d'intervention.", false); return false;
    }
    return true;
  }

  function genererCode() {
    var zone = R.zones.filter(function (z) { return z.id === $("#zone").value; })[0] || R.zones[0];
    var prefixe = zone ? zone.code : "GOM";
    var numero = String(etat.fiches.length + 1).padStart(4, "0");
    return "GHID-" + prefixe + "-" + numero;
  }

  function calculerQualite() {
    var points = 0, total = 12;
    if ($("#nom").value.trim() || $("#anonyme").checked) points++;
    if ($("#age").value) points++;
    if ($("#sexe").value) points++;
    if ($("#zone").value) points++;
    if ($("#site").value.trim()) points++;
    if ($$('input[name="vulnerabilite"]:checked').length) points++;
    if ($("#difficulte").value.trim()) points++;
    if ($$('input[name="besoin"]:checked').length) points++;
    if ($("#observation").value.trim()) points++;
    if ($("#consentement").checked) points++;
    if (etat.photos.length) points++;
    if (etat.position) points++;
    var part = Math.round(points * 100 / total);
    $("#jaugeQualite").style.width = part + "%";
    $("#texteQualite").textContent = part + " %";
    return part;
  }

  $("#btnSuivant").addEventListener("click", function () {
    if (!validerEtape(etat.etape)) return;
    if (etat.etape < 4) afficherEtape(etat.etape + 1);
  });
  $("#btnPrecedent").addEventListener("click", function () {
    if (etat.etape > 1) afficherEtape(etat.etape - 1);
  });

  ["input", "change"].forEach(function (evt) {
    $("#formulaire").addEventListener(evt, function (e) {
      if (e.target.closest("fieldset[data-etape='4']")) calculerQualite();
    });
  });

  /* ---------- médias ---------- */
  $("#photos").addEventListener("change", function (ev) {
    var fichiers = Array.prototype.slice.call(ev.target.files || []).slice(0, 3);
    etat.photos = [];
    $("#apercus").innerHTML = "";
    if (!fichiers.length) return;
    var restant = fichiers.length;
    fichiers.forEach(function (f) {
      var lecteur = new FileReader();
      lecteur.onload = function () {
        var img = new Image();
        img.onload = function () {
          var max = 1200;
          var ratio = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement("canvas");
          c.width = Math.round(img.width * ratio);
          c.height = Math.round(img.height * ratio);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          var donnee = c.toDataURL("image/jpeg", 0.55);
          etat.photos.push(donnee);
          var apercu = document.createElement("img");
          apercu.src = donnee;
          apercu.alt = "Photo justificative";
          $("#apercus").appendChild(apercu);
          if (--restant === 0) {
            $("#noteCapture").textContent = etat.photos.length + " photo(s) prête(s), compressée(s) pour un envoi léger.";
            calculerQualite();
          }
        };
        img.src = lecteur.result;
      };
      lecteur.readAsDataURL(f);
    });
  });

  $("#btnPosition").addEventListener("click", function () {
    if (!navigator.geolocation) { $("#noteCapture").textContent = "Position indisponible sur cet appareil."; return; }
    $("#noteCapture").textContent = "Recherche de la position…";
    navigator.geolocation.getCurrentPosition(function (p) {
      etat.position = { lat: Number(p.coords.latitude.toFixed(5)), lon: Number(p.coords.longitude.toFixed(5)) };
      $("#gpsPrecision").value = etat.position.lat + ", " + etat.position.lon;
      $("#noteCapture").textContent = "Position enregistrée, précision " + Math.round(p.coords.accuracy) + " m.";
      calculerQualite();
    }, function () {
      $("#noteCapture").textContent = "Position refusée ou indisponible. La fiche peut être enregistrée sans elle.";
    }, { enableHighAccuracy: true, timeout: 12000 });
  });

  var enregistreur = null, morceaux = [];
  $("#btnAudio").addEventListener("click", function () {
    if (enregistreur && enregistreur.state === "recording") { enregistreur.stop(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      $("#noteCapture").textContent = "L'enregistrement audio demande une page en HTTPS.";
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (flux) {
      morceaux = [];
      enregistreur = new MediaRecorder(flux);
      enregistreur.ondataavailable = function (e) { if (e.data.size) morceaux.push(e.data); };
      enregistreur.onstop = function () {
        flux.getTracks().forEach(function (piste) { piste.stop(); });
        var blob = new Blob(morceaux, { type: "audio/webm" });
        var lecteur = new FileReader();
        lecteur.onload = function () {
          etat.audio = { type: "audio", donnee: lecteur.result };
          $("#noteCapture").textContent = "Témoignage audio prêt (" + Math.round(blob.size / 1024) + " Ko).";
          $("#btnAudio").textContent = t("actionRecord");
        };
        lecteur.readAsDataURL(blob);
      };
      enregistreur.start();
      $("#btnAudio").textContent = "Arrêter l'enregistrement";
      $("#noteCapture").textContent = "Enregistrement en cours…";
    }).catch(function () {
      $("#noteCapture").textContent = "Micro indisponible. Vérifiez l'autorisation du navigateur.";
    });
  });

  /* ---------- enregistrement ---------- */
  $("#formulaire").addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (!validerEtape(1) || !validerEtape(2)) return;
    if (!$("#consentement").checked) {
      message("messageFormulaire", "Le consentement de la personne est obligatoire.", false);
      afficherEtape(4);
      return;
    }
    var anonyme = $("#anonyme").checked;
    var fiche = {
      id: "F" + Date.now(),
      code: $("#code").value.trim(),
      date: $("#date").value || jour(),
      programme: $("#programme").value,
      typeFiche: $("#typeFiche").value,
      nom: anonyme ? "" : $("#nom").value.trim(),
      sexe: $("#sexe").value,
      age: $("#age").value,
      menage: $("#menage").value,
      telephone: anonyme ? "" : $("#telephone").value.trim(),
      enqueteur: $("#enqueteur").value.trim() || etat.reglages.enqueteur,
      langue: $("#langue").value,
      zone: $("#zone").value,
      site: $("#site").value.trim(),
      statut: $("#statut").value,
      handicap: $("#handicap").value,
      vulnerabilites: $$('input[name="vulnerabilite"]:checked').map(function (i) { return i.value; }),
      difficulte: $("#difficulte").value.trim(),
      position: etat.position,
      besoins: $$('input[name="besoin"]:checked').map(function (i) { return i.value; }),
      service: $("#service").value,
      reference: $("#reference").value.trim(),
      observation: $("#observation").value.trim(),
      urgence: $("#urgence").value,
      suite: $("#suite").value,
      consentement: true,
      consentementMedia: $("#consentementMedia").checked,
      anonyme: anonyme,
      photos: etat.photos.slice(),
      audio: etat.audio,
      qualite: calculerQualite(),
      synchronise: false,
      cree: new Date().toISOString()
    };
    if (doublonProbable(fiche)) {
      if (!window.confirm("Une fiche très proche existe déjà (même nom, même âge ou même téléphone). Enregistrer quand même ?")) return;
    }
    ecrire("fiches", fiche).then(function () {
      etat.fiches.unshift(fiche);
      message("messageFormulaire", "Fiche " + fiche.code + " enregistrée sur l'appareil.", true);
      reinitialiserFormulaire();
      setTimeout(function () { afficherVue("beneficiaires"); }, 700);
    }).catch(function () {
      message("messageFormulaire", "Mémoire de l'appareil pleine. Envoyez puis purgez les fiches déjà transmises.", false);
    });
  });

  function doublonProbable(fiche) {
    return etat.fiches.some(function (f) {
      if (f.code === fiche.code) return true;
      if (fiche.telephone && f.telephone && f.telephone === fiche.telephone) return true;
      var memeNom = fiche.nom && f.nom && f.nom.toLowerCase() === fiche.nom.toLowerCase();
      var memeAge = fiche.age && f.age && String(f.age) === String(fiche.age);
      return memeNom && memeAge && f.zone === fiche.zone;
    });
  }

  function reinitialiserFormulaire() {
    $("#formulaire").reset();
    etat.photos = [];
    etat.audio = null;
    etat.position = null;
    $("#apercus").innerHTML = "";
    $("#gpsPrecision").value = "";
    $("#noteCapture").textContent = "";
    $("#texteQualite").textContent = "0 %";
    $("#jaugeQualite").style.width = "0";
    $("#date").value = jour();
    $("#enqueteur").value = etat.reglages.enqueteur || "";
    appliquerTraductions();
    remplirListes();
    afficherEtape(1);
  }

  /* ---------- tableau de bord ---------- */
  function compter(liste, champ) {
    var total = {};
    liste.forEach(function (item) {
      var cle = item[champ] || "—";
      total[cle] = (total[cle] || 0) + 1;
    });
    return total;
  }

  function rendreBarres(conteneur, donnees, libelles) {
    var el = document.getElementById(conteneur);
    var cles = Object.keys(donnees);
    if (!cles.length) { el.innerHTML = '<p class="sous">Aucune donnée pour le moment.</p>'; return; }
    var max = Math.max.apply(null, cles.map(function (k) { return donnees[k]; }));
    cles.sort(function (a, b) { return donnees[b] - donnees[a]; });
    el.innerHTML = cles.map(function (k) {
      var part = Math.round(donnees[k] * 100 / max);
      return '<div class="barre-ligne"><span>' + echapper(libelles(k)) + '</span>' +
        '<span class="barre-fond"><span class="barre-valeur" style="width:' + part + '%"></span></span>' +
        "<b>" + donnees[k] + "</b></div>";
    }).join("");
  }

  function rendreTableau() {
    $("#dashPeriode").textContent = "Mise à jour du " + formaterDate(jour());
    var total = etat.fiches.length;
    var femmes = etat.fiches.filter(function (f) { return f.sexe === "F"; }).length;
    var consentis = etat.fiches.filter(function (f) { return f.consentement; }).length;
    var qualite = total ? Math.round(etat.fiches.reduce(function (n, f) { return n + (f.qualite || 0); }, 0) / total) : 0;
    $("#kpiBenef").textContent = total;
    $("#kpiFemmes").textContent = total ? Math.round(femmes * 100 / total) + " %" : "0 %";
    $("#kpiTemoins").textContent = etat.temoignages.length;
    $("#kpiAttente").textContent = etat.fiches.filter(function (f) { return !f.synchronise; }).length;
    $("#kpiQualite").textContent = qualite + " %";
    $("#kpiConsent").textContent = total ? Math.round(consentis * 100 / total) + " %" : "0 %";

    rendreBarres("barresProgrammes", compter(etat.fiches, "programme"), function (id) {
      var p = R.programmes.filter(function (x) { return x.id === id; })[0];
      return p ? libelle(p) : id;
    });
    rendreBarres("barresZones", compter(etat.fiches, "zone"), function (id) {
      var z = R.zones.filter(function (x) { return x.id === id; })[0];
      return z ? libelle(z) : id;
    });

    var alertes = [];
    var attente = etat.fiches.filter(function (f) { return !f.synchronise; }).length;
    if (attente) alertes.push({ classe: "urgent", texte: attente + " fiche(s) pas encore transmise(s) au superviseur." });
    if (qualite && qualite < 60) alertes.push({ classe: "urgent", texte: "Qualité moyenne faible (" + qualite + " %) : complétez les champs obligatoires et les preuves." });
    var critiques = R.zones.filter(function (z) { return z.niveau === "critique"; });
    critiques.forEach(function (z) {
      var nombre = etat.fiches.filter(function (f) { return f.zone === z.id; }).length;
      if (!nombre) alertes.push({ classe: "urgent", texte: "Zone critique sans aucune fiche : " + libelle(z) + "." });
    });
    var urgents = etat.fiches.filter(function (f) { return f.urgence === "critique" && f.suite !== "aucune"; }).length;
    if (urgents) alertes.push({ classe: "", texte: urgents + " situation(s) critique(s) à traiter en priorité." });
    if (!alertes.length) alertes.push({ classe: "calme", texte: "Aucune alerte : collecte à jour et zones couvertes." });
    $("#listeVigilance").innerHTML = alertes.map(function (a) {
      return '<li class="' + a.classe + '">' + echapper(a.texte) + "</li>";
    }).join("");
  }

  /* ---------- bénéficiaires ---------- */
  function filtrer() {
    var texte = etat.filtre.texte.toLowerCase();
    return etat.fiches.filter(function (f) {
      if (etat.filtre.programme && f.programme !== etat.filtre.programme) return false;
      if (etat.filtre.zone && f.zone !== etat.filtre.zone) return false;
      if (!texte) return true;
      return [f.code, f.nom, f.site, f.observation].join(" ").toLowerCase().indexOf(texte) !== -1;
    });
  }

  function rendreBeneficiaires() {
    var liste = filtrer();
    $("#benefCompte").textContent = liste.length + " fiche(s) affichée(s) sur " + etat.fiches.length + " enregistrée(s).";
    var corps = $("#corpsBeneficiaires");
    if (!liste.length) {
      corps.innerHTML = "";
      $("#aucunBenef").textContent = "Aucune fiche ne correspond à la recherche.";
      return;
    }
    $("#aucunBenef").textContent = "";
    corps.innerHTML = liste.map(function (f) {
      var programme = R.programmes.filter(function (p) { return p.id === f.programme; })[0];
      var zone = R.zones.filter(function (z) { return z.id === f.zone; })[0];
      var etatFiche = f.synchronise ? "envoyee" : "attente";
      return "<tr><td><button class='lien' data-fiche='" + f.id + "'>" + echapper(f.code) + "</button></td>" +
        "<td>" + formaterDate(f.date) + "</td>" +
        "<td>" + echapper(programme ? libelle(programme) : f.programme) + "</td>" +
        "<td>" + echapper(zone ? libelle(zone) : f.zone) + "</td>" +
        "<td>" + (f.qualite || 0) + " %</td>" +
        "<td><span class='etat " + etatFiche + "'>" + (f.synchronise ? "envoyée" : "en attente") + "</span></td>" +
        "<td><button class='lien' data-fiche='" + f.id + "'>Ouvrir</button></td></tr>";
    }).join("");
    $$("[data-fiche]").forEach(function (b) {
      b.addEventListener("click", function () { ouvrirFiche(b.dataset.fiche); });
    });
  }

  ["#recherche", "#filtreProgramme", "#filtreZone"].forEach(function (sel) {
    var el = $(sel);
    el.addEventListener("input", function () {
      etat.filtre.texte = $("#recherche").value;
      etat.filtre.programme = $("#filtreProgramme").value;
      etat.filtre.zone = $("#filtreZone").value;
      rendreBeneficiaires();
    });
  });

  /* ---------- tiroir de détail ---------- */
  function ouvrirFiche(id) {
    var f = etat.fiches.filter(function (x) { return x.id === id; })[0];
    if (!f) return;
    var programme = R.programmes.filter(function (p) { return p.id === f.programme; })[0];
    var zone = R.zones.filter(function (z) { return z.id === f.zone; })[0];
    var lignes = [
      ["Code", f.code], ["Date", formaterDate(f.date)], ["Programme", programme ? libelle(programme) : f.programme],
      ["Type", f.typeFiche], ["Zone", zone ? libelle(zone) : f.zone], ["Site", f.site || "—"],
      ["Nom", f.anonyme ? "Anonymisé" : (f.nom || "—")], ["Sexe", f.sexe], ["Âge", f.age || "—"],
      ["Ménage", f.menage || "—"], ["Téléphone", f.telephone || "—"], ["Statut", f.statut],
      ["Vulnérabilités", (f.vulnerabilites || []).join(", ") || "—"],
      ["Difficultés", f.difficulte || "—"],
      ["Besoins", (f.besoins || []).join(", ") || "—"],
      ["Service reçu", f.service], ["Référencement", f.reference || "—"],
      ["Urgence", f.urgence], ["Suite", f.suite],
      ["Observations", f.observation || "—"],
      ["Qualité", (f.qualite || 0) + " %"], ["État", f.synchronise ? "envoyée" : "en attente"],
      ["Enquêteur", f.enqueteur || "—"]
    ];
    $("#tiroirTitre").textContent = "Fiche " + f.code;
    $("#tiroirContenu").innerHTML = lignes.map(function (l) {
      return "<div class='fiche-ligne'><dt>" + echapper(l[0]) + "</dt><dd>" + echapper(l[1]) + "</dd></div>";
    }).join("") +
      "<p class='note-interne'>Données conservées sur cet appareil. Toute transmission doit respecter le consentement recueilli.</p>" +
      "<div class='pied-formulaire'><button class='bouton secondaire' type='button' id='btnSupprimerFiche'>Supprimer cette fiche</button></div>";
    $("#tiroir").hidden = false;
    $("#btnSupprimerFiche").addEventListener("click", function () {
      if (!window.confirm("Supprimer définitivement cette fiche de l'appareil ?")) return;
      supprimer("fiches", f.id).then(function () {
        etat.fiches = etat.fiches.filter(function (x) { return x.id !== f.id; });
        fermerTiroir();
        rendreBeneficiaires();
        rendreTableau();
      });
    });
  }

  function fermerTiroir() { $("#tiroir").hidden = true; }
  $$("[data-fermer]").forEach(function (el) { el.addEventListener("click", fermerTiroir); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fermerTiroir(); });

  /* ---------- témoignages ---------- */
  $("#btnTemoin").addEventListener("click", function () {
    var texte = $("#temoinTexte").value.trim();
    if (texte.length < 15) { message("messageTemoin", "Le témoignage est trop court pour être exploitable.", false); return; }
    var temoin = {
      id: "T" + Date.now(),
      programme: $("#temoinProgramme").value,
      zone: $("#temoinZone").value,
      theme: $("#temoinTitre").value.trim() || "Témoignage",
      texte: texte,
      anonyme: $("#temoinAnon").checked,
      date: jour(),
      synchronise: false
    };
    ecrire("temoignages", temoin).then(function () {
      etat.temoignages.unshift(temoin);
      message("messageTemoin", "Témoignage enregistré.", true);
      $("#temoinTexte").value = "";
      $("#temoinTitre").value = "";
      rendreTemoignages();
    });
  });

  function rendreTemoignages() {
    var el = $("#listeTemoignages");
    if (!etat.temoignages.length) { el.innerHTML = '<p class="sous">Aucun témoignage pour le moment.</p>'; return; }
    el.innerHTML = etat.temoignages.map(function (x) {
      var zone = R.zones.filter(function (z) { return z.id === x.zone; })[0];
      return "<article class='temoin'><span class='meta'>" + formaterDate(x.date) + " · " +
        echapper(zone ? libelle(zone) : x.zone) + (x.anonyme ? " · anonymisé" : "") + "</span>" +
        "<h4>" + echapper(x.theme) + "</h4><p>" + echapper(x.texte) + "</p></article>";
    }).join("");
  }

  /* ---------- zones ---------- */
  function rendreZones() {
    $("#grilleZones").innerHTML = R.zones.map(function (z) {
      var fiches = etat.fiches.filter(function (f) { return f.zone === z.id; });
      var difficulte = (etat.langue === "en" ? z.enDifficultes : z.frDifficultes) || [];
      var niveauTexte = { critique: "critique", eleve: "élevé", modere: "modéré" }[z.niveau] || z.niveau;
      return "<article class='zone'><h3>" + echapper(libelle(z)) + "</h3>" +
        "<span class='niveau " + z.niveau + "'>" + niveauTexte + "</span>" +
        "<ul>" + difficulte.map(function (d) { return "<li>" + echapper(d) + "</li>"; }).join("") + "</ul>" +
        "<p class='chiffre'><b>" + fiches.length + "</b> fiche(s) · qualité moyenne " +
        (fiches.length ? Math.round(fiches.reduce(function (n, f) { return n + (f.qualite || 0); }, 0) / fiches.length) : 0) + " %</p></article>";
    }).join("");
  }

  /* ---------- rapports ---------- */
  function rendreRapports() {
    var attente = etat.fiches.filter(function (f) { return !f.synchronise; }).length;
    $("#etatSync").textContent = etat.reglages.serveur
      ? attente + " fiche(s) à envoyer vers " + etat.reglages.serveur
      : "Serveur non configuré : utilisez les exports par fichier, ou renseignez l'adresse dans Paramètres.";
  }

  function csvBeneficiaires() {
    if (!etat.fiches.length) { message("messageSync", "Aucune fiche à exporter.", false); return; }
    var entetes = ["Code", "Date", "Programme", "Type", "Zone", "Site", "Nom", "Sexe", "Age", "Menage",
      "Telephone", "Statut", "Handicap", "Vulnerabilites", "Difficultes", "Besoins", "Service", "Reference",
      "Urgence", "Suite", "Observations", "Consentement", "Media", "Photos", "Audio", "Qualite", "Enqueteur", "Latitude", "Longitude"];
    var lignes = [entetes.join(";")];
    etat.fiches.forEach(function (f) {
      lignes.push([
        f.code, f.date, f.programme, f.typeFiche, f.zone, f.site, f.anonyme ? "anonymise" : f.nom, f.sexe,
        f.age, f.menage, f.telephone, f.statut, f.handicap, (f.vulnerabilites || []).join(" "),
        '"' + String(f.difficulte || "").replace(/"/g, '""') + '"', (f.besoins || []).join(" "),
        f.service, f.reference, f.urgence, f.suite,
        '"' + String(f.observation || "").replace(/"/g, '""').replace(/\r?\n/g, " ") + '"',
        f.consentement ? "oui" : "non", f.consentementMedia ? "oui" : "non",
        (f.photos || []).length, f.audio ? "oui" : "non", f.qualite || 0, f.enqueteur,
        f.position ? f.position.lat : "", f.position ? f.position.lon : ""
      ].join(";"));
    });
    telecharger("\ufeff" + lignes.join("\r\n"), "text/csv;charset=utf-8", "beneficiaires_" + jour() + ".csv");
    message("messageSync", "Export des bénéficiaires téléchargé.", true);
  }

  function csvTemoignages() {
    if (!etat.temoignages.length) { message("messageSync", "Aucun témoignage à exporter.", false); return; }
    var lignes = [["Date", "Programme", "Zone", "Theme", "Texte", "Anonyme"].join(";")];
    etat.temoignages.forEach(function (x) {
      lignes.push([x.date, x.programme, x.zone, '"' + String(x.theme).replace(/"/g, '""') + '"',
        '"' + String(x.texte).replace(/"/g, '""').replace(/\r?\n/g, " ") + '"', x.anonyme ? "oui" : "non"].join(";"));
    });
    telecharger("\ufeff" + lignes.join("\r\n"), "text/csv;charset=utf-8", "temoignages_" + jour() + ".csv");
    message("messageSync", "Export des témoignages téléchargé.", true);
  }

  $("#btnCsv").addEventListener("click", csvBeneficiaires);
  $("#btnCsvTemoins").addEventListener("click", csvTemoignages);

  $("#btnJson").addEventListener("click", function () {
    var paquet = { version: 2, organisation: R.organisation.sigle, exporte: new Date().toISOString(), fiches: etat.fiches, temoignages: etat.temoignages };
    telecharger(JSON.stringify(paquet, null, 1), "application/json", "sauvegarde_collecte_" + jour() + ".json");
    message("messageSync", "Sauvegarde complète exportée.", true);
  });

  $("#btnImporter").addEventListener("click", function () { $("#fichierImport").click(); });
  $("#fichierImport").addEventListener("change", function (ev) {
    var fichier = ev.target.files && ev.target.files[0];
    if (!fichier) return;
    var lecteur = new FileReader();
    lecteur.onload = function () {
      try {
        var contenu = JSON.parse(lecteur.result);
        var ajouts = 0;
        (contenu.fiches || []).forEach(function (f) {
          if (!etat.fiches.some(function (x) { return x.id === f.id || x.code === f.code; })) { etat.fiches.push(f); ecrire("fiches", f); ajouts++; }
        });
        (contenu.temoignages || []).forEach(function (x) {
          if (!etat.temoignages.some(function (y) { return y.id === x.id; })) { etat.temoignages.push(x); ecrire("temoignages", x); ajouts++; }
        });
        rendreBeneficiaires();
        rendreTableau();
        rendreTemoignages();
        message("messageSync", ajouts + " enregistrement(s) importé(s).", true);
      } catch (e) {
        message("messageSync", "Fichier illisible : ce n'est pas une sauvegarde de la plateforme.", false);
      }
    };
    lecteur.readAsText(fichier);
  });

  $("#btnImprimer").addEventListener("click", function () { window.print(); });

  /* ---------- synchronisation ---------- */
  $("#btnSync").addEventListener("click", function () {
    var attente = etat.fiches.filter(function (f) { return !f.synchronise; });
    if (!attente.length) { message("messageSync", "Toutes les fiches sont déjà envoyées.", true); return; }
    if (!etat.reglages.serveur || !etat.reglages.jeton) {
      message("messageSync", "Renseignez l'adresse du serveur et le jeton dans Paramètres.", false);
      return;
    }
    var reussies = 0, echecs = 0, restant = attente.length;
    $("#btnSync").disabled = true;
    attente.forEach(function (f) {
      var corps = {
        fiche: {
          id: f.id, code: f.code, date: f.date, programme: f.programme, type: f.typeFiche,
          zone: f.zone, site: f.site, nom: f.anonyme ? "" : f.nom, sexe: f.sexe, age: f.age,
          menage: f.menage, telephone: f.anonyme ? "" : f.telephone, statut: f.statut,
          vulnerabilites: (f.vulnerabilites || []).join(","), besoins: (f.besoins || []).join(","),
          service: f.service, urgence: f.urgence, observation: f.observation, enqueteur: f.enqueteur,
          consentement: true, qualite: f.qualite, position: f.position, cree: f.cree
        },
        medias: (f.photos || []).map(function (p) { return { type: "photo", donnee: p }; })
          .concat(f.audio ? [f.audio] : [])
      };
      fetch(etat.reglages.serveur.replace(/\/$/, "") + "/api/fiches", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + etat.reglages.jeton },
        body: JSON.stringify(corps)
      }).then(function (r) {
        if (!r.ok) throw new Error("refus " + r.status);
        f.synchronise = true;
        reussies++;
        return ecrire("fiches", f);
      }).catch(function () { echecs++; }).then(function () {
        if (--restant === 0) {
          $("#btnSync").disabled = false;
          rendreRapports();
          rendreTableau();
          if (echecs) message("messageSync", reussies + " envoyée(s), " + echecs + " en échec. Elles restent sur l'appareil et repartiront au prochain envoi.", false);
          else message("messageSync", reussies + " fiche(s) transmise(s) au serveur.", true);
        }
      });
    });
  });

  /* ---------- paramètres ---------- */
  function rendreReglages() {
    $("#serveur").value = etat.reglages.serveur || "";
    $("#jeton").value = etat.reglages.jeton || "";
    $("#emailSuperviseur").value = etat.reglages.email || "";
    $("#dureeConservation").value = etat.reglages.conservation || 24;
    $("#notePurge").textContent = etat.fiches.filter(function (f) { return f.synchronise; }).length +
      " fiche(s) déjà envoyée(s) peuvent être retirées de l'appareil.";
  }

  $("#btnReglages").addEventListener("click", function () {
    var serveur = $("#serveur").value.trim();
    if (serveur && !/^https:\/\//.test(serveur)) {
      message("messageReglages", "L'adresse doit commencer par https://", false);
      return;
    }
    etat.reglages.serveur = serveur;
    etat.reglages.jeton = $("#jeton").value.trim();
    etat.reglages.email = $("#emailSuperviseur").value.trim();
    etat.reglages.conservation = Number($("#dureeConservation").value) || 24;
    sauverReglages().then(function () {
      message("messageReglages", "Paramètres enregistrés sur cet appareil.", true);
      rendreRapports();
    });
  });

  $("#btnPurger").addEventListener("click", function () {
    var envoyees = etat.fiches.filter(function (f) { return f.synchronise; });
    if (!envoyees.length) { message("messageReglages", "Aucune fiche envoyée à purger.", false); return; }
    if (!window.confirm("Retirer " + envoyees.length + " fiche(s) déjà transmise(s) de cet appareil ?")) return;
    var restant = envoyees.length;
    envoyees.forEach(function (f) {
      supprimer("fiches", f.id).then(function () {
        etat.fiches = etat.fiches.filter(function (x) { return x.id !== f.id; });
        if (--restant === 0) {
          rendreBeneficiaires();
          rendreTableau();
          rendreReglages();
          message("messageReglages", "Fiches envoyées retirées de l'appareil.", true);
        }
      });
    });
  });

  /* ---------- langue et réseau ---------- */
  $("#btnLangue").addEventListener("click", function () {
    etat.langue = etat.langue === "fr" ? "en" : "fr";
    appliquerTraductions();
    remplirListes();
    rendreTableau();
    rendreBeneficiaires();
    rendreTemoignages();
    rendreZones();
    rendreRapports();
    rendreReglages();
  });

  window.addEventListener("online", appliquerTraductions);
  window.addEventListener("offline", appliquerTraductions);

  /* ---------- démarrage ---------- */
  function demarrer() {
    ouvrirBase().then(function () {
      return Promise.all([lireTout("fiches"), lireTout("temoignages"), lireReglages()]);
    }).then(function (resultats) {
      etat.fiches = (resultats[0] || []).sort(function (a, b) { return (b.cree || "").localeCompare(a.cree || ""); });
      etat.temoignages = (resultats[1] || []).sort(function (a, b) { return (b.id || "").localeCompare(a.id || ""); });
      if (resultats[2]) etat.reglages = Object.assign(etat.reglages, resultats[2]);
      finaliserDemarrage();
    }).catch(function () {
      document.body.insertAdjacentHTML("afterbegin",
        "<p style='background:#FCEEEE;color:#8C2A2A;padding:12px;margin:0;text-align:center'>Le stockage local est indisponible dans ce navigateur : les fiches ne pourront pas être conservées.</p>");
      finaliserDemarrage();
    });
  }

  function finaliserDemarrage() {
    window.ETAT_PLATEFORME = etat;
    appliquerTraductions();
    remplirListes();
    $("#date").value = jour();
    $("#enqueteur").value = etat.reglages.enqueteur || "";
    afficherEtape(1);
    rendreTableau();
    rendreBeneficiaires();
    rendreTemoignages();
    rendreZones();
    rendreRapports();
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
  }

  document.addEventListener("DOMContentLoaded", demarrer);
})();
