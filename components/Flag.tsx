import type { ReactNode } from "react";

/** Small inline flags, because Chrome on Windows shows flag emoji as plain
 *  letters. The colors are each flag's own, not design tokens. */
const FLAGS = {
  taiwan: (
    <>
      <path fill="#fe0000" d="M0 0h30v20H0z" />
      <path fill="#000095" d="M0 0h15v10H0z" />
      <polygon
        fill="#fff"
        points="7.50,1.25 8.00,3.13 9.38,1.75 8.87,3.63 10.75,3.12 9.37,4.50 11.25,5.00 9.37,5.50 10.75,6.87 8.87,6.37 9.38,8.25 8.00,6.87 7.50,8.75 7.00,6.87 5.63,8.25 6.13,6.37 4.25,6.88 5.63,5.50 3.75,5.00 5.63,4.50 4.25,3.12 6.13,3.63 5.62,1.75 7.00,3.13"
      />
      <circle cx="7.5" cy="5" r="2.13" fill="#000095" />
      <circle cx="7.5" cy="5" r="1.88" fill="#fff" />
    </>
  ),
  germany: (
    <>
      <path fill="#000" d="M0 0h30v20H0z" />
      <path fill="#d00" d="M0 6.67h30V20H0z" />
      <path fill="#ffce00" d="M0 13.33h30V20H0z" />
    </>
  ),
  netherlands: (
    <>
      <path fill="#ae1c28" d="M0 0h30v20H0z" />
      <path fill="#fff" d="M0 6.67h30V20H0z" />
      <path fill="#21468b" d="M0 13.33h30V20H0z" />
    </>
  ),
  japan: (
    <>
      <path fill="#fff" d="M0 0h30v20H0z" />
      <circle cx="15" cy="10" r="6" fill="#bc002d" />
    </>
  ),
} satisfies Record<string, ReactNode>;

interface FlagProps {
  country: keyof typeof FLAGS;
}

/** Sized in em, so it follows the text around it. Hidden from screen readers:
 *  the place name is always written next to it. */
export default function Flag({ country }: FlagProps) {
  return (
    <svg
      viewBox="0 0 30 20"
      aria-hidden="true"
      className="inline-block h-[0.8em] w-[1.2em] align-[-0.06em] ring-1 ring-border"
    >
      {FLAGS[country]}
    </svg>
  );
}
