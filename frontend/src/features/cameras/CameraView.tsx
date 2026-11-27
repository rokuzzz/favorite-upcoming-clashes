import { useId, useState } from 'react'
import { Camera } from 'lucide-react'

import type { WeatherCamera } from '@/api/types'
import { Button } from '@/components/ui/button'

// Like match times, image times are shown in Finnish time, whatever the viewer's own time zone is.
const imageTimeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Helsinki',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

// The image of the road weather camera nearest to the arena, hidden until the user opens it.
export function CameraView({ camera }: { camera: WeatherCamera }) {
  const [visible, setVisible] = useState(false)
  const panelId = useId()

  // A station has several camera directions; the first one is enough for a quick look.
  const preset = camera.available ? (camera.presets[0] ?? null) : null

  if (!preset) {
    return <p className="text-xs">{camera.message ?? 'No nearby camera images are available.'}</p>
  }

  const stationName = camera.stationName ?? 'Nearest camera'

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-expanded={visible}
        aria-controls={panelId}
        onClick={() => setVisible((current) => !current)}
      >
        <Camera className="mr-2 size-4" />
        {visible ? 'Hide camera view' : 'Show nearest camera view'}
      </Button>

      {visible && (
        <div id={panelId} className="mt-3 space-y-3">
          <p className="text-xs">
            {stationName}
            {camera.distanceKm != null && ` · ${camera.distanceKm.toFixed(1)} km away`}
          </p>

          <figure className="space-y-2">
            <img
              src={preset.imageUrl}
              alt={`${stationName} view`}
              loading="lazy"
              className="block w-full max-h-[480px] rounded-md border bg-black object-contain"
            />

            {preset.measuredTime && (
              <figcaption className="text-xs">
                Taken{' '}
                <time dateTime={preset.measuredTime}>{imageTimeFormat.format(new Date(preset.measuredTime))}</time>
              </figcaption>
            )}
          </figure>
        </div>
      )}
    </div>
  )
}
