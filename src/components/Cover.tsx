import type { Batch } from '../types.ts'

/** Etikettfoto, oder ohne Foto eine Ersatzkarte mit großer Sudnummer */
export default function Cover({ batch, large = false }: { batch: Batch; large?: boolean }) {
  const photo = batch.photos[0]
  if (!photo) {
    return (
      <div className="cover cover-empty" aria-hidden="true">
        <span>#{batch.number}</span>
      </div>
    )
  }
  return (
    <img
      className="cover"
      src={large ? photo.path : photo.thumb_path}
      alt={large ? photo.caption : ''}
      width={400}
      height={500}
    />
  )
}
