import React, { useId, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Column,
  Disclosure,
  Field,
  Icon,
  List,
  ListButtonItem,
  RangeInput,
  Row,
  Sublist,
  Switch,
  Tabs,
  Text,
  TextInput,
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
