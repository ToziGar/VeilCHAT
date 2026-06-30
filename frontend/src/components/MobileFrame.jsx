import React from "react";

// Centers the app in a phone-like frame on desktop, full-bleed on mobile.
export default function MobileFrame({ children }) {
  return (
    <div className="min-h-[100dvh] w-full bg-neutral-950 flex items-stretch md:items-center justify-center md:py-4">
      <div
        data-testid="app-frame"
        className="veil-app w-full max-w-md mx-auto bg-black relative overflow-hidden flex flex-col h-[100dvh] md:h-[calc(100dvh-2rem)] md:rounded-[2.25rem] border-x md:border border-neutral-900 shadow-[0_0_60px_rgba(0,0,0,0.6)]"
      >
        {children}
      </div>
    </div>
  );
}
