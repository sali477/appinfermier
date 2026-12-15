CREATE OR REPLACE EDITIONABLE TRIGGER "SCOLARITE"."TRG_HISTORIQUE_NOTE" 
AFTER UPDATE OF valeur_note
ON notes
FOR EACH ROW
BEGIN
    IF :OLD.valeur_note <> :NEW.valeur_note THEN
        INSERT INTO historique_notes (
            id_note,
            ancienne_valeur,
            nouvelle_valeur,
            operation,
            utilisateur,
            date_modif
        )
        VALUES (
            :OLD.id_note,
            :OLD.valeur_note,
            :NEW.valeur_note,
            'UPDATE',
            USER,
            SYSDATE
        );
    END IF;
END;

/
ALTER TRIGGER "SCOLARITE"."TRG_HISTORIQUE_NOTE" ENABLE;

CREATE OR REPLACE EDITIONABLE TRIGGER "SCOLARITE"."TRG_VALIDER_NOTE" 
BEFORE INSERT OR UPDATE OF valeur_note
ON notes
FOR EACH ROW
BEGIN
    IF :NEW.valeur_note IS NULL
       OR :NEW.valeur_note < 0
       OR :NEW.valeur_note > 20 THEN

        RAISE_APPLICATION_ERROR(
            -20001,
            'Erreur : la note doit etre entre 0 et 20'
        );

    END IF;
END;

/
ALTER TRIGGER "SCOLARITE"."TRG_VALIDER_NOTE" ENABLE;
