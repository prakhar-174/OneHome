import { createContext, useContext, useEffect, useState } from "react";

const VALID_MODES = new Set(["normal", "empty", "overloaded"]);

const DataStateContext = createContext({
  dataState: "normal",
  setDataState: () => {},
});

function readModeFromUrl() {
  if (typeof window === "undefined") {
    return "normal";
  }
  const param = new URLSearchParams(window.location.search).get("state");
  return VALID_MODES.has(param) ? param : "normal";
}

function writeModeToUrl(mode) {
  if (typeof window === "undefined") {
    return;
  }
  const url = new URL(window.location.href);
  if (mode === "normal") {
    url.searchParams.delete("state");
  } else {
    url.searchParams.set("state", mode);
  }
  window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
}

export function DataStateProvider({ children }) {
  const [dataState, setDataStateInternal] = useState(readModeFromUrl);

  const setDataState = (next) => {
    const resolved = VALID_MODES.has(next) ? next : "normal";
    setDataStateInternal(resolved);
    writeModeToUrl(resolved);
  };

  useEffect(() => {
    const sync = () => setDataStateInternal(readModeFromUrl());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  return (
    <DataStateContext.Provider value={{ dataState, setDataState }}>
      {children}
    </DataStateContext.Provider>
  );
}

export function useDataState() {
  return useContext(DataStateContext);
}
