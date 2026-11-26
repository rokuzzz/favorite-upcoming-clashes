
import type { Team } from '@/api/types'

interface TeamWheelProps {
  teams: Team[]
  teamId: string | null
  onTeamChange: (teamId: string) => void
}

export function TeamWheel({ teams, teamId, onTeamChange }: TeamWheelProps) {
  if (!teams.length) return null

  const foundIndex = teams.findIndex((team) => team.id === teamId)
  const activeIndex = foundIndex < 0 ? 0 : foundIndex
  const step = (2 * Math.PI) / teams.length
  const rotation = Math.PI / 2 - activeIndex * step

  return (
    <div className="w-full max-w-3xl">
      <div className="relative mx-auto h-[230px] w-full max-w-[520px]">
        {teams.map((team, index) => {
          const angle = index * step + rotation
          const depth = (Math.sin(angle) + 1) / 2
          const x = 50 + Math.cos(angle) * 43
          const y = 50 + Math.sin(angle) * 23
          const selected = team.id === teamId
          const scale = 0.65 + depth * 0.4

          return (
            <button
              key={team.id}
              type="button"
              aria-label={team.name}
              aria-pressed={selected}
              onClick={() => onTeamChange(team.id)}
              className="absolute flex size-14 items-center justify-center rounded-xl border border-white/30 bg-white p-2 shadow-xl transition-all duration-700 ease-in-out sm:size-[68px]"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                zIndex: Math.round(depth * 10),
                opacity: 0.55 + depth * 0.45,
                transform: `translate(-50%, -50%) scale(${scale}) rotateY(${(0.5 - depth) * 35}deg)`,
                boxShadow: selected
                  ? '0 0 28px #a78bfa99, 0 10px 25px #0008'
                  : '0 8px 20px #0008',
              }}
            >
              {team.logoUrl ? (
                <img
                  src={team.logoUrl}
                  alt={team.name}
                  draggable={false}
                  className="size-full object-contain"
                />
              ) : (
                <span className="text-center text-[10px] font-bold text-black">
                  {team.name}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <p className="mt-2 text-center text-sm font-semibold text-white">
        {teamId ? teams[activeIndex]?.name : 'Select a team'}
      </p>
    </div>
  )
}
