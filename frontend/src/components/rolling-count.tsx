"use client";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Inline-safe rolling digit counter. Pure CSS transforms (no layout magic),
 * so it renders identically on the server and never disturbs text flow.
 */
export function RollingCount({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) {
  const chars = String(value).split("");

  return (
    <span className={className} aria-label={String(value)}>
      {chars.map((char, index) => {
        if (!/\d/.test(char)) {
          return <span key={`c${index}`}>{char}</span>;
        }

        return (
          <span
            aria-hidden="true"
            className="relative inline-block h-[1em] w-[0.62em] overflow-hidden"
            key={`d${index}`}
          >
            {/* Ghost digit reserves the visual box; the strip rolls over it. */}
            <span className="invisible leading-[inherit]">0</span>
            <span
              className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
              style={{ transform: `translateY(-${Number(char) * 10}%)` }}
            >
              {DIGITS.map((digit) => (
                <span className="block h-[1em] leading-[inherit]" key={digit}>
                  {digit}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
