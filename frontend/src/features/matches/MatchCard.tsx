import { useState } from 'react'
import { Camera, Clock, MapPin } from 'lucide-react'

import type { UpcomingMatch } from '@/api/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { WeatherInfo } from '@/features/weather/WeatherInfo'
import { formatMatchTime } from './format'

// Presentational only: everything it shows comes in through props.
export function MatchCard({ match }: { match: UpcomingMatch }) {
  const [cameraVisible, setCameraVisible] = useState(false)

  const { opponent, venue } = match
  const camera = match.camera

  // Use only the first camera image.
  const selectedPreset =
    camera?.available === true ? (camera.presets[0] ?? null) : null

  const hasCameraImages = selectedPreset !== null
  const cameraPanelId = `match-camera-${match.id}`

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          {opponent.logoUrl && (
            <img src={opponent.logoUrl} alt="" className="size-10 object-contain" />
          )}
          {/* Home or away is shown by the badge */}
          <CardTitle className="flex-1 text-lg">vs {opponent.name}</CardTitle>
          <Badge variant={match.isHome ? 'default' : 'secondary'}>
            {match.isHome ? 'Home' : 'Away'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <Clock className="size-4" />
          <time dateTime={match.startUtc}>
            {formatMatchTime(match.startUtc)}
          </time>
        </p>

        <p className="flex items-center gap-2">
          <MapPin className="size-4" />
          {venue.name}, {venue.city}
        </p>

        {match.weather && <WeatherInfo weather={match.weather} />}

        {camera && (
          <div className="mt-3 border-t pt-3">
            {hasCameraImages && selectedPreset ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-expanded={cameraVisible}
                  aria-controls={cameraPanelId}
                  onClick={() => setCameraVisible((visible) => !visible)}
                >
                  <Camera className="mr-2 size-4" />
                  {cameraVisible
                    ? 'Hide camera view'
                    : 'Show nearest camera view'}
                </Button>

                {cameraVisible && (
                  <div id={cameraPanelId} className="mt-3 space-y-3">
                    <p className="text-xs">
                      {camera.stationName ?? 'Nearest camera'}
                      {camera.distanceKm != null &&
                        ` · ${camera.distanceKm.toFixed(1)} km away`}
                    </p>

                    <figure className="space-y-2">
                      <img
                        src={selectedPreset.imageUrl}
                        alt={`${camera.stationName ?? 'Nearest camera'} view`}
                        loading="lazy"
                        className="block w-full max-h-[480px] rounded-md border bg-black object-contain"
                      />

                      {selectedPreset.measuredTime && (
                        <figcaption className="text-xs">
                          Updated{' '}
                          {new Date(selectedPreset.measuredTime).toLocaleString()}
                        </figcaption>
                      )}
                    </figure>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs">
                {camera.message ?? 'No nearby camera images are available.'}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Placeholder with the same layout as MatchCard.
export function MatchCardSkeleton() {
  return (
    <Card aria-hidden>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton className="h-6 max-w-40 flex-1" />
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-60" />
        <Skeleton className="h-4 w-52" />
      </CardContent>
    </Card>
  )
}