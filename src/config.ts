/** Runtime configuration. Only public build-time values belong here. */

export const API_URL: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export const isAiEnabled = (): boolean => API_URL.length > 0;

/** Feature flags that are safe to toggle from the build environment. */
export const features = {
  aiExplanations: isAiEnabled(),
} as const;
