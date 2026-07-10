import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * True only after the component has mounted on the client. Used to defer
 * rendering of anything that depends on the viewer's timezone/locale (and
 * would otherwise mismatch between server and client HTML during hydration).
 *
 * Implemented with useSyncExternalStore (server snapshot always `false`,
 * client snapshot `true`) rather than `useEffect(() => setState(true), [])`,
 * since setting state synchronously inside an effect is flagged by
 * react-hooks/set-state-in-effect — this is the pattern React's own docs
 * recommend for exactly this "is this the client?" check.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
