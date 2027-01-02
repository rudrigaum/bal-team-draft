import type {
  RegisteredAthlete,
  RegisteredFieldPlayer,
} from '../../domain/draft/prepareDraftRoster'

type AthleteListProps = {
  readonly athletes: readonly RegisteredAthlete[]
  readonly onEdit: (athleteId: string) => void
  readonly onRemove: (athleteId: string) => void
}

const fieldPositionLabels: Record<
  RegisteredFieldPlayer['position'],
  string
> = {
  defender: 'Zagueiro',
  midfielder: 'Meia',
  forward: 'Atacante',
}

function getStarLabel(stars: number): string {
  return stars === 1 ? 'estrela' : 'estrelas'
}

export function AthleteList({
  athletes,
  onEdit,
  onRemove,
}: AthleteListProps) {
  if (athletes.length === 0) {
    return <p>Nenhum atleta cadastrado.</p>
  }

  return (
    <ul>
      {athletes.map((athlete) => (
        <li key={athlete.id} aria-label={athlete.name}>
          <h3>{athlete.name}</h3>

          {athlete.position === 'goalkeeper' ? (
            <>
              <p>Goleiro</p>
              <p>
                {athlete.attendanceStars}{' '}
                {getStarLabel(athlete.attendanceStars)} de presença
              </p>
            </>
          ) : (
            <>
              <p>{fieldPositionLabels[athlete.position]}</p>
              <p>
                {athlete.skillStars}{' '}
                {getStarLabel(athlete.skillStars)}{' '}
                {athlete.skillStars === 1 ? 'técnica' : 'técnicas'}
              </p>
            </>
          )}

          <p>
            {athlete.isParticipating
              ? 'Participante'
              : 'Não participante'}
          </p>

          <button
            type="button"
            aria-label={`Editar ${athlete.name}`}
            onClick={() => onEdit(athlete.id)}
          >
            Editar
          </button>

          <button
            type="button"
            aria-label={`Remover ${athlete.name}`}
            onClick={() => onRemove(athlete.id)}
          >
            Remover
          </button>
        </li>
      ))}
    </ul>
  )
}