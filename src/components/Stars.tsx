/** Bewertung als fünf Sterne. Für Vorlese-Programme steht sie als Text dabei. */
export default function Stars({ value }: { value: number }) {
  return (
    <span className="stars" role="img" aria-label={`${value} von 5 Sternen`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className={n <= value ? 'star star-on' : 'star'}>
          <path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z" />
        </svg>
      ))}
    </span>
  )
}
