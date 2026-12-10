import Image from "next/image";

/** Circular avatar image — same one used as the browser tab favicon
 *  (app/icon.png) — for the chat trigger button. Shared between
 *  Header.tsx's mobile nav-bar trigger and ChatWidget.tsx's own desktop
 *  floating trigger, so both read as the same "chat avatar" regardless of
 *  which one is visible at a given breakpoint. Sizes itself to fill
 *  whatever parent it's given, same object-cover/object-top treatment
 *  Header's own logo avatar uses for this image. */
export default function ChatAvatarIcon() {
  return (
    <span className="relative block h-full w-full overflow-hidden rounded-full">
      <Image src="/images/yiting_pixelart.png" alt="" fill sizes="44px" className="object-cover object-top" />
    </span>
  );
}
