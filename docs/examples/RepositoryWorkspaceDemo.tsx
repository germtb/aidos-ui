import React, { useId, useState } from "react";
import {
  Badge,
  BaseView,
  Button,
  Card,
  Checkbox,
  Column,
  Icon,
  IconButton,
  List,
  ListButtonItem,
  Notice,
  Pane,
  ProgressCircle,
  Row,
  Tabs,
  Text,
  TextInput,
  TextPairing,
  Toolbar,
  Tooltip,
  Workspace,
  useToast,
} from "../../src";

type PrItem = {
  id: number;
  title: string;
  branch: string;
  status: "open" | "closed";
};

function MetaRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <Row align="center" gap="large" wrap>
      <Text size="small" color="secondary" jss={{ width: 120, flexShrink: 0 }}>
        {label}
      </Text>
      <Text size="small" mono={mono} ellipsis={false}>
        {value}
      </Text>
    </Row>
  );
}

export function RepositoryWorkspaceDemo() {
  const id = useId();
  const toast = useToast();
  const [repo, setRepo] = useState("mlsgit-client");
  const [tab, setTab] = useState<"prs" | "security">("prs");
  const [filter, setFilter] = useState<"open" | "closed" | "all">("open");
  const [query, setQuery] = useState("");
  const [locked, setLocked] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [macTitleBar, setMacTitleBar] = useState(true);
  const [prs, setPrs] = useState<PrItem[]>([]);

  const visiblePrs = prs.filter((pr) => {
    if (filter !== "all" && pr.status !== filter) return false;
    return (
      !query.trim() ||
      pr.title.toLowerCase().includes(query.trim().toLowerCase())
    );
  });

  const createSamplePr = () => {
    const next = prs.length + 1;
    setPrs((items) => [
      {
        id: next,
        title: `Encrypted diff review #${next}`,
        branch: `feat/review-${next} → main`,
        status: "open",
      },
      ...items,
    ]);
    setFilter("open");
    toast.show({
      title: `Created pull request #${next}`,
      tone: "positive",
    });
  };

  const rotateKey = () => {
    if (rotating) return;
    setRotating(true);
    window.setTimeout(() => {
      setRotating(false);
      setEpoch((n) => n + 1);
      toast.show({
        title: "MLS epoch rotated",
        description: `Advanced group key to epoch ${epoch + 1}.`,
        tone: "positive",
      });
    }, 500);
  };

  return (
    <Column gap="medium">
      <Row align="center" justify="space-between" wrap gap="small">
        <Checkbox
          checked={macTitleBar}
          onCheckedChange={setMacTitleBar}
          label="macOS integrated titlebar (titleBarInset)"
        />
        <Text size="small" color="secondary">
          Toggle sidebar to see traffic lights and stationary toggle align
        </Text>
      </Row>
      <BaseView jss={{ position: "relative" }}>
        {macTitleBar && (
          <Row
            aria-hidden
            gap="small"
            jss={{
              position: "absolute",
              top: 22,
              left: 19,
              gap: 8,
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
          data-repository-workspace-demo
          navigationTitle="Repositories"
          titleBarInset={macTitleBar}
          jss={{
            height: 540,
            flex: "none",
            border: "1px solid var(--divider)",
            borderRadius: 16,
          }}
          navigation={({ dismissNavigation }) => (
            <Pane
              tag="nav"
              aria-label="Repositories"
              padding={["small", "medium"]}
              footer={
                <Column padding={["small", "medium"]}>
                  <List aria-label="Repository settings" navigation={false}>
                    <ListButtonItem
                      headline="Settings"
                      icon="settings"
                      onClick={() =>
                        toast.show({
                          title: "Settings opened",
                          tone: "info",
                        })
                      }
                    />
                  </List>
                </Column>
              }
            >
              <List aria-label="Repository list">
                {["mlsgit-client", "aidos-ui"].map((name) => (
                  <ListButtonItem
                    key={name}
                    headline={name}
                    icon="folder-git-2"
                    selected={repo === name}
                    onClick={() => {
                      setRepo(name);
                      dismissNavigation();
                    }}
                  />
                ))}
                <ListButtonItem
                  headline="Add repository"
                  icon="plus"
                  onClick={() =>
                    toast.show({
                      title: "Select a local repository",
                      tone: "info",
                    })
                  }
                />
              </List>
            </Pane>
          )}
        >
          <Pane
            overlay="header"
            aria-label="Repository content"
            header={
              <Toolbar
                variant="floating"
                actions={
                  <>
                    <Text size="small" color="subtle">
                      Epoch {epoch}
                    </Text>
                    <Tooltip
                      content={locked ? "Unlock session" : "Lock session"}
                    >
                      <IconButton
                        bare
                        icon={locked ? "fingerprint" : "lock"}
                        aria-label={locked ? "Unlock session" : "Lock session"}
                        onClick={() => {
                          setLocked(!locked);
                          toast.show({
                            title: locked
                              ? "Session unlocked"
                              : "Session locked",
                            tone: locked ? "positive" : "neutral",
                          });
                        }}
                      />
                    </Tooltip>
                  </>
                }
              >
                <Tabs
                  variant="document"
                  aria-label="Repository sections"
                  aria-controls={`${id}-panel`}
                  tabs={[
                    {
                      id: `${id}-prs`,
                      label: "Pull Requests",
                      icon: "git-pull-request",
                      selected: tab === "prs",
                      onClick: () => setTab("prs"),
                    },
                    {
                      id: `${id}-security`,
                      label: "Team & Security",
                      icon: "shield-check",
                      selected: tab === "security",
                      onClick: () => setTab("security"),
                    },
                  ]}
                />
              </Toolbar>
            }
          >
            <Column
              id={`${id}-panel`}
              gap="large"
              jss={{ maxWidth: 760, width: "100%", marginInline: "auto" }}
            >
              {tab === "prs" ? (
                <>
                  <Row align="center" justify="space-between" gap="medium" wrap>
                    <Tabs
                      variant="segmented"
                      aria-label="Filter pull requests"
                      aria-controls={`${id}-pr-list`}
                      tabs={[
                        {
                          id: `${id}-open`,
                          label: `Open (${prs.filter((p) => p.status === "open").length})`,
                          selected: filter === "open",
                          onClick: () => setFilter("open"),
                        },
                        {
                          id: `${id}-closed`,
                          label: `Closed (${prs.filter((p) => p.status === "closed").length})`,
                          selected: filter === "closed",
                          onClick: () => setFilter("closed"),
                        },
                        {
                          id: `${id}-all`,
                          label: `All (${prs.length})`,
                          selected: filter === "all",
                          onClick: () => setFilter("all"),
                        },
                      ]}
                    />
                    <Row
                      align="center"
                      gap="small"
                      wrap
                      grow
                      justify="flex-end"
                    >
                      <TextInput
                        icon="search"
                        aria-label="Search pull requests"
                        placeholder="Search pull requests…"
                        value={query}
                        onValueChange={setQuery}
                        jssRoot={{ flex: "1 1 180px", maxWidth: 260 }}
                      />
                      {visiblePrs.length > 0 && (
                        <Button
                          color="primary"
                          icon="git-pull-request"
                          onClick={createSamplePr}
                        >
                          New pull request
                        </Button>
                      )}
                    </Row>
                  </Row>

                  <Card id={`${id}-pr-list`} variant="tonal" padding="small">
                    {visiblePrs.length === 0 ? (
                      <Column
                        align="center"
                        justify="center"
                        gap="medium"
                        padding="xxlarge"
                      >
                        <Icon
                          icon="git-pull-request"
                          size="large"
                          color="subtle"
                        />
                        <TextPairing
                          align="center"
                          headline={`No ${filter === "all" ? "" : `${filter} `}pull requests`}
                          headlineBold
                          body="Create an encrypted pull request to review diffs, comment inline, and merge changes."
                          bodySize="small"
                        />
                        <Button
                          color="primary"
                          icon="git-pull-request"
                          onClick={createSamplePr}
                        >
                          New pull request
                        </Button>
                      </Column>
                    ) : (
                      <List aria-label="Pull requests">
                        {visiblePrs.map((pr) => (
                          <ListButtonItem
                            key={pr.id}
                            headline={pr.title}
                            body={pr.branch}
                            icon="git-pull-request"
                            addOn={
                              <Badge size="small" tone="positive">
                                Open
                              </Badge>
                            }
                            onClick={() =>
                              toast.show({
                                title: pr.title,
                                description: pr.branch,
                                tone: "info",
                              })
                            }
                          />
                        ))}
                      </List>
                    )}
                  </Card>
                </>
              ) : (
                <>
                  <Row align="center" justify="space-between" gap="medium" wrap>
                    <TextPairing
                      headline="Team & Security"
                      headlineSize="xlarge"
                      headlineBold
                      body={`Manage authenticated MLS members and keys for ${repo}.`}
                      bodySize="small"
                    />
                    <Button
                      icon={rotating ? undefined : "key-round"}
                      leading={
                        rotating ? <ProgressCircle size="xsmall" /> : undefined
                      }
                      disabled={rotating}
                      onClick={rotateKey}
                    >
                      {rotating ? "Rotating…" : "Rotate key"}
                    </Button>
                  </Row>

                  <Column gap="small">
                    <Row align="center" gap="small">
                      <Badge color="positive" />
                      <Text bold>Group State</Text>
                    </Row>
                    <Card variant="tonal" padding="medium" gap="small">
                      <MetaRow
                        label="Group ID"
                        value="ZxokXFMI6gwmi3n1kaEAwQ=="
                        mono
                      />
                      <MetaRow
                        label="Key fingerprint"
                        value="6586:7d34:ba74:062f:dcd0:0656:01b3:9166"
                        mono
                      />
                      <MetaRow
                        label="Epoch"
                        value={`${epoch} (repo on disk: ${epoch})`}
                        mono
                      />
                      <MetaRow label="Status" value="active" />
                    </Card>
                  </Column>

                  <Column gap="small">
                    <Row align="center" justify="space-between">
                      <Text bold>Authenticated Roster</Text>
                      <Text size="small" color="secondary">
                        1 member
                      </Text>
                    </Row>
                    <Card variant="tonal" padding="medium">
                      <Row
                        align="center"
                        justify="space-between"
                        gap="medium"
                        wrap
                      >
                        <Row align="center" gap="small">
                          <Icon
                            icon="user"
                            size="medium"
                            color="secondary"
                            jss={{ width: 16, height: 16 }}
                          />
                          <Text bold>gerard</Text>
                          <Badge size="small" tone="info">
                            you
                          </Badge>
                        </Row>
                        <Text size="small" color="secondary" mono>
                          6586:7d34:ba74:062f:dcd0:0656:01b3:9166
                        </Text>
                      </Row>
                    </Card>
                  </Column>

                  <Notice
                    tone="warning"
                    title="Single device — no recovery leaf enrolled"
                    action={
                      <Button
                        size="small"
                        icon="copy"
                        onClick={() =>
                          toast.show({
                            title: "Recovery command copied",
                            tone: "positive",
                          })
                        }
                      >
                        Copy steps
                      </Button>
                    }
                  >
                    Enroll a backup device so encrypted history remains
                    recoverable if this machine is wiped.
                  </Notice>
                </>
              )}
            </Column>
          </Pane>
        </Workspace>
      </BaseView>
    </Column>
  );
}
