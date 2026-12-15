import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import * as journey from "./journey";
import type { AppState, SubmissionValues, User } from "./journey";

const STORAGE_KEY = "shadowdev:v1";

type Actions = {
  signUp: (user: User) => void;
  logIn: (email: string) => void;
  signOut: () => void;
  updateProfile: (user: User) => void;
  joinProject: (slug: string) => void;
  startTask: (slug: string, index: number) => void;
  submitTask: (slug: string, index: number, values: SubmissionValues) => void;
  publishProject: (slug: string) => void;
  toggleInterest: (id: string) => void;
  resetProgress: () => void;
  deleteEverything: () => void;
};

type AppContext = Actions & {
  state: AppState;
  /** False until the saved state has been read in the browser; render nothing personal before that. */
  ready: boolean;
};

const Ctx = createContext<AppContext | null>(null);

function load(): AppState {
  const empty = journey.emptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const saved = JSON.parse(raw) as Partial<AppState> | null;
    if (!saved || !Array.isArray(saved.enrollments) || !Array.isArray(saved.feedback)) return empty;
    return { ...empty, ...saved };
  } catch {
    return empty;
  }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(journey.emptyState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(journey.advance(load(), Date.now()));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be full or blocked; the session still works until the tab closes.
    }
  }, [state, ready]);

  const reviewing = journey.hasOpenReview(state);
  useEffect(() => {
    if (!reviewing) return;
    const id = window.setInterval(() => setState((s) => journey.advance(s, Date.now())), 500);
    return () => window.clearInterval(id);
  }, [reviewing]);

  const actions = useMemo<Actions>(
    () => ({
      signUp: (user) => setState((s) => journey.signUp(s, user, Date.now())),
      logIn: (email) => setState((s) => journey.logIn(s, email, Date.now())),
      signOut: () => setState(journey.signOut),
      updateProfile: (user) => setState((s) => journey.updateProfile(s, user, Date.now())),
      joinProject: (slug) => setState((s) => journey.joinProject(s, slug, Date.now())),
      startTask: (slug, index) => setState((s) => journey.startTask(s, slug, index, Date.now())),
      submitTask: (slug, index, values) =>
        setState((s) => journey.submitTask(s, slug, index, values, Date.now())),
      publishProject: (slug) => setState((s) => journey.publishProject(s, slug, Date.now())),
      toggleInterest: (id) => setState((s) => journey.toggleInterest(s, id)),
      resetProgress: () => setState(journey.resetProgress),
      deleteEverything: () => setState(journey.emptyState()),
    }),
    [],
  );

  const value = useMemo(() => ({ state, ready, ...actions }), [state, ready, actions]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppContext {
  const value = useContext(Ctx);
  if (!value) throw new Error("useApp must be used inside AppStateProvider");
  return value;
}
