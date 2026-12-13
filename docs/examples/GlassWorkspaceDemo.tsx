import React, { useId, useRef, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Column,
  Composer,
  Field,
  IconButton,
  Kbd,
  List,
  ListButtonItem,
  Menu,
  MenuItem,
  Notice,
  Pane,
  PopoverTrigger,
  ProgressCircle,
  Row,
  Select,
  Sublist,
  Tabs,
  Text,
  TextInput,
  Toolbar,
  Workspace,
  useToast,
  type Tone,
} from "../../src";

type Status = "ready" | "review" | "blocked";

const statusMeta: Record<Status, { label: string; tone: Tone }> = {
  ready: { label: "Ready", tone: "positive" },
  review: { label: "In review", tone: "warning" },
  blocked: { label: "Blocked", tone: "negative" },
};

const conversations = ["Design", "Implementation", "Release"];
const discussion = [
  [
    "You",
    "Let's make the workspace feel lighter without removing the structure. Keep the document readable and let the controls float above it.",
  ],
  [
    "Assistant",
    "The navigation stays solid. Tabs and header actions share one denser glass surface, so the document recedes beneath the controls instead of competing with their labels.",
  ],
  [
    "You",
    "The composer should start on one line. Keep the send action beside the draft, even when a longer message wraps.",
  ],
  [
    "Assistant",
    "The reading pane extends from the top to the bottom of the workspace. Its header and composer are overlays, not rows that shorten the document.",
  ],
  [
    "You",
    "What happens to the first and last messages? They still need to be reachable without hiding behind the controls.",
  ],
  [
    "Assistant",
    "The pane reserves scrollable space using the measured header and footer heights. When the composer grows, the bottom inset follows it.",
  ],
  [
    "You",
    "Keep keyboard navigation, drafts, and the inspector working. The material shouldn't introduce a different set of controls.",
  ],
  [
    "Assistant",
    "Try switching tabs, writing a multiline draft, opening the inspector, or narrowing the window. These are the same Aidos components used in the rest of the documentation.",
  ],
  ["You", "And the translucency preferences?"],
  [
    "Assistant",
    "Reduced transparency replaces glass with opaque surfaces. The layout and interaction stay the same; reduced motion keeps the reflections still.",
  ],
];

export function GlassWorkspaceDemo() {
  const id = useId();
  const toast = useToast();
  const [selected, setSelected] = useState("Design");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [messages, setMessages] = useState<Record<string, string[]>>({});
  const [statuses, setStatuses] = useState<Record<string, Status>>({
    Design: "ready",
    Implementation: "review",
    Release: "ready",
  });
  const [note, setNote] = useState("");
  const [notify, setNotify] = useState(true);
  const [showTip, setShowTip] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const reader = useRef<HTMLElement>(null);
  const positions = useRef<Record<string, number>>({});

  const status = statuses[selected] ?? "ready";
  const noteError =
    note.trim().length > 0 && note.trim().length < 3
      ? "Enter at least 3 characters."
      : undefined;

  const select = (name: string) => {
    positions.current[selected] = reader.current?.scrollTop ?? 0;
    setSelected(name);
    requestAnimationFrame(() =>
      reader.current?.scrollTo({ top: positions.current[name] ?? 0 }),
    );
  };
  const latest = () =>
    requestAnimationFrame(() =>
      reader.current?.scrollTo({ top: reader.current.scrollHeight }),
    );
  const sync = () => {
    if (syncing) return;
    setSyncing(true);
    window.setTimeout(() => {
      setSyncing(false);
      toast.show({
        title: `${selected} synced`,
        description: `Status saved as ${statusMeta[status].label}.`,
        tone: "positive",
      });
    }, 600);
  };

  return (
    <Workspace
      data-glass-workspace-demo
      navigationTitle="Studio"
      panelTitle="Conversation details"
      panelDefaultOpen={false}
      panelWidth={260}
      panelMinContentWidth={460}
      jss={{
        height: 620,
        flex: "none",
        border: "1px solid var(--divider)",
        borderRadius: 16,
      }}
      navigation={({ dismissNavigation }) => (
        <Pane
          tag="nav"
          aria-label="Studio navigation"
          padding={["small", "medium"]}
        >
          <List aria-label="Studio conversations" jss={{ flexShrink: 0 }}>
            <Sublist label="Workspace refresh" labelBold>
              {conversations.map((name) => (
                <ListButtonItem
                  key={name}
                  headline={name}
                  icon="message-square"
                  selected={selected === name}
                  onClick={() => {
                    select(name);
                    dismissNavigation();
                  }}
                />
              ))}
            </Sublist>
          </List>
        </Pane>
      )}
      panel={
        <Column padding="xlarge" gap="large">
          <Row
            align="center"
            justify="space-between"
            gap="small"
            jss={{ minHeight: 28 }}
          >
            <Text color="secondary">{selected}</Text>
            <Badge size="small" tone={statusMeta[status].tone}>
              {statusMeta[status].label}
            </Badge>
          </Row>
          <Field
            label="Status"
            description="Updates the badge in this conversation."
          >
            <Select
              label="Status"
              value={status}
              onValueChange={(next) =>
                setStatuses((items) => ({
                  ...items,
                  [selected]: next as Status,
                }))
              }
              options={[
                { value: "ready", label: "Ready" },
                { value: "review", label: "In review" },
                { value: "blocked", label: "Blocked" },
              ]}
            />
          </Field>
          <Field
            label="Conversation note"
            description="Kept locally in this session."
            error={noteError}
          >
            <TextInput
              placeholder="Add a private note…"
              value={note}
              onValueChange={setNote}
            />
          </Field>
          <Checkbox
            checked={notify}
            onCheckedChange={setNotify}
            label="Notify on replies"
          />
          <Button
            disabled={syncing || Boolean(noteError)}
            leading={syncing ? <ProgressCircle size="xsmall" /> : undefined}
            onClick={sync}
          >
            {syncing ? "Syncing…" : "Sync changes"}
          </Button>
          <Card variant="tonal" padding="medium" gap="small">
            <Row align="center" justify="space-between">
              <Text size="small" color="secondary">
                Left panel
              </Text>
              <Kbd keys={["⌘", "B"]} />
            </Row>
            <Row align="center" justify="space-between">
              <Text size="small" color="secondary">
                Right panel
              </Text>
              <Kbd keys={["⌘", "⇧", "B"]} />
            </Row>
          </Card>
        </Column>
      }
    >
      {({ panelToggle }) => (
        <Pane
          ref={reader}
          overlay="both"
          aria-label="Studio conversation"
          header={
            <Toolbar
              variant="floating"
              actions={
                <>
                  <PopoverTrigger
                    content={({ close }) => (
                      <Menu label="Conversation actions" onClose={close}>
                        <MenuItem
                          icon="arrow-up"
                          onClick={() => reader.current?.scrollTo({ top: 0 })}
                        >
                          Back to start
                        </MenuItem>
                        <MenuItem icon="arrow-down" onClick={latest}>
                          Jump to latest
                        </MenuItem>
                        <MenuItem icon="refresh-cw" onClick={sync}>
                          Sync conversation
                        </MenuItem>
                      </Menu>
                    )}
                  >
                    {({ toggle, expanded, id: menuId }) => (
                      <IconButton
                        bare
                        icon="ellipsis"
                        aria-label="Conversation actions"
                        aria-haspopup="menu"
                        aria-expanded={expanded}
                        aria-controls={menuId}
                        onClick={() => toggle()}
                      />
                    )}
                  </PopoverTrigger>
                  {panelToggle}
                </>
              }
            >
              <Tabs
                variant="document"
                aria-label="Studio tabs"
                aria-controls={`${id}-${selected}-panel`}
                tabs={conversations.map((name) => ({
                  id: `${id}-${name}-tab`,
                  label: name,
                  selected: selected === name,
                  panelId: `${id}-${name}-panel`,
                  onClick: () => select(name),
                }))}
              />
            </Toolbar>
          }
          footer={
            <Column padding="large">
              <Composer
                material="glass"
                glassThickness="thick"
                aria-label="Studio message"
                placeholder={`Message ${selected.toLowerCase()}…`}
                value={drafts[selected] ?? ""}
                onValueChange={(value) =>
                  setDrafts((items) => ({ ...items, [selected]: value }))
                }
                onSubmit={() => {
                  const sent = drafts[selected];
                  setMessages((items) => ({
                    ...items,
                    [selected]: [...(items[selected] ?? []), sent],
                  }));
                  setDrafts((items) => ({ ...items, [selected]: "" }));
                  toast.show({
                    title: `Sent to ${selected}`,
                    tone: "positive",
                    action: {
                      label: "Undo",
                      onClick: () => {
                        setMessages((items) => ({
                          ...items,
                          [selected]: (items[selected] ?? []).slice(0, -1),
                        }));
                        setDrafts((items) => ({
                          ...items,
                          [selected]: sent,
                        }));
                      },
                    },
                  });
                  latest();
                }}
              />
            </Column>
          }
        >
          {conversations.map((name) => {
            const itemStatus = statuses[name] ?? "ready";
            return (
              <div
                key={name}
                id={`${id}-${name}-panel`}
                role="tabpanel"
                aria-labelledby={`${id}-${name}-tab`}
                hidden={name !== selected}
              >
                <Column
                  gap="xxlarge"
                  jss={{
                    maxWidth: 720,
                    marginInline: "auto",
                    paddingInline: 8,
                  }}
                >
                  <Row align="center" gap="medium" wrap>
                    <Text size="xlarge" bold>
                      {name} conversation
                    </Text>
                    <Badge tone={statusMeta[itemStatus].tone}>
                      {statusMeta[itemStatus].label}
                    </Badge>
                  </Row>
                  {showTip && (
                    <Notice
                      tone="info"
                      title="Try the full shell"
                      onDismiss={() => setShowTip(false)}
                    >
                      Press <Kbd keys={["⌘", "B"]} /> for navigation,{" "}
                      <Kbd keys={["⌘", "⇧", "B"]} /> for the inspector, or send
                      a message to trigger a toast.
                    </Notice>
                  )}
                  {discussion.map(([author, body], index) => (
                    <Column key={index} tag="article" gap="medium">
                      <Text
                        size="small"
                        bold
                        color={author === "You" ? "primary" : "highlight"}
                      >
                        {author}
                      </Text>
                      <Text ellipsis={false} jss={{ lineHeight: 1.7 }}>
                        {body}
                      </Text>
                    </Column>
                  ))}
                  {(messages[name] ?? []).map((message, index) => (
                    <Column key={index} tag="article" gap="medium">
                      <Text size="small" bold>
                        You
                      </Text>
                      <Text
                        ellipsis={false}
                        jss={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}
                      >
                        {message}
                      </Text>
                    </Column>
                  ))}
                </Column>
              </div>
            );
          })}
        </Pane>
      )}
    </Workspace>
  );
}
