/**
 * Référentiel de la plateforme de collecte.
 * Programmes, zones, vulnérabilités, services et traductions.
 * Aucune donnée personnelle ici : uniquement les paramètres de travail.
 */
window.REFERENTIEL = {
  organisation: {
    nom: "Green Hope Initiative for Development",
    sigle: "GHID",
    ville: "Goma",
    province: "Nord-Kivu",
    pays: "RDC",
    email: "info@ghidcongo.org",
    telephones: ["+243 995 781 106", "+243 998 538 936"]
  },

  programmes: [
    { id: "paix", fr: "Paix et leadership", en: "Peace and leadership", code: "PAI" },
    { id: "autonomisation", fr: "Autonomisation des jeunes et des femmes", en: "Youth and women empowerment", code: "AUT" },
    { id: "environnement", fr: "Environnement et climat", en: "Environment and climate", code: "ENV" },
    { id: "sante", fr: "Communication pour la santé", en: "Health communication", code: "SAN" }
  ],

  zones: [
    { id: "goma-kyeshero", fr: "Goma · Kyeshero", en: "Goma · Kyeshero", code: "GOM", niveau: "modere",
      frDifficultes: ["Densité de population élevée", "Mobilité fréquente des ménages", "Accès facile en saison sèche"],
      enDifficultes: ["High population density", "Frequent household mobility", "Easy access in dry season"] },
    { id: "goma-katindo", fr: "Goma · Katindo", en: "Goma · Katindo", code: "GOM", niveau: "modere",
      frDifficultes: ["Marché informel dense", "Peu de repères d'adresse", "Horaires de travail variables"],
      enDifficultes: ["Dense informal market", "Few address landmarks", "Variable working hours"] },
    { id: "nyira-est", fr: "Nyiragongo · Est", en: "Nyiragongo · East", code: "NYI", niveau: "eleve",
      frDifficultes: ["Routes dégradées en saison des pluies", "Zone volcanique : évacuations possibles", "Réseau téléphonique instable"],
      enDifficultes: ["Degraded roads in rainy season", "Volcanic area: possible evacuations", "Unstable phone network"] },
    { id: "nyira-mudja", fr: "Nyiragongo · Mudja", en: "Nyiragongo · Mudja", code: "NYI", niveau: "critique",
      frDifficultes: ["Présence de groupes armés signalée", "Accès escorté obligatoire", "Femmes isolées, faible mobilité"],
      enDifficultes: ["Armed groups reported", "Escorted access mandatory", "Isolated women, low mobility"] },
    { id: "nyira-buhumba", fr: "Nyiragongo · Buhumba", en: "Nyiragongo · Buhumba", code: "NYI", niveau: "eleve",
      frDifficultes: ["Distance de la base supérieure à deux heures", "Peu d'eau potable", "Retours de déplacés récents"],
      enDifficultes: ["Over two hours from base", "Little drinking water", "Recent returnees"] },
    { id: "goma-nord", fr: "Goma · Nord (déplacés)", en: "Goma · North (displaced)", code: "GOM", niveau: "eleve",
      frDifficultes: ["Sites de déplacés surpeuplés", "Mouvements quotidiens entre sites", "Risque de doublons d'enregistrement"],
      enDifficultes: ["Overcrowded displacement sites", "Daily movement between sites", "Duplicate registration risk"] }
  ],

  vulnerabilites: [
    { id: "femme-chef", fr: "Femme cheffe de ménage", en: "Female-headed household" },
    { id: "enfant-seul", fr: "Enfant non accompagné", en: "Unaccompanied child" },
    { id: "enceinte", fr: "Femme enceinte ou allaitante", en: "Pregnant or breastfeeding" },
    { id: "handicap", fr: "Handicap ou maladie chronique", en: "Disability or chronic illness" },
    { id: "personne-agee", fr: "Personne âgée isolée", en: "Isolated older person" },
    { id: "deplace-recent", fr: "Déplacement récent (moins de 3 mois)", en: "Recently displaced (under 3 months)" },
    { id: "sans-abri", fr: "Sans abri stable", en: "No stable shelter" },
    { id: "violence", fr: "Exposition à des violences", en: "Exposure to violence" },
    { id: "sans-papier", fr: "Sans pièce d'identité", en: "No identity document" },
    { id: "sous-alimente", fr: "Sous-alimentation constatée", en: "Observed malnutrition" }
  ],

  besoins: [
    { id: "eau", fr: "Eau potable", en: "Drinking water" },
    { id: "nourriture", fr: "Nourriture", en: "Food" },
    { id: "abri", fr: "Abri ou bâche", en: "Shelter or tarpaulin" },
    { id: "sante", fr: "Soins de santé", en: "Health care" },
    { id: "education", fr: "Scolarisation des enfants", en: "Children's schooling" },
    { id: "formation", fr: "Formation professionnelle", en: "Vocational training" },
    { id: "argent", fr: "Activité génératrice de revenus", en: "Income-generating activity" },
    { id: "protection", fr: "Protection et écoute", en: "Protection and listening" },
    { id: "papiers", fr: "Documents d'identité", en: "Identity documents" },
    { id: "assainissement", fr: "Assainissement et hygiène", en: "Sanitation and hygiene" }
  ],

  services: [
    { id: "ecoute", fr: "Écoute et orientation", en: "Listening and referral" },
    { id: "sensibilisation", fr: "Sensibilisation communautaire", en: "Community awareness" },
    { id: "formation", fr: "Session de formation", en: "Training session" },
    { id: "appui", fr: "Appui matériel ponctuel", en: "One-off material support" },
    { id: "reference", fr: "Référencement partenaire", en: "Partner referral" },
    { id: "aucun", fr: "Aucun service aujourd'hui", en: "No service today" }
  ],

  consentement: {
    fr: "Nous recueillons vos informations pour vous orienter vers les services adaptés et rendre compte de nos activités. Votre nom et votre téléphone ne sont communiqués à personne sans votre accord. Vous pouvez refuser, demander à voir votre fiche, la corriger ou la faire effacer à tout moment auprès de l'équipe GHID.",
    en: "We collect your information to refer you to suitable services and to report on our work. Your name and phone number are never shared without your agreement. You may refuse, ask to see your record, correct it or have it deleted at any time by contacting the GHID team."
  },

  traductions: {
    fr: {
      skip: "Aller au contenu", appName: "GHID · Collecte humanitaire",
      appTag: "Enregistrement des bénéficiaires et des témoignages · Goma et Nyiragongo",
      online: "en ligne", offline: "hors réseau",
      navDashboard: "Tableau de bord", navCollect: "Nouvel enregistrement", navBenef: "Bénéficiaires",
      navTesti: "Témoignages", navZones: "Zones", navReports: "Rapports", navSettings: "Paramètres",
      dashTitle: "Situation de la collecte", actionNew: "Nouvel enregistrement",
      kpiBenef: "Bénéficiaires enregistrés", kpiFemmes: "Part de femmes", kpiTemoins: "Témoignages recueillis",
      kpiAttente: "En attente de synchronisation", kpiQualite: "Qualité moyenne des fiches", kpiConsent: "Consentements documentés",
      byProgram: "Répartition par programme", byZone: "Répartition par zone", alerts: "Points de vigilance",
      collectTitle: "Nouvel enregistrement", collectSub: "Quatre étapes, enregistrées sur l'appareil même sans réseau.",
      step1: "Identité", step2: "Zone et vulnérabilités", step3: "Besoins et services", step4: "Consentement et preuves",
      legendIdentity: "Identité du bénéficiaire", fieldProgram: "Programme", fieldRecordType: "Type de fiche",
      optRegister: "Enregistrement", optFollowup: "Suivi", optReferral: "Référencement",
      fieldCode: "Code bénéficiaire", fieldDate: "Date", fieldName: "Nom et prénom", fieldSex: "Sexe",
      optF: "Femme", optM: "Homme", optNP: "Non précisé", fieldAge: "Âge", fieldHousehold: "Taille du ménage",
      fieldPhone: "Téléphone", fieldAgent: "Enquêteur", fieldLang: "Langue de l'entretien",
      legendZone: "Zone et vulnérabilités", fieldZone: "Zone d'intervention", fieldSite: "Site ou quartier",
      fieldStatus: "Statut de la personne", stResident: "Résident", stDisplaced: "Personne déplacée",
      stReturned: "Retournée", stRefugee: "Réfugiée", stHost: "Famille d'accueil",
      fieldDisability: "Situation de handicap", optNo: "Non", optYes: "Oui", optUnknown: "Non précisé",
      fieldVulnerabilities: "Vulnérabilités constatées", fieldConstraints: "Difficultés d'accès et contraintes du terrain",
      fieldGps: "Coordonnées", actionPosition: "Relever la position",
      legendNeeds: "Besoins et services reçus", fieldNeeds: "Besoins exprimés, par ordre d'urgence",
      fieldService: "Service reçu aujourd'hui", fieldReferral: "Référencement vers un partenaire",
      fieldObservation: "Observations de l'enquêteur", fieldUrgency: "Niveau d'urgence",
      urLow: "Faible", urMedium: "Moyen", urHigh: "Élevé", urCritical: "Critique",
      fieldFollowup: "Suite à donner", fuNone: "Aucune", fuVisit: "Visite de suivi", fuReferral: "Référencement", fuAssistance: "Assistance matérielle",
      legendConsent: "Consentement et preuves", consentCheck: "La personne a compris et accepte l'enregistrement de ses données.",
      consentMedia: "Elle accepte la photo ou l'enregistrement audio.",
      consentAnon: "Fiche anonymisée : aucun nom, aucun téléphone conservé.",
      fieldPhotos: "Photos justificatives", fieldAudio: "Témoignage audio", actionRecord: "Enregistrer un témoignage",
      fieldQuality: "Qualité de la fiche", actionPrevious: "Précédent", actionNext: "Suivant",
      actionSave: "Enregistrer la fiche", benefTitle: "Bénéficiaires",
      thCode: "Code", thDate: "Date", thProgram: "Programme", thZone: "Zone", thQuality: "Qualité", thState: "État",
      testiTitle: "Témoignages", testiSub: "Paroles de bénéficiaires, avec consentement et anonymisation.",
      testiTheme: "Thème du témoignage", testiText: "Paroles recueillies",
      testiAnon: "Publier sans nom ni élément identifiant.", testiSave: "Enregistrer le témoignage",
      testiList: "Témoignages enregistrés",
      zonesTitle: "Zones et difficultés", zonesSub: "Couverture, contraintes d'accès et priorité d'intervention.",
      reportsTitle: "Rapports et exports", reportsSub: "Données prêtes pour les bailleurs et les réunions de coordination.",
      reportsExports: "Exports", reportsNote: "CSV ouvre dans Excel ; la sauvegarde JSON permet de transmettre les fiches au superviseur par clé USB ou WhatsApp.",
      reportsSync: "Synchronisation", actionSync: "Envoyer au serveur",
      settingsTitle: "Paramètres", settingsSub: "Serveur, identité de l'enquêteur, langues et protection des données.",
      settingsServer: "Connexion au serveur", fieldServer: "Adresse du serveur", fieldToken: "Jeton d'enquêteur",
      fieldEmail: "Adresse de centralisation", actionSaveSettings: "Enregistrer les paramètres",
      settingsData: "Protection des données",
      dataRule1: "Le consentement est obligatoire avant tout enregistrement.",
      dataRule2: "Une fiche anonymisée ne conserve ni nom ni téléphone.",
      dataRule3: "Les photos et audios restent sur l'appareil jusqu'à l'envoi.",
      dataRule4: "Les exports doivent être contrôlés avant transmission à un tiers.",
      fieldRetention: "Durée de conservation des médias (mois)", actionPurge: "Purger les fiches envoyées",
      settingsAbout: "À propos", footerLine: "Plateforme de collecte humanitaire · données protégées · fonctionnement hors réseau"
    },
    en: {
      skip: "Skip to content", appName: "GHID · Humanitarian data collection",
      appTag: "Beneficiary and testimony registration · Goma and Nyiragongo",
      online: "online", offline: "offline",
      navDashboard: "Dashboard", navCollect: "New record", navBenef: "Beneficiaries",
      navTesti: "Testimonies", navZones: "Zones", navReports: "Reports", navSettings: "Settings",
      dashTitle: "Collection status", actionNew: "New record",
      kpiBenef: "Registered beneficiaries", kpiFemmes: "Share of women", kpiTemoins: "Testimonies collected",
      kpiAttente: "Awaiting synchronisation", kpiQualite: "Average record quality", kpiConsent: "Documented consent",
      byProgram: "By programme", byZone: "By zone", alerts: "Points of attention",
      collectTitle: "New record", collectSub: "Four steps, saved on the device even without network.",
      step1: "Identity", step2: "Zone and vulnerabilities", step3: "Needs and services", step4: "Consent and evidence",
      legendIdentity: "Beneficiary identity", fieldProgram: "Programme", fieldRecordType: "Record type",
      optRegister: "Registration", optFollowup: "Follow-up", optReferral: "Referral",
      fieldCode: "Beneficiary code", fieldDate: "Date", fieldName: "Full name", fieldSex: "Sex",
      optF: "Woman", optM: "Man", optNP: "Not specified", fieldAge: "Age", fieldHousehold: "Household size",
      fieldPhone: "Phone", fieldAgent: "Enumerator", fieldLang: "Interview language",
      legendZone: "Zone and vulnerabilities", fieldZone: "Intervention zone", fieldSite: "Site or neighbourhood",
      fieldStatus: "Person's status", stResident: "Resident", stDisplaced: "Displaced person",
      stReturned: "Returnee", stRefugee: "Refugee", stHost: "Host family",
      fieldDisability: "Disability status", optNo: "No", optYes: "Yes", optUnknown: "Not specified",
      fieldVulnerabilities: "Observed vulnerabilities", fieldConstraints: "Access constraints and field difficulties",
      fieldGps: "Coordinates", actionPosition: "Capture position",
      legendNeeds: "Needs and services received", fieldNeeds: "Needs expressed, by urgency",
      fieldService: "Service received today", fieldReferral: "Referral to a partner",
      fieldObservation: "Enumerator observations", fieldUrgency: "Urgency level",
      urLow: "Low", urMedium: "Medium", urHigh: "High", urCritical: "Critical",
      fieldFollowup: "Follow-up", fuNone: "None", fuVisit: "Follow-up visit", fuReferral: "Referral", fuAssistance: "Material assistance",
      legendConsent: "Consent and evidence", consentCheck: "The person understood and agrees to the recording of their data.",
      consentMedia: "They agree to a photo or audio recording.",
      consentAnon: "Anonymised record: no name, no phone number kept.",
      fieldPhotos: "Supporting photos", fieldAudio: "Audio testimony", actionRecord: "Record a testimony",
      fieldQuality: "Record quality", actionPrevious: "Previous", actionNext: "Next",
      actionSave: "Save record", benefTitle: "Beneficiaries",
      thCode: "Code", thDate: "Date", thProgram: "Programme", thZone: "Zone", thQuality: "Quality", thState: "Status",
      testiTitle: "Testimonies", testiSub: "Beneficiary voices, with consent and anonymisation.",
      testiTheme: "Testimony theme", testiText: "Collected words",
      testiAnon: "Publish without name or identifying detail.", testiSave: "Save testimony",
      testiList: "Saved testimonies",
      zonesTitle: "Zones and difficulties", zonesSub: "Coverage, access constraints and priority.",
      reportsTitle: "Reports and exports", reportsSub: "Data ready for donors and coordination meetings.",
      reportsExports: "Exports", reportsNote: "CSV opens in Excel; the JSON backup transfers records to the supervisor by USB key or WhatsApp.",
      reportsSync: "Synchronisation", actionSync: "Send to server",
      settingsTitle: "Settings", settingsSub: "Server, enumerator identity, languages and data protection.",
      settingsServer: "Server connection", fieldServer: "Server address", fieldToken: "Enumerator token",
      fieldEmail: "Centralisation address", actionSaveSettings: "Save settings",
      settingsData: "Data protection",
      dataRule1: "Consent is required before any registration.",
      dataRule2: "An anonymised record keeps no name or phone number.",
      dataRule3: "Photos and audio stay on the device until sent.",
      dataRule4: "Exports must be reviewed before sharing with a third party.",
      fieldRetention: "Media retention (months)", actionPurge: "Purge sent records",
      settingsAbout: "About", footerLine: "Humanitarian data collection platform · protected data · works offline"
    }
  }
};

/* ------------------------------------------------------------------
   Profil institutionnel : faits repris du site officiel ghidcongo.org
   (fondation, programmes, partenaires, chiffres publiés).
------------------------------------------------------------------ */
window.REFERENTIEL.profil = {
  nom: "Green Hope Initiative for Development",
  sigle: "GHID",
  mission: "Fondée le 14 février 2022 à Goma par de jeunes leaders du Nord-Kivu, GHID agit avec les femmes, les familles déplacées et les communautés locales pour la paix, des moyens de subsistance dignes, un environnement sain et une meilleure santé.",
  vision: "Cultiver la paix, éveiller l'esprit critique et bâtir des communautés résilientes : les jeunes de Goma ont traversé la guerre, les déplacements et les éruptions du Nyiragongo, et ce sont eux qui reconstruiront.",
  historique: "Organisation à but non lucratif basée à Goma, active depuis février 2022 dans le Nord-Kivu. Approche intégrée : conflits, pauvreté, climat et santé sont traités ensemble, chaque activité étant conçue avec les personnes concernées.",
  valeurs: [
    { titre: "Approche intégrée", texte: "Conflits, pauvreté, climat et santé sont liés : les programmes se renforcent mutuellement." },
    { titre: "Conçu avec les communautés", texte: "Chaque activité est bâtie avec les personnes servies, pour qu'elles s'approprient les résultats." },
    { titre: "Équipe expérimentée", texte: "Projets communautaires, communication stratégique, plaidoyer et développement durable." },
    { titre: "Partenariats de confiance", texte: "Collaboration avec des institutions nationales et internationales pour amplifier l'impact." }
  ],
  programmesDetail: {
    paix: "Dialogue communautaire, médiation, éducation aux médias et lutte contre les discours de haine.",
    autonomisation: "Formations professionnelles et entrepreneuriales, mentorat et appui aux activités génératrices de revenus.",
    environnement: "Reboisement, recyclage des déchets, pavés écologiques en plastique et éducation climatique.",
    sante: "Information sanitaire fiable, prévention des violences basées sur le genre, santé sexuelle et reproductive, bien-être mental."
  },
  chiffresPublies: [
    { valeur: "11 440 +", texte: "jeunes, femmes et leaders formés ou mobilisés" },
    { valeur: "69", texte: "projets communautaires réalisés" },
    { valeur: "55", texte: "communautés accompagnées" },
    { valeur: "6 878 +", texte: "arbres plantés" }
  ],
  partenaires: ["Pole Institute", "International Alert", "Yale Model African Union", "Kofi Annan Foundation", "Platform on Disaster Displacement", "Initiatives et Changement · Fondation de Caux"],
  equipe: [
    { nom: "Roger Israel Mutchanga Manara", role: "Direction" },
    { nom: "Joviale Nabakatsia Saasita", role: "Coordination" },
    { nom: "Keren Baraka Ndivito", role: "Programmes" },
    { nom: "Iragi Cirhulwire Elie", role: "Programmes" }
  ],
  contacts: [
    "av. Lubumbashi 007, Kyeshero, Goma, Nord-Kivu, RDC",
    "info@ghidcongo.org",
    "+243 995 781 106",
    "+243 998 538 936"
  ]
};

/* Modèles d'enquête proposés aux équipes de terrain. */
window.REFERENTIEL.enquetes = [
  {
    nom: "Enregistrement de ménage",
    objet: "Fiche de base pour inscrire un ménage et orienter ses besoins prioritaires.",
    programme: "autonomisation", typeFiche: "enregistrement", duree: "20 à 30 minutes",
    sections: [
      { titre: "Identification", questions: ["Nom et prénom", "Sexe", "Âge", "Taille du ménage", "Téléphone", "Pièce d'identité"] },
      { titre: "Situation", questions: ["Statut (résident, déplacé, retourné)", "Site ou quartier", "Date d'arrivée", "Situation de handicap"] },
      { titre: "Besoins", questions: ["Besoins par ordre d'urgence", "Service reçu aujourd'hui", "Référencement partenaire"] },
      { titre: "Consentement", questions: ["Consentement à l'enregistrement", "Consentement photo ou audio", "Anonymisation"] }
    ]
  },
  {
    nom: "Évaluation rapide des besoins",
    objet: "Diagnostic de zone après un déplacement ou une catastrophe, pour prioriser l'intervention.",
    programme: "sante", typeFiche: "enquete", duree: "45 minutes",
    sections: [
      { titre: "Contexte de la zone", questions: ["Accessibilité", "Risques de sécurité", "Services existants"] },
      { titre: "Population", questions: ["Nombre de ménages estimé", "Part de femmes cheffes de ménage", "Enfants non accompagnés"] },
      { titre: "Priorités", questions: ["Eau et assainissement", "Santé", "Abri", "Protection"] }
    ]
  },
  {
    nom: "Suivi post-activité",
    objet: "Vérifier ce que les participants ont retenu et appliqué après une formation ou une sensibilisation.",
    programme: "paix", typeFiche: "suivi", duree: "15 minutes",
    sections: [
      { titre: "Participation", questions: ["Activité suivie", "Date", "Présence effective"] },
      { titre: "Effets", questions: ["Compétence acquise", "Action menée depuis", "Difficultés rencontrées"] },
      { titre: "Suite", questions: ["Besoin d'accompagnement", "Visite de suivi souhaitée"] }
    ]
  },
  {
    nom: "Écoute protection",
    objet: "Recueil confidentiel d'un récit de violence ou de vulnérabilité, avec orientation vers les services.",
    programme: "sante", typeFiche: "ecoute", duree: "30 à 45 minutes",
    sections: [
      { titre: "Cadre de l'écoute", questions: ["Consentement explicite", "Confidentialité expliquée", "Anonymisation systématique"] },
      { titre: "Récit", questions: ["Faits rapportés", "Date et lieu", "Personnes concernées"] },
      { titre: "Orientation", questions: ["Service médical", "Service psychosocial", "Service juridique"] }
    ]
  }
];
