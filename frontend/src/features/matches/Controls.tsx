import { Star } from 'lucide-react'

import type { Horizon, Team } from '@/api/types'
import { HORIZONS } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'
import { TeamWheel } from '@/features/teams/TeamWheel'

interface ControlsProps {
  teams: Team[]
  teamId: string | null
  favouriteTeamId: string | null
  horizon: Horizon
  onTeamChange: (teamId: string) => void
  onFavouriteToggle: () => void
  onHorizonChange: (horizon: Horizon) => void
}

// Controlled component: shows the current choice and reports changes; the state lives in the parent.
export function Controls({
  teams,
  teamId,
  favouriteTeamId,
  horizon,
  onTeamChange,
  onFavouriteToggle,
  onHorizonChange,
}: ControlsProps) {
  const isFavourite = teamId !== null && teamId === favouriteTeamId

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Team</span>
        <TeamWheel teams={teams} teamId={teamId} onTeamChange={onTeamChange} />
      </div>

      <div className="flex flex-wrap items-end gap-6">
        <Button
          variant="outline"
          size="icon"
          disabled={teamId === null}
          aria-pressed={isFavourite}
          aria-label={isFavourite ? 'Remove from favourites' : 'Save as favourite team'}
          title={isFavourite ? 'Remove from favourites' : 'Save as favourite team'}
          onClick={onFavouriteToggle}
        >
          <Star className={cn('size-4', isFavourite && 'fill-current text-primary')} />
        </Button>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Time horizon</span>
          <ToggleGroup
            variant="outline"
            aria-label="Time horizon"
            value={[String(horizon)]}
            onValueChange={(values) => values[0] && onHorizonChange(Number(values[0]) as Horizon)}
          >
            {HORIZONS.map((days) => (
              <ToggleGroupItem key={days} value={String(days)}>
                {days} days
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
    </div>
  )
}

// Same shape and size as Controls, so nothing jumps when the real controls appear.
export function ControlsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-10" />
        <Skeleton className="h-[230px] w-full max-w-[520px] rounded-xl" />
      </div>

      <div className="flex flex-wrap items-end gap-6">
        <Skeleton className="size-8 rounded-lg" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-8 w-60 rounded-lg" />
        </div>
      </div>
    </div>
  )
}
