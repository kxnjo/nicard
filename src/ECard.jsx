// A polaroid print: square photo, white border, a handwritten caption on the wide bottom strip and an optional stamp.
export function Polaroid({ src, alt, caption, stamp, className = '' }) {
  return (
    <figure
      className={`relative rounded-[3px] bg-white p-3 shadow-[0_2px_4px_rgb(2_49_94/0.1),0_16px_30px_-14px_rgb(2_49_94/0.45)] ${className}`}
    >
      <img src={src || undefined} alt={alt} draggable={false} className="aspect-square w-full bg-cream object-cover" />
      <figcaption className="h-11 truncate px-7 pt-3 text-center font-hand text-2xl leading-none text-navy">{caption}</figcaption>
      {stamp && (
        <span className="absolute right-3 bottom-3 grid size-8 -rotate-12 place-items-center rounded-full border-2 border-blush text-sm font-bold text-blush">
          {stamp}
        </span>
      )}
    </figure>
  )
}

// Opened card: the photo flips over and enlarges on the left, the note slides in on the right.
export default function ECard({ wish }) {
  return (
    <article className="flex flex-col items-center gap-8 md:flex-row md:items-start">
      <Polaroid src={wish.image} alt={`Photo from ${wish.name}`} className="w-full max-w-md shrink-0 motion-safe:animate-flip-in md:w-1/2" />
      <div className="paper relative w-full flex-1 rounded-[3px] px-6 pt-8 pb-6 motion-safe:animate-note-in">
        <span aria-hidden="true" className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-2 bg-tape-butter" />
        <p className="ruled text-[1.05rem] break-words whitespace-pre-wrap">{wish.message}</p>
        <p className="mt-4 text-right font-hand text-3xl text-navy">— {wish.name}</p>
      </div>
    </article>
  )
}
