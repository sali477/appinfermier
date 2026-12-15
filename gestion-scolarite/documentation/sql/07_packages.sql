CREATE OR REPLACE EDITIONABLE PACKAGE "SCOLARITE"."PKG_GESTION_SCOLARITE" AS

    PROCEDURE INSCRIRE_ETUDIANT(
        p_id_etudiant NUMBER,
        p_code_filiere VARCHAR2,
        p_annee VARCHAR2
    );

    PROCEDURE ENREGISTRER_NOTE(
        p_id_inscription NUMBER,
        p_id_module NUMBER,
        p_session_eval VARCHAR2,
        p_valeur_note NUMBER
    );

    PROCEDURE GENERER_RESULTATS;

    -- PROCEDURE NOUVELLE
    PROCEDURE GENERER_RESULTATS_ANNEE(
        p_annee IN VARCHAR2
    );

    PROCEDURE AFFICHER_CLASSEMENT;

    FUNCTION CALCULER_MOYENNE(
        p_id_inscription NUMBER
    ) RETURN NUMBER;

END PKG_GESTION_SCOLARITE;
/
CREATE OR REPLACE EDITIONABLE PACKAGE BODY "SCOLARITE"."PKG_GESTION_SCOLARITE" AS

    PROCEDURE INSCRIRE_ETUDIANT(
        p_id_etudiant NUMBER,
        p_code_filiere VARCHAR2,
        p_annee VARCHAR2
    )
    IS
    BEGIN
        SCOLARITE.INSCRIRE_ETUDIANT(
            p_id_etudiant,
            p_code_filiere,
            p_annee
        );
    END;


    PROCEDURE ENREGISTRER_NOTE(
        p_id_inscription NUMBER,
        p_id_module NUMBER,
        p_session_eval VARCHAR2,
        p_valeur_note NUMBER
    )
    IS
    BEGIN
        SCOLARITE.ENREGISTRER_NOTE(
            p_id_inscription,
            p_id_module,
            p_session_eval,
            p_valeur_note
        );
    END;


    PROCEDURE GENERER_RESULTATS
    IS
    BEGIN
        SCOLARITE.GENERER_RESULTATS;
    END;


    -- NOUVELLE PROCEDURE
    PROCEDURE GENERER_RESULTATS_ANNEE(
        p_annee IN VARCHAR2
    )
    IS
    BEGIN
        SCOLARITE.GENERER_RESULTATS_ANNEE(p_annee);
    END;


    PROCEDURE AFFICHER_CLASSEMENT
    IS
    BEGIN
        SCOLARITE.AFFICHER_CLASSEMENT;
    END;


    FUNCTION CALCULER_MOYENNE(
        p_id_inscription NUMBER
    ) RETURN NUMBER
    IS
    BEGIN
        RETURN SCOLARITE.CALCULER_MOYENNE(p_id_inscription);
    END;

END PKG_GESTION_SCOLARITE;
/
