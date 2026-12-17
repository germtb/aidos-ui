import React, { useId, useState } from "react";
import {
  Avatar,
  AvatarStack,
  Badge,
  BaseButton,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  Checkbox,
  Column,
  Disclosure,
  Field,
  Icon,
  IconButton,
  List,
  ListButtonItem,
  ListItem,
  ListLinkItem,
  ProgressBar,
  RangeInput,
  Row,
  Sublist,
  Switch,
  TabBar,
  Tabs,
  Text,
  TextInput,
  Tooltip,
  useToast,
} from "../../src";

export function DisclosureShowcaseDemo() {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [selected, setSelected] = useState("Tokens");
  const [retries, setRetries] = useState("3");
  const [strictMode, setStrictMode] = useState(true);

  return (
    <Column gap="xlarge">
      <Card variant="tonal" padding="large" gap="medium">
        <Row align="center" justify="space-between" gap="medium">
          <Column gap="xsmall">
            <Text bold>Standalone Disclosure</Text>
            <Text size="small" color="secondary">
              Smoothly expands or collapses any section while marking hidden
              controls inert.
            </Text>
          </Column>
          <Button
            icon={advancedOpen ? "chevron-up" : "chevron-down"}
            iconPosition="right"
            aria-expanded={advancedOpen}
            onClick={() => setAdvancedOpen(!advancedOpen)}
          >
            {advancedOpen ? "Hide options" : "Advanced options"}
          </Button>
        </Row>
        <Disclosure expanded={advancedOpen}>
          <Column gap="medium" jss={{ paddingTop: 4 }}>
            <Field label="Max retries">
              <TextInput value={retries} onValueChange={setRetries} />
            </Field>
            <Row align="center" justify="space-between">
              <Text size="small">Strict signature checks</Text>
              <Switch
                label="Strict signature checks"
                checked={strictMode}
                onCheckedChange={setStrictMode}
              />
            </Row>
          </Column>
        </Disclosure>
      </Card>

      <Card variant="tonal" padding="medium" gap="small">
        <Text size="small" color="secondary" jss={{ paddingInline: 8 }}>
          Sublist (collapsible List groups with automatic nested indent)
        </Text>
        <List aria-label="Workspace sections">
          <Sublist label="Design system" labelBold>
            {["Tokens", "Materials", "Motion"].map((item) => (
              <ListButtonItem
                key={item}
                headline={item}
                icon="sparkles"
                selected={selected === item}
                onClick={() => setSelected(item)}
              />
            ))}
          </Sublist>
          <Sublist label="Archived" labelBold defaultExpanded={false}>
            <ListButtonItem
              headline="Legacy v4 notes"
              icon="archive"
              selected={selected === "Legacy v4 notes"}
              onClick={() => setSelected("Legacy v4 notes")}
            />
          </Sublist>
        </List>
      </Card>
    </Column>
  );
}

export function RangeInputDemo() {
  const [volume, setVolume] = useState(65);
  const [rollout, setRollout] = useState(25);

  return (
    <Column gap="large" jss={{ maxWidth: 420 }}>
      <RangeInput
        aria-label="Volume"
        value={volume}
        onValueChange={setVolume}
        addOn={<Icon icon="volume-2" size="small" color="secondary" />}
        label={`${volume}%`}
      />
      <RangeInput
        aria-label="Canary rollout"
        min={0}
        max={100}
        step={5}
        value={rollout}
        onValueChange={setRollout}
        label={`Canary: ${rollout}%`}
        labelPosition="start"
      />
      <RangeInput
        aria-label="Locked limit"
        value={50}
        onValueChange={() => {}}
        label="Disabled"
        disabled
      />
    </Column>
  );
}

export function TextInputDemo() {
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("ada@example.com");
  const [glassVal, setGlassVal] = useState("");
  const invalid = email.length > 0 && !email.includes("@");

  return (
    <Column gap="medium" jss={{ maxWidth: 420 }}>
      <TextInput
        icon="search"
        aria-label="Search components"
        placeholder="Search components…"
        value={search}
        onValueChange={setSearch}
      />
      <TextInput
        icon="mail"
        type="email"
        aria-label="Email address"
        aria-invalid={invalid || undefined}
        value={email}
        onValueChange={setEmail}
      />
      <TextInput
        material="glass"
        icon="sparkles"
        aria-label="Glass field"
        placeholder="Glass surface…"
        value={glassVal}
        onValueChange={setGlassVal}
      />
      <Row gap="small" align="center" wrap>
        <TextInput
          size="small"
          aria-label="Small input"
          placeholder="Small (26px)"
          value={search}
          onValueChange={setSearch}
          jssRoot={{ flex: 1, minWidth: 120 }}
        />
        <TextInput
          size="large"
          aria-label="Large input"
          placeholder="Large (38px)"
          value={search}
          onValueChange={setSearch}
          jssRoot={{ flex: 1, minWidth: 120 }}
        />
      </Row>
      <TextInput
        disabled
        aria-label="Disabled input"
        value="Read-only value"
        onValueChange={() => {}}
      />
    </Column>
  );
}

export function CheckboxDemo() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const [c, setC] = useState(true);

  return (
    <Column gap="medium">
      <Checkbox checked={a} onCheckedChange={setA} label="Notify on mentions" />
      <Checkbox
        checked={b}
        onCheckedChange={setB}
        label="Require Touch ID on lock"
      />
      <Checkbox
        checked={c}
        onCheckedChange={setC}
        size="large"
        label="Large checkbox (20px mark)"
      />
      <Checkbox
        checked={true}
        disabled
        onCheckedChange={() => {}}
        label="Managed by organization"
      />
    </Column>
  );
}

export function SegmentedTabsDemo() {
  const id = useId();
  const [tab, setTab] = useState("overview");
  const descriptions: Record<string, string> = {
    overview:
      "Click or press-and-drag across the tabs to feel the traveling pill.",
    activity: "Recent commits, reviews, and status changes appear here.",
    settings: "Configure permissions, notifications, and branch rules.",
  };

  return (
    <Column gap="medium">
      <Tabs
        variant="segmented"
        aria-label="Project sections"
        aria-controls={`${id}-panel`}
        tabs={[
          {
            id: `${id}-overview`,
            label: "Overview",
            selected: tab === "overview",
            onClick: () => setTab("overview"),
          },
          {
            id: `${id}-activity`,
            label: "Activity",
            selected: tab === "activity",
            onClick: () => setTab("activity"),
          },
          {
            id: `${id}-settings`,
            label: "Settings",
            selected: tab === "settings",
            onClick: () => setTab("settings"),
          },
        ]}
      />
      <Card id={`${id}-panel`} role="tabpanel" variant="tonal" padding="medium">
        <Row align="center" gap="small">
          <Badge size="small" tone="info">
            {tab}
          </Badge>
          <Text size="small" color="secondary">
            {descriptions[tab]}
          </Text>
        </Row>
      </Card>
    </Column>
  );
}

export function ButtonShowcaseDemo() {
  const toast = useToast();
  const [bare, setBare] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const fire = (
    label: string,
    tone: "info" | "positive" | "negative" = "info",
  ) => toast.show({ title: `${label} clicked`, tone });

  return (
    <Column gap="large">
      <Row align="center" gap="xlarge" wrap>
        <Checkbox checked={bare} onCheckedChange={setBare} label="Bare" />
        <Checkbox
          checked={disabled}
          onCheckedChange={setDisabled}
          label="Disabled"
        />
      </Row>
      <Row gap="medium" align="center" wrap>
        <Button
          bare={bare}
          disabled={disabled}
          onClick={() => fire("Secondary (default)")}
        >
          Secondary
        </Button>
        <Button
          color="primary"
          bare={bare}
          disabled={disabled}
          icon="check"
          onClick={() => fire("Confirm", "positive")}
        >
          Primary
        </Button>
        <Button
          color="negative"
          bare={bare}
          disabled={disabled}
          icon="trash-2"
          onClick={() => fire("Delete", "negative")}
        >
          Negative
        </Button>
        <Button
          color="inverse"
          bare={bare}
          disabled={disabled}
          icon="arrow-right"
          iconPosition="right"
          onClick={() => fire("Continue")}
        >
          Inverse
        </Button>
      </Row>
    </Column>
  );
}

export function IconButtonShowcaseDemo() {
  const toast = useToast();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(true);
  const [bare, setBare] = useState(false);

  return (
    <Column gap="large">
      <Checkbox checked={bare} onCheckedChange={setBare} label="Bare" />
      <Row gap="medium" align="center" wrap>
        <Tooltip content="Confirm">
          <IconButton
            icon="check"
            color="primary"
            bare={bare}
            aria-label="Confirm"
            onClick={() => toast.show({ title: "Confirmed", tone: "positive" })}
          />
        </Tooltip>
        <Tooltip content="Edit">
          <IconButton
            icon="pencil"
            bare={bare}
            aria-label="Edit"
            onClick={() => toast.show({ title: "Editing item" })}
          />
        </Tooltip>
        <Tooltip content="Delete">
          <IconButton
            icon="trash-2"
            color="negative"
            bare={bare}
            aria-label="Delete"
            onClick={() => toast.show({ title: "Deleted", tone: "negative" })}
          />
        </Tooltip>
        <Tooltip content={liked ? "Unlike" : "Like"}>
          <IconButton
            bare
            icon="heart"
            color={liked ? "negative" : "secondary"}
            aria-label="Like"
            aria-pressed={liked}
            onClick={() => setLiked(!liked)}
          />
        </Tooltip>
        <Tooltip content={saved ? "Remove bookmark" : "Bookmark"}>
          <IconButton
            bare
            icon="bookmark"
            color={saved ? "primary" : "secondary"}
            aria-label="Bookmark"
            aria-pressed={saved}
            onClick={() => setSaved(!saved)}
          />
        </Tooltip>
        <IconButton
          icon="lock"
          bare={bare}
          disabled
          aria-label="Locked"
          onClick={() => {}}
        />
      </Row>
    </Column>
  );
}

export function ButtonGroupTextDemo() {
  const [density, setDensity] = useState("comfortable");
  return (
    <Row align="center" gap="large" wrap>
      <ButtonGroup
        label="Density"
        options={[
          { value: "compact", label: "Compact" },
          { value: "comfortable", label: "Comfortable" },
        ]}
        value={density}
        onValueChange={setDensity}
      />
      <Text size="small" color="secondary">
        Active: {density}
      </Text>
    </Row>
  );
}

export function TabBarShowcaseDemo() {
  const [page, setPage] = useState("home");
  const [variant, setVariant] = useState<"default" | "floating" | "rail">(
    "floating",
  );
  const items = [
    { id: "home", label: "Home", icon: "house" as const },
    { id: "search", label: "Search", icon: "search" as const },
    { id: "inbox", label: "Inbox", icon: "inbox" as const },
    { id: "settings", label: "Settings", icon: "settings" as const },
  ];
  const tabs = items.map((item) => ({
    label: item.label,
    icon: item.icon,
    selected: page === item.id,
    onClick: () => setPage(item.id),
  }));

  return (
    <Column gap="large">
      <ButtonGroup
        label="TabBar variant"
        value={variant}
        onValueChange={(v) => setVariant(v as "default" | "floating" | "rail")}
        options={[
          { value: "floating", label: "Floating" },
          { value: "default", label: "Default" },
          { value: "rail", label: "Rail" },
        ]}
      />
      <Card
        variant="tonal"
        padding="large"
        jss={{
          minHeight: variant === "rail" ? 200 : undefined,
          flexDirection: variant === "rail" ? "row" : "column",
          alignItems: variant === "rail" ? "stretch" : undefined,
          gap: 16,
        }}
      >
        <TabBar variant={variant} aria-label="Demo navigation" tabs={tabs} />
        <Row align="center" gap="small" grow>
          <Badge size="small" tone="info">
            {page}
          </Badge>
          <Text size="small" color="secondary" ellipsis={false}>
            Click or press-and-drag across tabs to scrub selection.
          </Text>
        </Row>
      </Card>
    </Column>
  );
}

const sampleAvatarDataUri =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='sky' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0%25' stop-color='%23184c85'/%3E%3Cstop offset='100%25' stop-color='%232e6fa8'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' fill='url(%23sky)'/%3E%3Ccircle cx='44' cy='21' r='9' fill='%23df7e52'/%3E%3Cpath d='M0 44Q20 27 40 39T64 35V64H0Z' fill='%231d6f63'/%3E%3Cpath d='M0 52Q24 40 46 50T64 48V64H0Z' fill='%23e8e0cf'/%3E%3C/svg%3E";

export function AvatarShowcaseDemo() {
  const toast = useToast();
  return (
    <Column gap="large">
      <Row gap="large" align="center" wrap>
        <Avatar name="Gerard Moreno" src={sampleAvatarDataUri} />
        <Avatar name="Ada Lovelace" />
        <Avatar
          name="Maya Chen"
          badge={<Badge size="small" color="highlight" />}
        />
        <Avatar
          name="Noah Williams"
          badge={<Badge size="small" color="warning" />}
        />
        <AvatarStack>
          <Avatar name="Maya Chen" />
          <Avatar name="Noah Williams" />
          <Avatar name="Iris Okafor" />
        </AvatarStack>
      </Row>
      <Row gap="medium" align="center">
        <BaseButton
          bare
          color="secondary"
          aria-label="Open Gerard's account"
          onClick={() => toast.show({ title: "Opened Gerard’s account" })}
          jss={{ padding: 0, borderRadius: "50%" }}
        >
          <Avatar name="Gerard Moreno" size="small" />
        </BaseButton>
        <Text size="small" color="secondary">
          Click avatar (wrapped in BaseButton)
        </Text>
      </Row>
    </Column>
  );
}

export function BadgeBellDemo() {
  const [unread, setUnread] = useState(true);
  return (
    <Row gap="medium" align="center">
      <Row jss={{ position: "relative" }}>
        <IconButton
          bare
          icon="bell"
          aria-label={unread ? "Mark notifications read" : "Simulate unread"}
          onClick={() => setUnread(!unread)}
        />
        {unread && (
          <Badge
            size="small"
            color="negative"
            jss={{ position: "absolute", top: 2, right: 2 }}
          />
        )}
      </Row>
      <Text size="small" color="secondary">
        {unread
          ? "Unread notification — click bell to clear"
          : "All caught up — click bell to restore"}
      </Text>
    </Row>
  );
}

export function CardFormDemo() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  return (
    <Card padding="large" gap="medium" jss={{ maxWidth: 420 }}>
      <Text bold>Quick message</Text>
      <Field label="Email">
        <TextInput
          placeholder="you@example.com"
          value={email}
          type="email"
          onValueChange={setEmail}
        />
      </Field>
      <Field label="Message">
        <TextInput
          placeholder="How can we help?"
          value={message}
          onValueChange={setMessage}
        />
      </Field>
      <Row justify="flex-end">
        <Button
          color="primary"
          disabled={!email.trim() || !message.trim()}
          onClick={() => {
            toast.show({ title: "Message sent", tone: "positive" });
            setEmail("");
            setMessage("");
          }}
        >
          Send message
        </Button>
      </Row>
    </Card>
  );
}

export function ProgressBarInteractiveDemo() {
  const [progress, setProgress] = useState(0.66);
  const [indeterminate, setIndeterminate] = useState(false);
  const color =
    progress >= 0.9 ? "positive" : progress < 0.25 ? "warning" : "highlight";
  return (
    <Column gap="medium">
      <Row align="center" justify="space-between">
        <Text id="interactive-progress-label" size="small" bold>
          {indeterminate ? "Preparing upload…" : "Uploading assets"}
        </Text>
        <Text size="small" color="secondary">
          {indeterminate ? "Indeterminate" : `${Math.round(progress * 100)}%`}
        </Text>
      </Row>
      <ProgressBar
        progress={indeterminate ? undefined : progress}
        color={indeterminate ? "highlight" : color}
        aria-labelledby="interactive-progress-label"
      />
      <Row align="center" gap="small" wrap>
        <Button
          size="small"
          disabled={indeterminate}
          onClick={() =>
            setProgress((p) => Math.min(1, +(p + 0.15).toFixed(2)))
          }
        >
          +15%
        </Button>
        <Button
          size="small"
          disabled={indeterminate}
          onClick={() => setProgress(0.15)}
        >
          Reset
        </Button>
        <Checkbox
          size="small"
          checked={indeterminate}
          onCheckedChange={setIndeterminate}
          label="Indeterminate"
        />
      </Row>
    </Column>
  );
}

export function CalendarInteractiveDemo() {
  const [picked, setPicked] = useState<Date | null>(
    () => new Date(2026, 11, 14),
  );
  return (
    <Row gap="xlarge" align="flex-start" wrap>
      <Card variant="tonal" padding="large">
        <Calendar showMonthHeader selected={picked} onSelect={setPicked} />
      </Card>
      <Column gap="small" jss={{ paddingTop: 8 }}>
        <Text bold>Selected date</Text>
        <Text size="small" color="secondary">
          {picked
            ? picked.toLocaleDateString("en-GB", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : "None"}
        </Text>
        <Text size="small" color="secondary" ellipsis={false}>
          Supports Arrow keys, Home/End, and PageUp/PageDown across months.
        </Text>
      </Column>
    </Row>
  );
}

export function TooltipShowcaseDemo() {
  const toast = useToast();
  return (
    <Row gap="large" padding="large" align="center" wrap>
      <Tooltip content="Confirms and saves the current changes">
        <Button
          bare
          color="primary"
          onClick={() => toast.show({ title: "Confirmed", tone: "positive" })}
        >
          Hover or focus me
        </Button>
      </Tooltip>
      <Tooltip content="Save document (⌘S)" placement="bottom" align="start">
        <IconButton
          bare
          icon="save"
          aria-label="Save document"
          onClick={() => toast.show({ title: "Document saved" })}
        />
      </Tooltip>
      <Tooltip
        content="A longer explanation stays inside the viewport without overriding internal selectors."
        align="end"
      >
        <Button
          bare
          onClick={() => toast.show({ title: "Opened hint details" })}
        >
          End-aligned hint
        </Button>
      </Tooltip>
    </Row>
  );
}

export function ListInteractiveDemo() {
  const toast = useToast();
  const [selected, setSelected] = useState("account");
  const rows = [
    {
      id: "account",
      headline: "Account",
      body: "Profile, password, and active sessions",
      icon: "user" as const,
      meta: "2FA on",
    },
    {
      id: "notifications",
      headline: "Notifications",
      body: "Mentions, digest cadence, and desktop alerts",
      icon: "bell" as const,
      meta: "Daily",
    },
    {
      id: "billing",
      headline: "Billing",
      body: "Invoices, plan limits, and payment method",
      icon: "credit-card" as const,
      meta: "Pro",
    },
  ];
  return (
    <Card variant="tonal" padding="medium">
      <List aria-label="Settings">
        {rows.map((row) => (
          <ListButtonItem
            key={row.id}
            headline={row.headline}
            body={row.body}
            icon={row.icon}
            selected={selected === row.id}
            addOn={
              <Text size="small" color="inherit">
                {row.meta}
              </Text>
            }
            onClick={() => setSelected(row.id)}
          />
        ))}
        <ListItem
          headline="Workspace ID"
          body="ws_aidos_v6 (static row)"
          icon="hash"
        />
        <ListLinkItem
          href="/Disclosure"
          headline="Disclosure & Sublist docs"
          icon="arrow-up-right"
        />
        <ListButtonItem
          color="negative"
          headline="Sign out everywhere"
          icon="log-out"
          onClick={() =>
            toast.show({
              title: "Signed out of other sessions",
              tone: "warning",
            })
          }
        />
      </List>
    </Card>
  );
}

export function ListNavigationDemo({
  navigation = true,
}: {
  navigation?: boolean;
}) {
  const [selected, setSelected] = useState("Headline 1");
  const items = ["Headline 1", "Headline 2", "Headline 3"];
  return (
    <Card variant="tonal" padding="medium">
      <List
        aria-label={navigation ? "Navigable list" : "Standard tab list"}
        navigation={navigation}
      >
        {items.map((label) => (
          <ListButtonItem
            key={label}
            headline={label}
            selected={selected === label}
            onClick={() => setSelected(label)}
          />
        ))}
      </List>
    </Card>
  );
}
