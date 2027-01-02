import { useEffect, useId, useRef, useState } from "react";
import { addRegisteredAthlete } from "../../domain/draft/addRegisteredAthlete";
import { removeRegisteredAthlete } from "../../domain/draft/removeRegisteredAthlete";
import { updateRegisteredAthlete } from "../../domain/draft/updateRegisteredAthlete";
import type {
  DraftSetup,
  RegisteredAthlete,
} from "../../domain/draft/prepareDraftRoster";
import { AthleteForm } from "./AthleteForm";
import type { AthleteFormValues } from "./AthleteForm";
import { AthleteList } from "./AthleteList";

type AthleteRegistrationProps = {
  readonly setup: DraftSetup;
  readonly onSetupChange: (setup: DraftSetup) => void;
  readonly createAthleteId: () => string;
};

export function AthleteRegistration({
  setup,
  onSetupChange,
  createAthleteId,
}: AthleteRegistrationProps) {
  const [editingAthleteId, setEditingAthleteId] = useState<string | null>(null);
  const [removingAthleteId, setRemovingAthleteId] = useState<string | null>(
    null,
  );
  const [formVersion, setFormVersion] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const confirmRemovalButtonRef = useRef<HTMLButtonElement>(null);
  const removalTriggerRef = useRef<HTMLButtonElement>(null);
  const registrationHeadingRef = useRef<HTMLHeadingElement>(null);
  const removalDescriptionId = useId();

  const editingAthlete = setup.athletes.find(
    (athlete) => athlete.id === editingAthleteId,
  );

  const removingAthlete = setup.athletes.find(
    (athlete) => athlete.id === removingAthleteId,
  );

  useEffect(() => {
    if (removingAthleteId !== null) {
      confirmRemovalButtonRef.current?.focus();
    }
  }, [removingAthleteId]);

  function resetForm() {
    setEditingAthleteId(null);
    setFormVersion((version) => version + 1);
  }

  function handleSubmit(values: AthleteFormValues) {
    setErrorMessage(null);

    if (editingAthleteId !== null) {
      const updatedAthlete: RegisteredAthlete = {
        ...values,
        id: editingAthleteId,
      };

      const result = updateRegisteredAthlete(
        setup,
        editingAthleteId,
        updatedAthlete,
      );

      if (!result.isSuccess) {
        setErrorMessage("Não foi possível atualizar o atleta.");
        return;
      }

      onSetupChange(result.setup);
      resetForm();
      return;
    }

    const newAthlete: RegisteredAthlete = {
      ...values,
      id: createAthleteId(),
    };

    const result = addRegisteredAthlete(setup, newAthlete);

    if (!result.isSuccess) {
      setErrorMessage("Não foi possível cadastrar o atleta.");
      return;
    }

    onSetupChange(result.setup);
    resetForm();
  }

  function handleEdit(athleteId: string) {
    setErrorMessage(null);
    setRemovingAthleteId(null);
    setEditingAthleteId(athleteId);
    setFormVersion((version) => version + 1);
  }

  function handleCancelEdit() {
    setErrorMessage(null);
    resetForm();
  }

  function handleRequestRemoval(athleteId: string) {
    setErrorMessage(null);
    setRemovingAthleteId(athleteId);
  }

  function handleConfirmRemoval() {
    if (removingAthleteId === null) {
      return;
    }

    const result = removeRegisteredAthlete(setup, removingAthleteId);

    if (!result.isSuccess) {
      setErrorMessage("Não foi possível remover o atleta.");
      setRemovingAthleteId(null);
      return;
    }

    onSetupChange(result.setup);

    if (editingAthleteId === removingAthleteId) {
      resetForm();
    }

    registrationHeadingRef.current?.focus();
    setRemovingAthleteId(null);
    setErrorMessage(null);
  }

  return (
    <section
      aria-labelledby="athlete-registration-title"
      onClickCapture={(event) => {
        const target = event.target;

        if (!(target instanceof Element)) {
          return;
        }

        const button = target.closest("button");

        if (
          button instanceof HTMLButtonElement &&
          button.closest("li") &&
          event.currentTarget.contains(button)
        ) {
          removalTriggerRef.current = button;
        }
      }}
    >
      <h2
        id="athlete-registration-title"
        ref={registrationHeadingRef}
        tabIndex={-1}
      >
        Cadastro de atletas
      </h2>

      <AthleteForm
        key={formVersion}
        initialValues={editingAthlete}
        onSubmit={handleSubmit}
        onCancel={handleCancelEdit}
      />

      {errorMessage && <p role="alert">{errorMessage}</p>}

      {removingAthlete && (
        <section aria-label="Confirmação de remoção">
          <p id={removalDescriptionId}>Remover {removingAthlete.name}?</p>

          <button
            ref={confirmRemovalButtonRef}
            type="button"
            aria-describedby={removalDescriptionId}
            onClick={handleConfirmRemoval}
          >
            Confirmar remoção
          </button>

          <button
            type="button"
            onClick={() => {
              setRemovingAthleteId(null);

              if (removalTriggerRef.current?.isConnected) {
                removalTriggerRef.current.focus();
              }
            }}
          >
            Cancelar remoção
          </button>
        </section>
      )}

      <AthleteList
        athletes={setup.athletes}
        onEdit={handleEdit}
        onRemove={handleRequestRemoval}
      />
    </section>
  );
}