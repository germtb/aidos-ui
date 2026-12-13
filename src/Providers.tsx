import React from "react";
import { DarkModeProvider } from "./DarkMode";
import { DialogProvider } from "./Dialog";
import { KeybindingsProvider, type Keybindings } from "./Keybindings";
import { ToastProvider } from "./Toast";
import { useCookie } from "./useCookie";
import { JSSProvider, Theme } from "./jss";

export function Providers({
  children,
  themes,
  keybindings,
}: {
  children: React.JSX.Element;
  themes: { light: Theme; dark: Theme };
  keybindings?: Partial<Keybindings> | false;
}) {
  const [darkModeEnabled, setDarkModeEnabled] = useCookie("dark-mode", {
    initialValue: false,
    loadingValue: false,
  });
  const toggleDarkMode = React.useCallback(
    () => setDarkModeEnabled((x) => !x),
    [setDarkModeEnabled],
  );

  return (
    <JSSProvider themes={themes}>
      <DarkModeProvider enabled={darkModeEnabled} toggle={toggleDarkMode}>
        <KeybindingsProvider keybindings={keybindings}>
          <DialogProvider>
            <ToastProvider>{children}</ToastProvider>
          </DialogProvider>
        </KeybindingsProvider>
      </DarkModeProvider>
    </JSSProvider>
  );
}
