"use client";

import React from "react";

interface SplitTextProps {
  text: string;
  className?: string;
  delayStepMs?: number;
}

/**
 * Lightweight SplitText component (inspired by @react-bits/SplitText-JS-CSS)
 * that animates words smoothly on mount while respecting prefers-reduced-motion
 * and keeping a clean accessible label for screen readers.
 */
export function SplitText({
  text,
  className = "",
  delayStepMs = 45,
}: SplitTextProps) {
  const words = text.split(" ");

  return (
    <span className={className} aria-label={text}>
      {words.map((word, index) => (
        <React.Fragment key={`${word}-${index}`}>
          <span
            aria-hidden="true"
            className="split-word-animate"
            style={{ animationDelay: `${index * delayStepMs}ms` }}
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </span>
  );
}
