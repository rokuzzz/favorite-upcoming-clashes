import type { Team } from '@/api/types'
import { Skeleton } from '@/components/ui/skeleton'

interface TeamWheelProps {
  teams: Team[]
  teamId: string | null
  onTeamChange: (teamId: string) => void
}

// Where the tile at `index` sits on the ring when the tile at `activeIndex` is at the front.
function ringPosition(index: number, count: number, activeIndex: number) {
  const step = (2 * Math.PI) / count
  const angle = (index - activeIndex) * step + Math.PI / 2
  const depth = (Math.sin(angle) + 1) / 2 // 1 at the front, 0 at the back
  return {
    left: `${50 + Math.cos(angle) * 43}%`,
    top: `${50 + Math.sin(angle) * 23}%`,
    zIndex: Math.round(depth * 10),
    opacity: 0.55 + depth * 0.45,
    transform: `translate(-50%, -50%) scale(${0.65 + depth * 0.4}) rotateY(${(0.5 - depth) * 35}deg)`,
  }
}

// Team logos on a tilted ring; the chosen team turns to the front. Controlled like Controls.
export function TeamWheel({ teams, teamId, onTeamChange }: TeamWheelProps) {
  if (!teams.length) return null

  const foundIndex = teams.findIndex((team) => team.id === teamId)
  const activeIndex = foundIndex < 0 ? 0 : foundIndex

  return (
    <div className="w-full max-w-3xl">
      <div className="relative mx-auto h-[230px] w-full max-w-[520px]">
        {teams.map((team, index) => {
          const selected = team.id === teamId

          return (
            <button
              key={team.id}
              type="button"
              aria-label={team.name}
              aria-pressed={selected}
              onClick={() => onTeamChange(team.id)}
              className="absolute flex size-14 items-center justify-center rounded-xl border border-white/30 bg-white p-2 shadow-xl transition-all duration-700 ease-in-out sm:size-[68px]"
              style={{
                ...ringPosition(index, teams.length, activeIndex),
                boxShadow: selected ? '0 0 28px #a78bfa99, 0 10px 25px #0008' : '0 8px 20px #0008',
              }}
            >
              {team.logoUrl ? (
                <img src={team.logoUrl} alt={team.name} draggable={false} className="size-full object-contain" />
              ) : (
                <span className="text-center text-[10px] font-bold text-black">{team.name}</span>
              )}
            </button>
          )
        })}
      </div>

      <p className="mt-2 text-center text-sm font-semibold text-foreground">
        {teamId ? teams[activeIndex]?.name : 'Select a team'}
      </p>
    </div>
  )
}

// Liiga's current number of teams, so the placeholder ring looks like the real one.
const SKELETON_TILES = 17

// Same ring and team name line as TeamWheel, with empty tiles.
export function TeamWheelSkeleton() {
  return (
    <div className="w-full max-w-3xl" aria-hidden>
      <div className="relative mx-auto h-[230px] w-full max-w-[520px]">
        {Array.from({ length: SKELETON_TILES }, (_, index) => (
          <Skeleton
            key={index}
            className="absolute size-14 rounded-xl sm:size-[68px]"
            style={ringPosition(index, SKELETON_TILES, 0)}
          />
        ))}
      </div>
      <Skeleton className="mx-auto mt-2 h-5 w-24" />
    </div>
  )
}
