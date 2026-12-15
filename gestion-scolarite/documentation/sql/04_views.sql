CREATE OR REPLACE FORCE EDITIONABLE VIEW "SCOLARITE"."V_ETUDIANTS_TOUT_VALIDE" ("ID_ETUDIANT", "NOM", "PRENOM", "CODE_FILIERE", "NOM_FILIERE", "ANNEE_UNIV") AS 
  SELECT
    e.ID_ETUDIANT,
    e.NOM,
    e.PRENOM,
    f.CODE_FILIERE,
    f.NOM_FILIERE,
    i.ANNEE_UNIV
FROM ETUDIANTS e
JOIN INSCRIPTIONS i
    ON i.ID_ETUDIANT = e.ID_ETUDIANT
JOIN FILIERES f
    ON f.ID_FILIERE = i.ID_FILIERE
WHERE NOT EXISTS (
    SELECT 1
    FROM MODULES m
    WHERE m.ID_FILIERE = i.ID_FILIERE
      AND NOT EXISTS (
          SELECT 1
          FROM NOTES n
          WHERE n.ID_INSCRIPTION = i.ID_INSCRIPTION
            AND n.ID_MODULE = m.ID_MODULE
            AND n.SESSION_EVAL = 'NORMALE'
            AND n.VALEUR_NOTE >= 10
      )
);

CREATE OR REPLACE FORCE EDITIONABLE VIEW "SCOLARITE"."V_HISTORIQUE_NOTES" ("ID_NOTE", "ANCIENNE_VALEUR", "NOUVELLE_VALEUR", "OPERATION", "UTILISATEUR", "DATE_MODIF") AS 
  SELECT
    h.id_note,
    h.ancienne_valeur,
    h.nouvelle_valeur,
    h.operation,
    h.utilisateur,
    h.date_modif
FROM historique_notes h;

CREATE OR REPLACE FORCE EDITIONABLE VIEW "SCOLARITE"."V_RESULTATS_ETUDIANTS" ("ID_ETUDIANT", "NOM", "PRENOM", "CODE_FILIERE", "NOM_FILIERE", "ANNEE_UNIV", "MOYENNE", "NB_MODULES_VALIDES", "DECISION", "RANG", "PUBLIE", "DATE_CALCUL") AS 
  SELECT
    e.id_etudiant,
    e.nom,
    e.prenom,
    f.code_filiere,
    f.nom_filiere,
    i.annee_univ,
    r.moyenne,
    r.nb_modules_valides,
    r.decision,
    r.rang,
    r.publie,
    r.date_calcul
FROM etudiants e
JOIN inscriptions i
    ON i.id_etudiant = e.id_etudiant
JOIN filieres f
    ON f.id_filiere = i.id_filiere
JOIN resultats r
    ON r.id_inscription = i.id_inscription;

CREATE OR REPLACE FORCE EDITIONABLE VIEW "SCOLARITE"."V_TAUX_REUSSITE" ("ID_FILIERE", "CODE_FILIERE", "NOM_FILIERE", "TOTAL_ETUDIANTS", "TOTAL_ADMIS", "TOTAL_AJOURNES", "TAUX_REUSSITE") AS 
  SELECT
    f.id_filiere,
    f.code_filiere,
    f.nom_filiere,
    COUNT(r.id_resultat) AS total_etudiants,
    SUM(CASE WHEN r.decision = 'ADMIS' THEN 1 ELSE 0 END)
        AS total_admis,
    SUM(CASE WHEN r.decision = 'AJOURNE' THEN 1 ELSE 0 END)
        AS total_ajournes,
    ROUND(
        100 * SUM(CASE WHEN r.decision = 'ADMIS' THEN 1 ELSE 0 END)
        / NULLIF(COUNT(r.id_resultat), 0),
        2
    ) AS taux_reussite
FROM filieres f
LEFT JOIN inscriptions i
    ON i.id_filiere = f.id_filiere
LEFT JOIN resultats r
    ON r.id_inscription = i.id_inscription
GROUP BY f.id_filiere, f.code_filiere, f.nom_filiere;
