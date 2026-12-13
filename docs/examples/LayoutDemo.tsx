import React, { useId, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Column,
  Composer,
  IconButton,
  Pane,
  Row,
  Tabs,
  Text,
  TextPairing,
  Toolbar,
} from "../../src";

export function FlexLayoutDemo() {
  return (
    <Column gap="large">
      <Card variant="tonal" padding="large" gap="medium">
        <Text size="small" color="secondary">
          Row with justify=&quot;space-between&quot; and
          align=&quot;center&quot;
        </Text>
        <Row align="center" justify="space-between" gap="medium" wrap>
          <Row align="center" gap="medium">
            <Avatar name="Maya Chen" size="small" />
            <TextPairing
              headline="Design review"
              headlineBold
              body="Updated 4 minutes ago"
              bodySize="small"
            />
          </Row>
          <Row align="center" gap="small">
            <Badge tone="positive">Ready</Badge>
            <Button color="primary" onClick={() => {}}>
              Approve
            </Button>
          </Row>
        </Row>
      </Card>

      <Row wrap gap="medium" align="stretch">
        <Card grow basis={220} variant="tonal" padding="medium" gap="small">
          <Text bold>Column A</Text>
          <Text size="small" color="secondary" ellipsis={false}>
            `grow` + `basis={220}` shares space evenly and wraps cleanly on
            narrow viewports.
          </Text>
        </Card>
        <Card grow basis={220} variant="tonal" padding="medium" gap="small">
          <Text bold>Column B</Text>
          <Text size="small" color="secondary" ellipsis={false}>
            `minWidth: 0` is applied by default so long text truncates instead
            of overflowing.
          </Text>
        </Card>
        <Card grow basis={220} variant="tonal" padding="medium" gap="small">
          <Text bold>Column C</Text>
          <Text size="small" color="secondary" ellipsis={false}>
            Use `surface` (`primary`, `secondary`, `overlay`) when you only need
            a theme background.
          </Text>
        </Card>
      </Row>
    </Column>
  );
}

export function PaneDemo() {
  const [draft, setDraft] = useState("");
  const [items, setItems] = useState([
    "Scroll this pane to see the soft vertical edge fade.",
    "Headers and footers stay pinned while the body scrolls independently.",
    "Reading panes never enter the Tab order or show focus rings.",
    "Drafts and scroll positions remain intact across resizes.",
    "Try sending a line in the overlay pane beside this one.",
    "Overlay headers and composers let content continue beneath the glass.",
    "Measured heights reserve space so first and last items stay reachable.",
  ]);

  return (
    <Row gap="large" wrap align="stretch">
      <Column grow basis={320} gap="small">
        <Text size="small" color="secondary">
          Inline header &amp; footer (vertical scroll fade)
        </Text>
        <Pane
          aria-label="Inline pane example"
          jss={{
            height: 280,
            flex: "none",
            border: "1px solid var(--divider)",
            borderRadius: 12,
            backgroundColor: "var(--overlay-background)",
          }}
          header={
            <Toolbar
              variant="pane"
              headline="Activity log"
              actions={<Badge size="small">{items.length}</Badge>}
            />
          }
          footer={
            <Row
              align="center"
              justify="space-between"
              padding={["small", "large"]}
            >
              <Text size="small" color="secondary">
                {items.length} entries
              </Text>
              <Text size="small" color="secondary">
                Pinned footer
              </Text>
            </Row>
          }
        >
          <Column gap="medium">
            {items.map((line, index) => (
              <Text key={index} size="small" ellipsis={false}>
                {index + 1}. {line}
              </Text>
            ))}
          </Column>
        </Pane>
      </Column>

      <Column grow basis={320} gap="small">
        <Text size="small" color="secondary">
          overlay=&quot;both&quot; (content scrolls under glass header &amp;
          composer)
        </Text>
        <Pane
          overlay="both"
          aria-label="Overlay pane example"
          jss={{
            height: 280,
            flex: "none",
            border: "1px solid var(--divider)",
            borderRadius: 12,
            backgroundColor: "var(--overlay-background)",
          }}
          header={
            <Toolbar
              variant="floating"
              headline="Conversation"
              actions={
                <IconButton
                  bare
                  icon="ellipsis"
                  aria-label="More options"
                  onClick={() => {}}
                />
              }
            />
          }
          footer={
            <Column padding="medium">
              <Composer
                material="glass"
                glassThickness="thick"
                aria-label="Add entry"
                placeholder="Add an entry…"
                value={draft}
                onValueChange={setDraft}
                onSubmit={() => {
                  setItems((list) => [...list, draft]);
                  setDraft("");
                }}
              />
            </Column>
          }
        >
          <Column gap="medium">
            {items.map((line, index) => (
              <Text key={index} size="small" ellipsis={false}>
                {index + 1}. {line}
              </Text>
            ))}
          </Column>
        </Pane>
      </Column>
    </Row>
  );
}

export function ToolbarDemo() {
  const id = useId();
  const [selected, setSelected] = useState("Overview");

  return (
    <Column gap="large">
      <Column gap="small">
        <Text size="small" color="secondary">
          variant=&quot;default&quot;
        </Text>
        <Card variant="tonal" padding="large">
          <Toolbar
            headline="Atlas workspace"
            body="Product planning · 8 collaborators"
            leading={<Avatar name="Atlas workspace" size="large" />}
            actions={
              <>
                <IconButton
                  aria-label="Share workspace"
                  icon="share-2"
                  bare
                  onClick={() => {}}
                />
                <Button color="primary" icon="plus" onClick={() => {}}>
                  New task
                </Button>
              </>
            }
          />
        </Card>
      </Column>

      <Column gap="small">
        <Text size="small" color="secondary">
          variant=&quot;pane&quot;
        </Text>
        <Card
          padding="none"
          jss={{ border: "1px solid var(--divider)", overflow: "hidden" }}
        >
          <Toolbar
            variant="pane"
            headline="Navigation refresh"
            actions={
              <IconButton
                bare
                icon="panel-right-open"
                aria-label="Show details"
                onClick={() => {}}
              />
            }
          />
        </Card>
      </Column>

      <Column gap="small">
        <Text size="small" color="secondary">
          variant=&quot;floating&quot; (with tabs, and actions-only)
        </Text>
        <Column
          gap="small"
          jss={{
            border: "1px solid var(--divider)",
            borderRadius: 12,
            background:
              "linear-gradient(135deg, var(--primary-background), var(--secondary-background))",
            paddingBlock: 4,
          }}
        >
          <Toolbar
            variant="floating"
            actions={
              <>
                <IconButton
                  bare
                  icon="search"
                  aria-label="Search"
                  onClick={() => {}}
                />
                <IconButton
                  bare
                  icon="panel-right-open"
                  aria-label="Toggle details"
                  onClick={() => {}}
                />
              </>
            }
          >
            <Tabs
              variant="document"
              aria-label="Toolbar tabs"
              aria-controls={`${id}-panel`}
              tabs={["Overview", "Changes", "Checks"].map((label) => ({
                id: `${id}-${label}`,
                label,
                selected: selected === label,
                onClick: () => setSelected(label),
              }))}
            />
          </Toolbar>
          <Toolbar
            variant="floating"
            actions={
              <>
                <IconButton
                  bare
                  icon="search"
                  aria-label="Quick search"
                  onClick={() => {}}
                />
                <IconButton
                  bare
                  icon="moon"
                  aria-label="Theme"
                  onClick={() => {}}
                />
                <IconButton
                  bare
                  icon="github"
                  aria-label="GitHub"
                  onClick={() => {}}
                />
              </>
            }
          />
        </Column>
      </Column>
    </Column>
  );
}
