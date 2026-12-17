export function Polaroid({ wish, className = '' }) {
  return (
    <figure className={`bg-white p-3 pb-14 shadow-lg ${className}`}>
      <img
        src={wish.image}
        alt={`Photo from ${wish.name}`}
        draggable={false}
        className="aspect-square w-full bg-stone-200 object-cover"
      />
    </figure>
  )
}

// Opened card: the photo flips over and enlarges on the left, the note slides in on the right.
export default function ECard({ wish }) {
  return (
    <article className="flex flex-col items-center gap-8 md:flex-row">
      <Polaroid wish={wish} className="w-full max-w-md shrink-0 motion-safe:animate-flip-in md:w-1/2" />
      <div className="w-full flex-1 rounded-lg border-2 border-stone-800 bg-white p-6 motion-safe:animate-note-in">
        <p className="font-serif text-lg leading-relaxed whitespace-pre-wrap">{wish.message}</p>
        <p className="mt-4 text-right font-semibold">— {wish.name}</p>
      </div>
    </article>
  )
}
