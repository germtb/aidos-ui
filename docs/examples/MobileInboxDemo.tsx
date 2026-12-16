import React, { useState } from "react";
import {
  ActionScope,
  Avatar,
  Badge,
  Button,
  ButtonGroup,
  Card,
  Column,
  Composer,
  ContextualActions,
  Dialog,
  IconButton,
  List,
  ListButtonItem,
  ListDivider,
  Modal,
  Pane,
  Row,
  TabBar,
  Text,
  TextInput,
  TextPairing,
  Toolbar,
  useToast,
} from "../../src";

interface Message {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  unread: boolean;
  starred: boolean;
}

const initialMessages: Message[] = [
  {
    id: "m1",
    sender: "Maya Chen",
    subject: "v6.0.1 macOS traffic light fix",
    preview: "Integrating the rail inside the card looks super crisp…",
    body: "Integrating the rail inside the floating sidebar card fixed the macOS traffic-light overlap completely and kept the Inspector steady during toggle.",
    time: "2m",
    unread: true,
    starred: true,
  },
  {
    id: "m2",
    sender: "Noah Williams",
    subject: "Mobile bottom sheet notes",
    preview: "On narrow screens a centered dialog feels desktop-heavy…",
    body: "On narrow 390px viewports, filters and quick actions feel much more natural anchored to the bottom edge with swipe-down dismissal.",
    time: "18m",
    unread: true,
    starred: false,
  },
  {
    id: "m3",
    sender: "Iris Okafor",
    subject: "Release checklist signed off",
    preview: "publint, attw, and all 36 e2e tests are green.",
    body: "All 36 tests, publint, and attw passed with zero warnings. Ready to publish whenever you run npm publish.",
    time: "1h",
    unread: false,
    starred: false,
  },
  {
    id: "m4",
    sender: "Alex Rivera",
    subject: "Design tokens review",
    preview: "Loved unifying DateInput and TimeInput down to 30px.",
    body: "Unifying every form control to 30px and replacing the legacy Dialog form width made modals feel dramatically tighter.",
    time: "3h",
    unread: false,
    starred: true,
  },
];

export function MobileInboxDemo() {
  const toast = useToast();
  const [messages, setMessages] = useState(initialMessages);
  const [filter, setFilter] = useState<"all" | "unread" | "starred">("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);

  const visible = messages.filter((m) => {
    if (filter === "unread" && !m.unread) return false;
    if (filter === "starred" && !m.starred) return false;
    if (
      query.trim() &&
      !`${m.sender} ${m.subject} ${m.preview}`
        .toLowerCase()
        .includes(query.toLowerCase())
    )
      return false;
    return true;
  });

  const active = messages.find((m) => m.id === openId) ?? null;

  const toggleStar = (id: string) =>
    setMessages((items) =>
      items.map((m) => (m.id === id ? { ...m, starred: !m.starred } : m)),
    );

  const archive = (id: string) => {
    const target = messages.find((m) => m.id === id);
    setMessages((items) => items.filter((m) => m.id !== id));
    if (openId === id) setOpenId(null);
    if (target) {
      toast.show({
        title: `Archived “${target.subject}”`,
        action: {
          label: "Undo",
          onClick: () => setMessages((items) => [target, ...items]),
        },
      });
    }
  };

  return (
    <Pane
      data-mobile-inbox-demo
      overlay="both"
      padding="large"
      aria-label="Mobile inbox"
      jss={{
        width: "100%",
        maxWidth: 390,
        height: 620,
        flex: "none",
        marginInline: "auto",
        border: "1px solid var(--divider)",
        borderRadius: 24,
        backgroundColor: "var(--overlay-background)",
      }}
      header={
        active ? (
          <Toolbar
            variant="floating"
            leading={
              <IconButton
                bare
                icon="arrow-left"
                aria-label="Back to inbox"
                onClick={() => setOpenId(null)}
              />
            }
            headline={active.sender}
            actions={
              <>
                <IconButton
                  bare
                  icon="star"
                  color={active.starred ? "primary" : "secondary"}
                  aria-label={active.starred ? "Unstar" : "Star"}
                  aria-pressed={active.starred}
                  onClick={() => toggleStar(active.id)}
                />
                <IconButton
                  bare
                  icon="archive"
                  aria-label="Archive thread"
                  onClick={() => archive(active.id)}
                />
              </>
            }
          />
        ) : (
          <Toolbar
            variant="floating"
            headline="Mail"
            actions={
              <IconButton
                bare
                icon="sliders-horizontal"
                aria-label="Filter inbox"
                onClick={() => setSheetOpen(true)}
              />
            }
          />
        )
      }
      footer={
        active ? (
          <Column padding={["small", "large"]}>
            <Composer
              material="glass"
              glassThickness="thick"
              aria-label={`Reply to ${active.sender}`}
              placeholder={`Reply to ${active.sender}…`}
              value={reply}
              onValueChange={setReply}
              onSubmit={() => {
                toast.show({
                  title: `Reply sent to ${active.sender}`,
                  tone: "positive",
                });
                setReply("");
              }}
            />
          </Column>
        ) : (
          <Column padding={["small", "large"]}>
            <TabBar
              variant="floating"
              aria-label="Mail filters"
              tabs={[
                {
                  label: "All",
                  icon: "inbox",
                  selected: filter === "all",
                  onClick: () => setFilter("all"),
                },
                {
                  label: "Unread",
                  icon: "mail-open",
                  selected: filter === "unread",
                  onClick: () => setFilter("unread"),
                },
                {
                  label: "Starred",
                  icon: "star",
                  selected: filter === "starred",
                  onClick: () => setFilter("starred"),
                },
              ]}
            />
          </Column>
        )
      }
    >
      {active ? (
        <Column gap="large">
          <Column gap="small">
            <Text size="large" bold ellipsis={false}>
              {active.subject}
            </Text>
            <Row align="center" gap="medium">
              <Avatar name={active.sender} size="small" />
              <TextPairing
                headline={active.sender}
                headlineSize="small"
                headlineBold
                body={`${active.time} ago · to you`}
                bodySize="small"
              />
            </Row>
          </Column>
          <Card variant="tonal" padding="large">
            <Text ellipsis={false}>{active.body}</Text>
          </Card>
        </Column>
      ) : (
        <Column gap="medium">
          {/* Friction point #4: search input has no built-in clear button, so we compose addOn manually */}
          <TextInput
            icon="search"
            aria-label="Search mail"
            placeholder="Search messages…"
            value={query}
            onValueChange={setQuery}
            addOn={
              query ? (
                <IconButton
                  bare
                  size="xsmall"
                  icon="x"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                />
              ) : undefined
            }
          />
          {visible.length === 0 ? (
            <Card variant="tonal" padding="xlarge" align="center" gap="small">
              <Text bold>Nothing here</Text>
              <Text size="small" color="secondary">
                Try clearing your filter or search.
              </Text>
              <Button
                size="small"
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
              >
                Reset
              </Button>
            </Card>
          ) : (
            <List aria-label="Messages">
              {visible.map((msg, idx) => (
                <React.Fragment key={msg.id}>
                  {idx > 0 && <ListDivider />}
                  <ActionScope>
                    <ListButtonItem
                      headline={msg.sender}
                      headlineBold={msg.unread}
                      body={`${msg.subject} — ${msg.preview}`}
                      addOn={
                        <Row align="center" gap="small">
                          {msg.unread && (
                            <Badge size="small" color="highlight" />
                          )}
                          <Text size="xsmall" color="secondary">
                            {msg.time}
                          </Text>
                          <ContextualActions>
                            <IconButton
                              bare
                              size="small"
                              icon="archive"
                              aria-label={`Archive ${msg.subject}`}
                              onClick={() => archive(msg.id)}
                            />
                          </ContextualActions>
                        </Row>
                      }
                      onClick={() => {
                        setMessages((items) =>
                          items.map((m) =>
                            m.id === msg.id ? { ...m, unread: false } : m,
                          ),
                        );
                        setOpenId(msg.id);
                      }}
                    />
                  </ActionScope>
                </React.Fragment>
              ))}
            </List>
          )}
        </Column>
      )}

      <Modal
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        label="Filter inbox"
      >
        <Dialog
          size="small"
          label="Filter inbox"
          description="Choose which conversations appear in Mail."
          close={() => setSheetOpen(false)}
          footer={
            <>
              <Button
                bare
                onClick={() => {
                  setMessages((items) =>
                    items.map((m) => ({ ...m, unread: false })),
                  );
                  setSheetOpen(false);
                  toast.show({
                    title: "Marked all as read",
                    tone: "positive",
                  });
                }}
              >
                Mark all read
              </Button>
              <Button color="primary" onClick={() => setSheetOpen(false)}>
                Done
              </Button>
            </>
          }
        >
          <Column padding={["medium", "xlarge"]} gap="medium">
            <Row align="center" justify="space-between" gap="medium">
              <Text size="small" color="secondary">
                Show
              </Text>
              <ButtonGroup
                label="Message filter"
                value={filter}
                onValueChange={(v) =>
                  setFilter(v as "all" | "unread" | "starred")
                }
                options={[
                  { value: "all", label: "All" },
                  { value: "unread", label: "Unread" },
                  { value: "starred", label: "Starred" },
                ]}
              />
            </Row>
          </Column>
        </Dialog>
      </Modal>
    </Pane>
  );
}
