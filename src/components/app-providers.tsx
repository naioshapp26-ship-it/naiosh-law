"use client";

import { ThemeProvider } from "@/components/theme-provider";
import { ColorModeProvider } from "@/components/color-mode";
import { GlobalBackButton } from "@/components/global-back-button";
import { HomepageRouteChrome } from "@/components/homepage-route-chrome";
import { AudioGuideProvider } from "@/components/audio-guide/audio-guide-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ColorModeProvider>
      <ThemeProvider>
        <AudioGuideProvider>
          <HomepageRouteChrome />
          {children}
          <GlobalBackButton />
        </AudioGuideProvider>
      </ThemeProvider>
    </ColorModeProvider>
  );
}
