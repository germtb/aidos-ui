import React, {
  ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
} from "react";
import { type ControlSize } from "./controlSize";
import { IconButton } from "./IconButton";
import { isServer } from "./isServer";
import { getCookie } from "./useCookie";

type State = {
  enabled: boolean;
  toggle: () => void;
};

export const DarkModeContext = React.createContext<State>({
  enabled: false,
  toggle: () => {},
});

const subscribeToNothing = () => () => {};
const useIsomorphicLayoutEffect = isServer() ? useEffect : useLayoutEffect;

function applyDarkModeClass(enabled: boolean) {
  document.documentElement.classList.toggle("dark-mode", enabled);
  document.body?.classList.toggle("dark-mode", enabled);
}

// Inline snippet for <head> (Next.js _document or Electron index.html) to eliminate pre-hydration flash.
export const darkModeScript = `(function(){try{var c=document.cookie.split(';').map(function(s){return s.trim()}).filter(function(s){return s.indexOf('dark-mode=')===0}).pop();var v=c?c.slice(10):localStorage.getItem('dark-mode');if(v==='true'){document.documentElement.classList.add('dark-mode');if(document.body)document.body.classList.add('dark-mode');}}catch(e){}})();`;

export function DarkModeScript() {
  return <script dangerouslySetInnerHTML={{ __html: darkModeScript }} />;
}

if (!isServer()) {
  try {
    if (getCookie<boolean>("dark-mode") === true) {
      applyDarkModeClass(true);
    }
  } catch {
    /* ignore malformed persisted value */
  }
}

export function DarkModeProvider({
  children,
  enabled,
  toggle,
}: {
  children: ReactNode;
  enabled: boolean;
  toggle: () => void;
}) {
  useIsomorphicLayoutEffect(() => {
    const statusBarMeta = document.head.querySelector<HTMLMetaElement>(
      'meta[name="apple-mobile-web-app-status-bar-style"]',
    );
    const themeColorMeta = document.head.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );

    applyDarkModeClass(enabled);
    if (enabled) {
      if (statusBarMeta != null) {
        statusBarMeta.content = "black-translucent";
      }
      if (themeColorMeta != null) {
        themeColorMeta.content = "#16171a";
      }
    } else {
      if (statusBarMeta != null) {
        statusBarMeta.content = "default";
      }
      if (themeColorMeta != null) {
        themeColorMeta.content = "#eeebe1";
      }
    }
  }, [enabled]);

  return (
    <DarkModeContext.Provider value={{ enabled, toggle }}>
      {children}
    </DarkModeContext.Provider>
  );
}

export function DarkModeToggle({ size }: { size?: ControlSize } = {}) {
  const darkMode = useContext(DarkModeContext);
  const isClient = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  const active = isClient && darkMode.enabled;
  return (
    <IconButton
      size={size}
      aria-label="Toggle dark mode"
      // The server cannot read the browser's persisted preference.
      aria-pressed={active}
      icon={active ? "sun" : "moon"}
      onClick={darkMode.toggle}
      bare
    />
  );
}
