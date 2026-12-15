CREATE OR REPLACE EDITIONABLE FUNCTION "SCOLARITE"."CALCULER_MOYENNE" (
    p_id_inscription NUMBER
)
RETURN NUMBER
IS
    v_moyenne NUMBER;
BEGIN
    SELECT ROUND(
        SUM(n.valeur_note * m.coefficient) /
        NULLIF(SUM(m.coefficient), 0), 2
    )
    INTO v_moyenne
    FROM notes n
    JOIN modules m ON m.id_module = n.id_module
    WHERE n.id_inscription = p_id_inscription
      AND n.session_eval = 'NORMALE';

    RETURN NVL(v_moyenne, 0);
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."AFFICHER_CLASSEMENT" 
IS
    CURSOR c_classement IS
        SELECT
            r.ID_RESULTAT,
            e.NOM,
            e.PRENOM,
            f.CODE_FILIERE,
            r.MOYENNE,
            DENSE_RANK() OVER (
                PARTITION BY i.ID_FILIERE
                ORDER BY r.MOYENNE DESC
            ) AS NO_RANG
        FROM RESULTATS r
        JOIN INSCRIPTIONS i
            ON i.ID_INSCRIPTION = r.ID_INSCRIPTION
        JOIN ETUDIANTS e
            ON e.ID_ETUDIANT = i.ID_ETUDIANT
        JOIN FILIERES f
            ON f.ID_FILIERE = i.ID_FILIERE
        ORDER BY f.CODE_FILIERE, NO_RANG;

BEGIN
    FOR r IN c_classement LOOP

        UPDATE RESULTATS
        SET RANG = r.NO_RANG
        WHERE ID_RESULTAT = r.ID_RESULTAT;

        DBMS_OUTPUT.PUT_LINE(
            r.CODE_FILIERE || ' | ' ||
            r.NOM || ' ' || r.PRENOM ||
            ' | Moyenne: ' || r.MOYENNE ||
            ' | Rang: ' || r.NO_RANG
        );

    END LOOP;

    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Classement termine.');

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."AFFICHER_ETUDIANTS_FILIERE" (
    p_code_filiere IN filieres.code_filiere%TYPE
)
IS
    CURSOR c_etudiants IS
        SELECT e.*
        FROM etudiants e
        JOIN inscriptions i
            ON i.id_etudiant = e.id_etudiant
        JOIN filieres f
            ON f.id_filiere = i.id_filiere
        WHERE f.code_filiere = p_code_filiere;

    v_etudiant etudiants%ROWTYPE;

BEGIN
    OPEN c_etudiants;

    LOOP
        FETCH c_etudiants INTO v_etudiant;
        EXIT WHEN c_etudiants%NOTFOUND;

        DBMS_OUTPUT.PUT_LINE(
            'ID: ' || v_etudiant.id_etudiant ||
            ' | Nom: ' || v_etudiant.nom ||
            ' | Prenom: ' || v_etudiant.prenom
        );
    END LOOP;

    CLOSE c_etudiants;

EXCEPTION
    WHEN OTHERS THEN
        IF c_etudiants%ISOPEN THEN
            CLOSE c_etudiants;
        END IF;
        RAISE;
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."ENREGISTRER_NOTE" (
    p_id_inscription IN NUMBER,
    p_id_module      IN NUMBER,
    p_session_eval   IN VARCHAR2,
    p_valeur_note    IN NUMBER
)
IS
    e_note_invalide EXCEPTION;
    v_id_note notes.id_note%TYPE;
BEGIN
    -- Verification de la note
    IF p_valeur_note IS NULL
       OR p_valeur_note < 0
       OR p_valeur_note > 20 THEN
        RAISE e_note_invalide;
    END IF;

    -- Une seule session : NORMALE
    IF p_session_eval IS NULL
       OR UPPER(TRIM(p_session_eval)) <> 'NORMALE' THEN
        RAISE e_note_invalide;
    END IF;

    BEGIN
        SELECT id_note
        INTO v_id_note
        FROM notes
        WHERE id_inscription = p_id_inscription
          AND id_module = p_id_module
          AND session_eval = 'NORMALE'
        FOR UPDATE;

        UPDATE notes
        SET valeur_note = p_valeur_note
        WHERE id_note = v_id_note;

        DBMS_OUTPUT.PUT_LINE('Note mise a jour');

    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            INSERT INTO notes (
                id_note,
                id_inscription,
                id_module,
                session_eval,
                valeur_note
            )
            VALUES (
                SEQ_NOTES.NEXTVAL,
                p_id_inscription,
                p_id_module,
                'NORMALE',
                p_valeur_note
            );

            DBMS_OUTPUT.PUT_LINE('Note enregistree');
    END;

    COMMIT;

EXCEPTION
    WHEN e_note_invalide THEN
        ROLLBACK;
        RAISE_APPLICATION_ERROR(
            -20021,
            'Note invalide : la note doit etre entre 0 et 20 et la session doit etre NORMALE.'
        );

    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."GENERER_RESULTATS" 
IS
    CURSOR c_inscriptions IS
        SELECT i.ID_INSCRIPTION
        FROM INSCRIPTIONS i
        WHERE EXISTS (
            SELECT 1
            FROM NOTES n
            WHERE n.ID_INSCRIPTION = i.ID_INSCRIPTION
              AND n.SESSION_EVAL = 'NORMALE'
        );

    v_moyenne NUMBER;
    v_nb_modules NUMBER;
    v_decision VARCHAR2(10);

BEGIN
    FOR r IN c_inscriptions LOOP

        v_moyenne := CALCULER_MOYENNE(r.ID_INSCRIPTION);

        SELECT COUNT(DISTINCT n.ID_MODULE)
        INTO v_nb_modules
        FROM NOTES n
        WHERE n.ID_INSCRIPTION = r.ID_INSCRIPTION
          AND n.SESSION_EVAL = 'NORMALE'
          AND n.VALEUR_NOTE >= 10;

        IF v_moyenne >= 10 THEN
            v_decision := 'ADMIS';
        ELSIF v_moyenne >= 5 THEN
            v_decision := 'RATTRAPAGE';
        ELSE
            v_decision := 'AJOURNE';
        END IF;

        UPDATE RESULTATS
        SET MOYENNE = v_moyenne,
            NB_MODULES_VALIDES = v_nb_modules,
            DECISION = v_decision,
            DATE_CALCUL = SYSDATE
        WHERE ID_INSCRIPTION = r.ID_INSCRIPTION;

        IF SQL%ROWCOUNT = 0 THEN
            INSERT INTO RESULTATS (
                ID_INSCRIPTION,
                MOYENNE,
                NB_MODULES_VALIDES,
                DECISION,
                PUBLIE,
                DATE_CALCUL
            )
            VALUES (
                r.ID_INSCRIPTION,
                v_moyenne,
                v_nb_modules,
                v_decision,
                'N',
                SYSDATE
            );
        END IF;

    END LOOP;

    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Generation des resultats terminee.');

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."GENERER_RESULTATS_ANNEE" (
    p_annee IN VARCHAR2
)
IS
    CURSOR c_inscriptions IS
        SELECT i.ID_INSCRIPTION
        FROM INSCRIPTIONS i
        WHERE i.ANNEE_UNIV = p_annee
          AND EXISTS (
              SELECT 1
              FROM NOTES n
              WHERE n.ID_INSCRIPTION = i.ID_INSCRIPTION
                AND n.SESSION_EVAL = 'NORMALE'
          );

    v_moyenne NUMBER;
    v_nb_modules NUMBER;
    v_decision VARCHAR2(20);

BEGIN
    IF p_annee IS NULL THEN
        RAISE_APPLICATION_ERROR(
            -20031,
            'Veuillez saisir une annee universitaire.'
        );
    END IF;

    FOR r IN c_inscriptions LOOP

        v_moyenne := CALCULER_MOYENNE(r.ID_INSCRIPTION);

        SELECT COUNT(DISTINCT ID_MODULE)
        INTO v_nb_modules
        FROM NOTES
        WHERE ID_INSCRIPTION = r.ID_INSCRIPTION
          AND SESSION_EVAL = 'NORMALE'
          AND VALEUR_NOTE >= 10;

        IF v_moyenne >= 10 THEN
            v_decision := 'ADMIS';
        ELSIF v_moyenne >= 5 THEN
            v_decision := 'RATTRAPAGE';
        ELSE
            v_decision := 'AJOURNE';
        END IF;

        UPDATE RESULTATS
        SET MOYENNE = v_moyenne,
            NB_MODULES_VALIDES = v_nb_modules,
            DECISION = v_decision,
            DATE_CALCUL = SYSDATE
        WHERE ID_INSCRIPTION = r.ID_INSCRIPTION;

        IF SQL%ROWCOUNT = 0 THEN
            INSERT INTO RESULTATS (
                ID_INSCRIPTION,
                MOYENNE,
                NB_MODULES_VALIDES,
                DECISION,
                PUBLIE,
                DATE_CALCUL
            )
            VALUES (
                r.ID_INSCRIPTION,
                v_moyenne,
                v_nb_modules,
                v_decision,
                'N',
                SYSDATE
            );
        END IF;

    END LOOP;

    COMMIT;

    DBMS_OUTPUT.PUT_LINE(
        'Resultats generes pour l''annee : ' || p_annee
    );

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."INSCRIRE_ETUDIANT" (
    p_id_etudiant IN NUMBER,
    p_code_filiere IN VARCHAR2,
    p_annee IN VARCHAR2
)
IS
    e_inscription_invalide EXCEPTION;

    v_id_etu etudiants.id_etudiant%TYPE;
    v_id_fil filieres.id_filiere%TYPE;
    v_count NUMBER;

BEGIN
    IF p_id_etudiant IS NULL
       OR p_code_filiere IS NULL
       OR p_annee IS NULL THEN
        RAISE e_inscription_invalide;
    END IF;

    SELECT id_etudiant
    INTO v_id_etu
    FROM etudiants
    WHERE id_etudiant = p_id_etudiant;

    SELECT id_filiere
    INTO v_id_fil
    FROM filieres
    WHERE code_filiere = p_code_filiere;

    SELECT COUNT(*)
    INTO v_count
    FROM inscriptions
    WHERE id_etudiant = p_id_etudiant
      AND annee_univ = p_annee;

    IF v_count > 0 THEN
        RAISE e_inscription_invalide;
    END IF;

    INSERT INTO inscriptions (
        id_etudiant, id_filiere, annee_univ
    )
    VALUES (
        v_id_etu, v_id_fil, p_annee
    );

    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Inscription reussie');

EXCEPTION
    WHEN e_inscription_invalide THEN
        ROLLBACK;
        RAISE_APPLICATION_ERROR(
            -20013,
            'Inscription invalide : donnees manquantes ou etudiant deja inscrit.'
        );

    WHEN NO_DATA_FOUND THEN
        ROLLBACK;
        RAISE_APPLICATION_ERROR(
            -20012,
            'Etudiant ou filiere introuvable.'
        );

    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END;
/
