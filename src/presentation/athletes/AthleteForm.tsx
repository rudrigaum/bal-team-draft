import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import type {
  RegisteredFieldPlayer,
  RegisteredGoalkeeper,
} from '../../domain/draft/prepareDraftRoster'

export type AthleteFormValues =
  | Omit<RegisteredFieldPlayer, 'id'>
  | Omit<RegisteredGoalkeeper, 'id'>

type AthletePosition = AthleteFormValues['position']
type SkillStars = RegisteredFieldPlayer['skillStars']
type AttendanceStars = RegisteredGoalkeeper['attendanceStars']

type AthleteFormProps = {
  readonly initialValues?: AthleteFormValues
  readonly onSubmit: (athlete: AthleteFormValues) => void
  readonly onCancel?: () => void
}

export function AthleteForm({
  initialValues,
  onSubmit,
  onCancel,
}: AthleteFormProps) {
  const nameId = useId()
  const nameErrorId = useId()
  const positionId = useId()
  const starsId = useId()
  const participationId = useId()

  const [name, setName] = useState(initialValues?.name ?? '')
  const [position, setPosition] = useState<AthletePosition>(
    initialValues?.position ?? 'defender',
  )
  const [skillStars, setSkillStars] = useState<SkillStars>(
    initialValues && initialValues.position !== 'goalkeeper'
      ? initialValues.skillStars
      : 1,
  )
  const [attendanceStars, setAttendanceStars] = useState<AttendanceStars>(
    initialValues?.position === 'goalkeeper'
      ? initialValues.attendanceStars
      : 1,
  )
  const [isParticipating, setIsParticipating] = useState(
    initialValues?.isParticipating ?? true,
  )
  const [nameError, setNameError] = useState(false)

  const isEditing = initialValues !== undefined

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (name.trim().length === 0) {
      setNameError(true)
      return
    }

    setNameError(false)

    if (position === 'goalkeeper') {
      onSubmit({
        name,
        position,
        attendanceStars,
        isParticipating,
      })
      return
    }

    onSubmit({
      name,
      position,
      skillStars,
      isParticipating,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor={nameId}>Nome</label>
        <input
          id={nameId}
          type="text"
          value={name}
          aria-invalid={nameError}
          aria-describedby={nameError ? nameErrorId : undefined}
          onChange={(event) => {
            setName(event.target.value)

            if (nameError) {
              setNameError(false)
            }
          }}
        />
        {nameError && (
          <p id={nameErrorId} role="alert">
            Informe o nome do atleta.
          </p>
        )}
      </div>

      <div>
        <label htmlFor={positionId}>Posição</label>
        <select
          id={positionId}
          value={position}
          onChange={(event) => {
            setPosition(event.target.value as AthletePosition)
          }}
        >
          <option value="defender">Zagueiro</option>
          <option value="midfielder">Meia</option>
          <option value="forward">Atacante</option>
          <option value="goalkeeper">Goleiro</option>
        </select>
      </div>

      {position === 'goalkeeper' ? (
        <div>
          <label htmlFor={starsId}>Estrelas de presença</label>
          <select
            id={starsId}
            value={attendanceStars}
            onChange={(event) => {
              setAttendanceStars(
                Number(event.target.value) as AttendanceStars,
              )
            }}
          >
            <option value="1">1 estrela</option>
            <option value="2">2 estrelas</option>
          </select>
        </div>
      ) : (
        <div>
          <label htmlFor={starsId}>Estrelas técnicas</label>
          <select
            id={starsId}
            value={skillStars}
            onChange={(event) => {
              setSkillStars(Number(event.target.value) as SkillStars)
            }}
          >
            <option value="1">1 estrela</option>
            <option value="2">2 estrelas</option>
            <option value="3">3 estrelas</option>
          </select>
        </div>
      )}

      <div>
        <input
          id={participationId}
          type="checkbox"
          checked={isParticipating}
          onChange={(event) => {
            setIsParticipating(event.target.checked)
          }}
        />
        <label htmlFor={participationId}>Participa do sorteio</label>
      </div>

      <button type="submit">
        {isEditing ? 'Salvar alterações' : 'Salvar atleta'}
      </button>

      {isEditing && onCancel && (
        <button type="button" onClick={onCancel}>
          Cancelar edição
        </button>
      )}
    </form>
  )
}