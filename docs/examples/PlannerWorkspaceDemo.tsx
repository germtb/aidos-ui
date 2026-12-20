import React, { useId, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  Column,
  ContextualActions,
  DateInput,
  Dialog,
  Disclosure,
  Field,
  IconButton,
  IconLink,
  List,
  ListButtonItem,
  ListDivider,
  ListHeaderItem,
  Modal,
  Pane,
  PopoverTrigger,
  ProgressBar,
  RangeInput,
  Row,
  SearchPalette,
  Switch,
  Table,
  Tabs,
  Text,
  TextArea,
  TextInput,
  TextPairing,
  TimeInput,
  Toolbar,
  Tooltip,
  Workspace,
  useToast,
  type Tone,
} from "../../src";

type ReleaseRow = {
  id: string;
  version: string;
  owner: string;
  env: "dev" | "staging" | "prod";
  tone: Tone;
  status: string;
  rollout: number;
};

const initialReleases: ReleaseRow[] = [
  {
    id: "r1",
    version: "v6.0.0-rc.2",
    owner: "Maya Chen",
    env: "staging",
    tone: "info",
    status: "Verifying",
    rollout: 0.85,
  },
  {
    id: "r2",
    version: "v5.0.25",
    owner: "Gerard M.",
    env: "prod",
    tone: "positive",
    status: "Live",
    rollout: 1,
  },
  {
    id: "r3",
    version: "v6.0.0-alpha.4",
    owner: "Iris Okafor",
    env: "dev",
    tone: "warning",
    status: "Draft",
    rollout: 0.4,
  },
];

const initialViews = [
  { id: "releases", label: "Releases" },
  { id: "schedule", label: "Schedule" },
];

export function PlannerWorkspaceDemo() {
  const id = useId();
  const toast = useToast();
  const [views, setViews] = useState(initialViews);
  const [activeView, setActiveView] = useState("releases");
  const [env, setEnv] = useState("all");
  const [releases, setReleases] = useState(initialReleases);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [rolloutTarget, setRolloutTarget] = useState(25);
  const [autoDeploy, setAutoDeploy] = useState(true);
  const [watching, setWatching] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [releaseDate, setReleaseDate] = useState<Date | null>(
    () => new Date(2026, 11, 18),
  );
  const [releaseTime, setReleaseTime] = useState<Date | null>(
    () => new Date(2026, 11, 18, 15, 30),
  );
  const [notes, setNotes] = useState(
    "Tighten default control heights, unify icon scale, and drop legacy exports.",
  );
  const [newVersion, setNewVersion] = useState("v6.0.0");

  const visible = releases.filter((r) => env === "all" || r.env === env);

  const scheduleRelease = () => {
    const version = newVersion.trim() || "v6.0.0";
    setReleases((list) => [
      {
        id: `r-${Date.now()}`,
        version,
        owner: "You",
        env: "staging",
        tone: "info",
        status: "Scheduled",
        rollout: rolloutTarget / 100,
      },
      ...list,
    ]);
    setModalOpen(false);
    toast.show({
      title: `Scheduled ${version}`,
      description: `Rollout target ${rolloutTarget}%${autoDeploy ? " · auto-deploy on" : ""}`,
      tone: "positive",
    });
  };

  return (
    <>
      <Workspace
        data-planner-workspace-demo
        navigationTitle="Releases"
        jss={{
          height: 600,
          flex: "none",
          border: "1px solid var(--divider)",
          borderRadius: 16,
        }}
        navigation={({ dismissNavigation }) => (
          <Pane
            tag="nav"
            aria-label="Release navigation"
            padding={["small", "medium"]}
          >
            <Column gap="medium">
              <List aria-label="Release sections">
                <ListHeaderItem headline="Views" />
                {views.map((view) => (
                  <ListButtonItem
                    key={view.id}
                    headline={view.label}
                    icon={view.id === "releases" ? "layers" : "calendar"}
                    selected={activeView === view.id}
                    onClick={() => {
                      setActiveView(view.id);
                      dismissNavigation();
                    }}
                  />
                ))}
                <ListDivider />
                <ListButtonItem
                  headline="Rollout controls"
                  headlineBold
                  icon="chevron-right"
                  iconPosition="end"
                  iconJss={{
                    transition: "transform 180ms ease",
                    transform: filtersOpen ? "rotateZ(90deg)" : "none",
                  }}
                  aria-expanded={filtersOpen}
                  onClick={() => setFiltersOpen(!filtersOpen)}
                />
              </List>
              <Disclosure expanded={filtersOpen}>
                <Column padding={["none", "medium"]} gap="medium">
                  <Column gap="xsmall">
                    <Row align="center" justify="space-between">
                      <Text size="small" color="secondary">
                        Canary rollout
                      </Text>
                      <Text size="small" mono>
                        {rolloutTarget}%
                      </Text>
                    </Row>
                    <RangeInput
                      aria-label="Canary rollout percentage"
                      min={5}
                      max={100}
                      step={5}
                      value={rolloutTarget}
                      onValueChange={setRolloutTarget}
                    />
                  </Column>
                  <Row align="center" justify="space-between" gap="small">
                    <Text size="small">Auto-deploy</Text>
                    <Switch
                      label="Auto-deploy releases"
                      checked={autoDeploy}
                      onCheckedChange={setAutoDeploy}
                    />
                  </Row>
                </Column>
              </Disclosure>
            </Column>
          </Pane>
        )}
      >
        <Pane
          overlay="header"
          aria-label="Release planner"
          header={
            <Toolbar
              variant="floating"
              actions={
                <>
                  <Tooltip content="Quick jump">
                    <IconButton
                      bare
                      icon="search"
                      aria-label="Search releases"
                      onClick={() => setSearchOpen(true)}
                    />
                  </Tooltip>
                  <Tooltip
                    content={watching ? "Watching releases" : "Watch releases"}
                  >
                    <IconButton
                      bare
                      aria-label="Watch releases"
                      aria-pressed={watching}
                      icon={watching ? "bell-ring" : "bell"}
                      onClick={() => setWatching(!watching)}
                    />
                  </Tooltip>
                  <PopoverTrigger
                    aria-label="Release summary"
                    align="end"
                    content={({ close }) => (
                      <Column gap="medium" jss={{ width: 240 }}>
                        <Column gap="xsmall">
                          <Text bold>Rollout policy</Text>
                          <Text size="small" color="secondary" ellipsis={false}>
                            Canary starts at {rolloutTarget}% before promoting
                            to production.
                          </Text>
                        </Column>
                        <Row justify="flex-end">
                          <Button
                            size="small"
                            color="secondary"
                            onClick={close}
                          >
                            Done
                          </Button>
                        </Row>
                      </Column>
                    )}
                  >
                    {({ toggle, expanded, id: popId }) => (
                      <IconButton
                        bare
                        icon="info"
                        aria-label="Rollout policy"
                        aria-expanded={expanded}
                        aria-controls={popId}
                        onClick={() => toggle()}
                      />
                    )}
                  </PopoverTrigger>
                  <Button
                    color="primary"
                    icon="plus"
                    onClick={() => setModalOpen(true)}
                  >
                    Schedule
                  </Button>
                </>
              }
            >
              <Tabs
                variant="document"
                aria-label="Planner views"
                aria-controls={`${id}-panel`}
                onReorder={(from, to) =>
                  setViews((items) => {
                    const next = items.filter((v) => v.id !== from);
                    const moved = items.find((v) => v.id === from)!;
                    next.splice(
                      items.findIndex((v) => v.id === to),
                      0,
                      moved,
                    );
                    return next;
                  })
                }
                tabs={views.map((view) => ({
                  id: view.id,
                  label: view.label,
                  selected: activeView === view.id,
                  onClick: () => setActiveView(view.id),
                  onRename: (label) =>
                    setViews((items) =>
                      items.map((v) =>
                        v.id === view.id ? { ...v, label } : v,
                      ),
                    ),
                }))}
              />
            </Toolbar>
          }
        >
          <Column
            id={`${id}-panel`}
            gap="xlarge"
            jss={{ maxWidth: 820, width: "100%", marginInline: "auto" }}
          >
            {activeView === "releases" ? (
              <>
                <Row align="center" justify="space-between" gap="medium" wrap>
                  <TextPairing
                    headline="Release train"
                    headlineSize="xlarge"
                    headlineBold
                    body="Double-click a tab to rename it inline, or drag to reorder."
                    bodySize="small"
                  />
                  <ButtonGroup
                    label="Filter environment"
                    value={env}
                    onValueChange={setEnv}
                    options={[
                      { value: "all", label: "All" },
                      { value: "prod", label: "Prod" },
                      { value: "staging", label: "Staging" },
                      { value: "dev", label: "Dev" },
                    ]}
                  />
                </Row>

                <Table fixed>
                  <colgroup>
                    <col style={{ width: "26%" }} />
                    <col style={{ width: "24%" }} />
                    <col style={{ width: "16%" }} />
                    <col />
                    <col style={{ width: 44 }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th>Version</th>
                      <th>Owner</th>
                      <th>Status</th>
                      <th>Rollout</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((row) => (
                      <tr key={row.id} data-aidos-action-scope>
                        <td>
                          <Text bold mono>
                            {row.version}
                          </Text>
                        </td>
                        <td>
                          <Row align="center" gap="small">
                            <Avatar name={row.owner} size="small" />
                            <Text size="small">{row.owner}</Text>
                          </Row>
                        </td>
                        <td>
                          <Badge size="small" tone={row.tone}>
                            {row.status}
                          </Badge>
                        </td>
                        <td>
                          <Row
                            align="center"
                            gap="small"
                            jss={{ minWidth: 110 }}
                          >
                            <ProgressBar
                              progress={row.rollout}
                              size="small"
                              aria-label={`${row.version} rollout`}
                              jss={{ flex: 1 }}
                            />
                            <Text size="small" color="secondary" mono>
                              {Math.round(row.rollout * 100)}%
                            </Text>
                          </Row>
                        </td>
                        <td>
                          <ContextualActions>
                            <IconLink
                              bare
                              size="xsmall"
                              icon="external-link"
                              href="#release-planner"
                              aria-label={`Inspect ${row.version}`}
                            />
                          </ContextualActions>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>

                <Field
                  label="Release notes"
                  description="Included in the changelog and notification toast."
                >
                  <TextArea
                    autoGrow
                    value={notes}
                    onValueChange={setNotes}
                    placeholder="Summarize what changed…"
                  />
                </Field>
              </>
            ) : (
              <Row gap="xlarge" wrap align="flex-start">
                <Card
                  grow
                  basis={280}
                  variant="tonal"
                  padding="large"
                  gap="medium"
                >
                  <Text bold>Target window</Text>
                  <Field label="Release date">
                    <DateInput
                      aria-label="Release date"
                      date={releaseDate}
                      onDateChange={setReleaseDate}
                    />
                  </Field>
                  <Field label="Cutover time (UTC)">
                    <TimeInput
                      aria-label="Cutover time"
                      time={releaseTime}
                      onTimeChange={setReleaseTime}
                    />
                  </Field>
                  <Button color="primary" onClick={scheduleRelease}>
                    Save schedule
                  </Button>
                </Card>

                <Card
                  grow
                  basis={320}
                  variant="tonal"
                  padding="large"
                  gap="medium"
                >
                  <Text bold>December 2026</Text>
                  <Calendar
                    date={releaseDate ?? new Date(2026, 11, 18)}
                    selected={releaseDate}
                    onSelect={setReleaseDate}
                  />
                </Card>
              </Row>
            )}
          </Column>
        </Pane>
      </Workspace>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        label="Schedule release"
      >
        <Dialog
          label="Schedule release"
          close={() => setModalOpen(false)}
          footer={
            <>
              <Button bare onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button color="primary" onClick={scheduleRelease}>
                Schedule
              </Button>
            </>
          }
        >
          <Column padding="xlarge" gap="large">
            <Field label="Version">
              <TextInput value={newVersion} onValueChange={setNewVersion} />
            </Field>
            <Row gap="medium" wrap>
              <Column grow basis={180}>
                <Field label="Date">
                  <DateInput
                    aria-label="Modal release date"
                    date={releaseDate}
                    onDateChange={setReleaseDate}
                  />
                </Field>
              </Column>
              <Column grow basis={140}>
                <Field label="Time">
                  <TimeInput
                    aria-label="Modal release time"
                    time={releaseTime}
                    onTimeChange={setReleaseTime}
                  />
                </Field>
              </Column>
            </Row>
            <Field label="Notes">
              <TextArea
                autoGrow
                rows={3}
                value={notes}
                onValueChange={setNotes}
                placeholder="Summary of changes…"
              />
            </Field>
          </Column>
        </Dialog>
      </Modal>

      <SearchPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        label="Search releases"
        placeholder="Jump to a release or view…"
        options={[
          ...releases.map((r) => ({
            value: r.version,
            label: r.version,
            description: `${r.owner} · ${r.status}`,
            icon: "tag" as const,
          })),
          {
            value: "schedule",
            label: "Open release schedule",
            description: "Calendar, DateInput & TimeInput",
            icon: "calendar" as const,
          },
        ]}
        onSelect={(value) => {
          setSearchOpen(false);
          if (value === "schedule") setActiveView("schedule");
          else toast.show({ title: `Selected ${value}`, tone: "info" });
        }}
      />
    </>
  );
}
