import React, { useId, useState } from "react";
import {
  Badge,
  BaseView,
  ButtonGroup,
  Card,
  Checkbox,
  Column,
  List,
  ListButtonItem,
  Pane,
  Row,
  TabBar,
  Tabs,
  Text,
  TextPairing,
  Toolbar,
  Workspace,
} from "../../src";

const docs = [
  { id: "overview", label: "Overview", icon: "file-text" as const },
  { id: "tokens", label: "Tokens.ts", icon: "file-code" as const },
  { id: "layout", label: "Layout.css", icon: "file-code" as const },
];

export function WorkspaceMatrixDemo() {
  const id = useId();
  const [variant, setVariant] = useState<"flat" | "floating">("flat");
  const [compact, setCompact] = useState(false);
  const [hasTabs, setHasTabs] = useState(true);
  const [hasRail, setHasRail] = useState(true);
  const [macInset, setMacInset] = useState(false);
  const [navOpen, setNavOpen] = useState(true);
  const [hasPanel, setHasPanel] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [section, setSection] = useState("files");
  const [activeDoc, setActiveDoc] = useState("overview");

  return (
    <Column gap="large" data-workspace-matrix>
      <Card variant="tonal" padding="large" gap="medium">
        <Row align="center" justify="space-between" gap="medium" wrap>
          <ButtonGroup
            label="Navigation variant"
            value={variant}
            onValueChange={(v) => setVariant(v as "flat" | "floating")}
            options={[
              { value: "flat", label: "Flat (default)" },
              { value: "floating", label: "Floating" },
            ]}
          />
          <ButtonGroup
            label="Viewport size"
            value={compact ? "compact" : "desktop"}
            onValueChange={(v) => setCompact(v === "compact")}
            options={[
              { value: "desktop", label: "Desktop" },
              { value: "compact", label: "Compact" },
            ]}
          />
        </Row>
        <Row align="center" gap="xlarge" wrap>
          <Checkbox
            checked={hasRail}
            onCheckedChange={setHasRail}
            label="Rail"
          />
          <Checkbox
            checked={hasTabs}
            onCheckedChange={setHasTabs}
            label="Tabs"
          />
          <Checkbox
            checked={macInset}
            onCheckedChange={setMacInset}
            label="macOS titleBarInset"
          />
          <Checkbox
            checked={navOpen}
            onCheckedChange={setNavOpen}
            label="Left panel open"
          />
          <Checkbox
            checked={hasPanel}
            onCheckedChange={(next) => {
              setHasPanel(next);
              if (!next) setPanelOpen(false);
            }}
            label="Right panel"
          />
        </Row>
      </Card>

      <BaseView
        jss={{
          position: "relative",
          width: "100%",
          maxWidth: compact ? 640 : 1200,
          height: 440,
          marginInline: "auto",
          display: "flex",
          transition: "max-width 200ms cubic-bezier(0.2, 0, 0, 1)",
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        }}
      >
        {macInset && (
          <Row
            aria-hidden
            gap="medium"
            jss={{
              position: "absolute",
              top: 22,
              left: 19,
              zIndex: 5,
              pointerEvents: "none",
            }}
          >
            {["#ff5f57", "#febc2e", "#28c840"].map((bg) => (
              <BaseView
                key={bg}
                jss={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  backgroundColor: bg,
                  boxShadow: "inset 0 0 0 0.5px rgb(0 0 0 / 18%)",
                }}
              />
            ))}
          </Row>
        )}
        <Workspace
          data-workspace-matrix-shell
          navigationVariant={variant}
          navigationTitle="Atlas"
          navigationToggleMaterial={hasTabs ? "none" : "glass"}
          navigationOpen={navOpen}
          onNavigationOpenChange={setNavOpen}
          titleBarInset={macInset}
          panelTitle="Inspector"
          panelOpen={hasPanel ? panelOpen : undefined}
          onPanelOpenChange={hasPanel ? setPanelOpen : undefined}
          panel={
            hasPanel ? (
              <Pane padding="large" aria-label="Matrix inspector">
                <Column gap="medium">
                  <Text bold>Details</Text>
                  <Text size="small" color="secondary" ellipsis={false}>
                    Right panel fades and slides without reflowing contents.
                  </Text>
                </Column>
              </Pane>
            ) : undefined
          }
          rail={
            hasRail
              ? ({ showNavigation }) => (
                  <TabBar
                    variant="rail"
                    aria-label="Matrix rail"
                    tabs={[
                      {
                        label: "Files",
                        icon: "files",
                        selected: section === "files",
                        onClick: () => {
                          setSection("files");
                          showNavigation();
                        },
                      },
                      {
                        label: "Search",
                        icon: "search",
                        selected: section === "search",
                        onClick: () => {
                          setSection("search");
                          showNavigation();
                        },
                      },
                    ]}
                  />
                )
              : undefined
          }
          navigation={({ dismissNavigation }) => (
            <Pane
              tag="nav"
              aria-label="Matrix navigation"
              padding={["small", "large"]}
            >
              <List aria-label="Matrix files">
                {docs.map((doc) => (
                  <ListButtonItem
                    key={doc.id}
                    headline={doc.label}
                    icon={doc.icon}
                    selected={activeDoc === doc.id}
                    onClick={() => {
                      setActiveDoc(doc.id);
                      dismissNavigation();
                    }}
                  />
                ))}
              </List>
            </Pane>
          )}
          jss={{
            border: "1px solid var(--divider)",
            borderRadius: 16,
          }}
        >
          {({ panelToggle }) => (
            <Pane
              overlay="header"
              padding="xlarge"
              aria-label="Matrix content"
              header={
                hasTabs ? (
                  <Toolbar variant="floating" actions={panelToggle}>
                    <Tabs
                      variant="document"
                      aria-label="Matrix document tabs"
                      aria-controls={`${id}-panel`}
                      tabs={docs.map((doc) => ({
                        id: `${id}-${doc.id}`,
                        label: doc.label,
                        icon: doc.icon,
                        selected: activeDoc === doc.id,
                        onClick: () => setActiveDoc(doc.id),
                      }))}
                    />
                  </Toolbar>
                ) : (
                  <Toolbar variant="floating" actions={panelToggle} />
                )
              }
            >
              <Column id={`${id}-panel`} gap="large" jss={{ maxWidth: 600 }}>
                <Row align="center" gap="small" wrap>
                  <Badge size="small" tone="info">
                    {variant}
                  </Badge>
                  <Badge size="small">{hasRail ? "rail" : "no rail"}</Badge>
                  <Badge size="small">{hasTabs ? "tabs" : "no tabs"}</Badge>
                  {macInset && (
                    <Badge size="small" tone="positive">
                      titleBarInset
                    </Badge>
                  )}
                </Row>
                <TextPairing
                  headline={
                    docs.find((d) => d.id === activeDoc)?.label ?? "Overview"
                  }
                  headlineSize="xlarge"
                  headlineBold
                  body="Toggle any combination of controls above to verify alignment, stationary toggle position, traffic light clearance, rail visibility, and open/close motion."
                />
              </Column>
            </Pane>
          )}
        </Workspace>
      </BaseView>
    </Column>
  );
}
