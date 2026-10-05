import { createContext, useContext, ReactNode } from "react";
export type Tab =
  | "Home"
  | "Resume"
  | "Match"
  | "Applications"
  | "Interview"
  | "Advisor";
export const ScreenContext = createContext<((screen: Tab) => ReactNode) | null>(
  null,
);
export function useScreen(screen: Tab) {
  const render = useContext(ScreenContext);
  if (!render) throw new Error("Screen must be rendered within CareerPilot");
  return render(screen);
}
