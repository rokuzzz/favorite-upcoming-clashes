import { useState, type CSSProperties } from 'react'

import { useMatches } from '@/features/matches/queries'
import { usePreferences, useSavePreferences } from '@/features/preferences/queries'
import { useTeams } from '@/features/teams/queries'
import type { Horizon } from '@/api/types'
import { Controls, ControlsSkeleton } from '@/features/matches/Controls'
import { MatchCard, MatchCardSkeleton } from '@/features/matches/MatchCard'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

// Optional data loaded with every match. Becomes the user's choice when data selection is added.
const DATA_SOURCES = ['weather', 'camera']

// Background glow colours; the next pair is used every time the user switches team.
const TEAM_COLORS: [string, string][] = [
  ['#ef4444', '#f97316'],
  ['#3b82f6', '#06b6d4'],
  ['#22c55e', '#14b8a6'],
  ['#8b5cf6', '#d946ef'],
  ['#eab308', '#f97316'],
  ['#ef4444', '#16f9a2'],
  ['#002b7c', '#06b6d4'],
  ['#003d16', '#14b8a6'],
  ['#ffffff', '#d946ef'],
  ['#ff7b00', '#9316f9'],
  ['#f4ff57', '#0099ff'],
]

type BackgroundStyle = CSSProperties & {
  '--team-glow': string
  '--team-glow-secondary': string
}

export default function App() {
  const [chosenTeamId, setChosenTeamId] = useState<string | null>(null)
  const [horizon, setHorizon] = useState<Horizon>(14)
  const [colorIndex, setColorIndex] = useState(0)

  const teams = useTeams()
  const preferences = usePreferences()
  const savePreferences = useSavePreferences()

  const favouriteTeamId = preferences.data?.favouriteTeamId ?? null
  // Until the user picks a team, show the saved favourite.
  const teamId = chosenTeamId ?? favouriteTeamId

  const [teamGlow, teamGlowSecondary] = TEAM_COLORS[colorIndex]

  const handleTeamChange = (id: string) => {
    if (teamId !== null && id !== teamId) {
      setColorIndex((previous) => (previous + 1) % TEAM_COLORS.length)
    }

    setChosenTeamId(id)
  }

  const matches = useMatches(teamId, horizon, DATA_SOURCES)

  const toggleFavourite = () =>
    savePreferences.mutate({
      favouriteTeamId: teamId === favouriteTeamId ? null : teamId,
    })

  return (
    <main
      className="app-background mx-auto flex max-w-5xl flex-col gap-6 p-6"
      style={
        {
          '--team-glow': teamGlow,
          '--team-glow-secondary': teamGlowSecondary,
        } as BackgroundStyle
      }
    >
      <header>
        <h1 className="text-3xl font-bold">Favorite Upcoming Clashes</h1>
        <p className="text-muted-foreground">Upcoming Liiga games of your favourite team.</p>
      </header>

      {teams.error && (
        <Alert variant="destructive">
          <AlertTitle>Could not load teams</AlertTitle>
          <AlertDescription>{teams.error.message}</AlertDescription>
        </Alert>
      )}

      {savePreferences.error && (
        <Alert variant="destructive">
          <AlertTitle>Could not save the favourite team</AlertTitle>
          <AlertDescription>{savePreferences.error.message}</AlertDescription>
        </Alert>
      )}

      {teams.isPending || preferences.isPending ? (
        <ControlsSkeleton />
      ) : (
        teams.data && (
          <Controls
            teams={teams.data}
            teamId={teamId}
            favouriteTeamId={favouriteTeamId}
            horizon={horizon}
            onTeamChange={handleTeamChange}
            onFavouriteToggle={toggleFavourite}
            onHorizonChange={setHorizon}
          />
        )
      )}

      {/* Wait for the saved favourite before asking the user to choose. */}
      {!preferences.isPending && teamId === null && (
        <p className="text-muted-foreground">Choose a team to see its upcoming games.</p>
      )}

      {matches.error && (
        <Alert variant="destructive">
          <AlertTitle>Could not load matches</AlertTitle>
          <AlertDescription>{matches.error.message}</AlertDescription>
        </Alert>
      )}

      {/* Shown from the first frame: while preferences load, the saved favourite's games are probably coming. */}
      {(preferences.isPending || (teamId !== null && matches.isPending)) && (
        <section className="flex flex-col gap-4" aria-busy>
          <Skeleton className="h-7 w-80" />
          {/* Lower placeholders fade out, as if the list continued below the screen. */}
          <div className="grid gap-4 [mask-image:linear-gradient(to_bottom,black_35%,transparent)] md:grid-cols-2">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <MatchCardSkeleton key={i} />
            ))}
          </div>
        </section>
      )}

      {matches.data && (
        // While another team or horizon loads, the previous list stays visible but dimmed.
        <section className={cn('flex flex-col gap-4 transition-opacity', matches.isPlaceholderData && 'opacity-50')}>
          <h2 className="text-xl font-semibold">
            {matches.data.team.name}: {matches.data.matches.length} game
            {matches.data.matches.length === 1 ? '' : 's'} in the next {matches.data.horizonDays} days
          </h2>

          {matches.data.matches.length === 0 ? (
            <p className="text-muted-foreground">No games in this period. Try a longer time horizon.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {matches.data.matches.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  )
}
