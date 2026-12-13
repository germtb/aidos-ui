import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Button,
  JSSProvider,
  Pane,
  TextInput,
  Toolbar,
  Workspace,
  darkTheme,
  lightTheme,
} from "../../src";

function Fixture() {
  const [open, setOpen] = useState(true);
  const [titleBarInset, setTitleBarInset] = useState(false);
  return (
    <JSSProvider themes={{ light: lightTheme, dark: darkTheme }}>
      <Button color="secondary" onClick={() => setOpen(!open)}>
        Toggle externally
      </Button>
      <Button
        color="secondary"
        onClick={() => setTitleBarInset(!titleBarInset)}
      >
        Toggle titlebar inset
      </Button>
      <output>{open ? "Navigation open" : "Navigation closed"}</output>
      <Workspace
        navigationTitle="Files"
        titleBarInset={titleBarInset}
        navigationOpen={open}
        onNavigationOpenChange={setOpen}
        jss={{ height: 400 }}
        rail={<span data-test-rail-item>Rail</span>}
        navigation={({ dismissNavigation }) => (
          <>
            <TextInput aria-label="Navigation draft" />
            <Button color="secondary" onClick={dismissNavigation}>
              Select file
            </Button>
          </>
        )}
      >
        <Pane
          overlay="header"
          aria-label="Workspace document"
          header={<Toolbar variant="floating" headline="Document title" />}
        >
          <TextInput aria-label="Document draft" />
        </Pane>
      </Workspace>
    </JSSProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
