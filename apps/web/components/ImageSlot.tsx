import Image from "next/image";

/** Shows the picture, or a labelled empty frame until you add one. */
export function ImageSlot({ src, alt, hint, ratio }: { src: string; alt: string; hint: string; ratio: string }) {
  return (
    <div className="relative grid place-items-center overflow-hidden rounded-2xl border border-line bg-panel" style={{ aspectRatio: ratio }}>
      {src ? (
        <Image src={src} alt={alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
      ) : (
        <span className="text-sm text-muted">{hint}</span>
      )}
    </div>
  );
}
