import React, { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Column,
  DarkModeToggle,
  DateInput,
  Disclosure,
  Field,
  IconLink,
  Link,
  List,
  ListButtonItem,
  ListDivider,
  ListHeaderItem,
  Notice,
  Pane,
  ProgressCircle,
  RangeInput,
  Row,
  Select,
  Switch,
  TabBar,
  Text,
  TextArea,
  TextPairing,
  TimeInput,
  Toolbar,
  useToast,
} from "../../src";

export function MobileAppDemo() {
  const toast = useToast();
  const [tab, setTab] = useState<"inbox" | "plan" | "settings">("inbox");
  const [date, setDate] = useState<Date | null>(() => new Date(2026, 11, 14));
  const [time, setTime] = useState<Date | null>(
    () => new Date(2026, 11, 14, 9, 30),
  );
  const [note, setNote] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [backgroundSync, setBackgroundSync] = useState(false);
  const [digest, setDigest] = useState(true);
  const [volume, setVolume] = useState(70);
  const [cadence, setCadence] = useState("daily");
  const [syncNotice, setSyncNotice] = useState(true);

  return (
    <Pane
      data-mobile-app-demo
      overlay="both"
      padding="large"
      aria-label="Mobile companion"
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
        <Toolbar
          variant="floating"
          headline={
            tab === "inbox"
              ? "Inbox"
              : tab === "plan"
                ? "Daily plan"
                : "Settings"
          }
          actions={
            <>
              <DarkModeToggle />
              <IconLink
                bare
                icon="github"
                href="https://github.com/germtb/aidos-ui"
                target="_blank"
                rel="noreferrer"
                aria-label="Aidos UI on GitHub"
              />
            </>
          }
        />
      }
      footer={
        <Column padding={["small", "large"]}>
          <TabBar
            variant="floating"
            aria-label="Mobile sections"
            tabs={[
              {
                label: "Inbox",
                icon: "inbox",
                selected: tab === "inbox",
                onClick: () => setTab("inbox"),
              },
              {
                label: "Plan",
                icon: "calendar",
                selected: tab === "plan",
                onClick: () => setTab("plan"),
              },
              {
                label: "Settings",
                icon: "settings",
                selected: tab === "settings",
                onClick: () => setTab("settings"),
              },
            ]}
          />
        </Column>
      }
    >
      {tab === "inbox" && (
        <Column gap="large">
          <Card variant="tonal" padding="large">
            <Row align="center" gap="large">
              <ProgressCircle progress={0.72} size="medium" />
              <TextPairing
                headline="Sprint 14"
                headlineBold
                body="18 of 25 tasks complete · 72%"
              />
            </Row>
          </Card>
          <List aria-label="Mobile inbox">
            <ListHeaderItem headline="Today" />
            <ListButtonItem
              headline="Maya Chen"
              body="Approved the floating toolbar changes"
              addOn={<Avatar name="Maya Chen" size="small" />}
              onClick={() =>
                toast.show({ title: "Opened Maya’s review", tone: "info" })
              }
            />
            <ListDivider />
            <ListButtonItem
              headline="Release v6.0.0"
              body="Ready for final verification"
              addOn={
                <Badge size="small" tone="positive">
                  Ready
                </Badge>
              }
              onClick={() => setTab("plan")}
            />
          </List>
          {syncNotice && (
            <Notice
              tone="positive"
              title="Sync complete"
              onDismiss={() => setSyncNotice(false)}
            >
              All encrypted updates verified.
            </Notice>
          )}
        </Column>
      )}

      {tab === "plan" && (
        <Column gap="large">
          <Field label="Target date">
            <DateInput
              aria-label="Mobile target date"
              date={date}
              onDateChange={setDate}
            />
          </Field>
          <Field label="Reminder time">
            <TimeInput
              aria-label="Mobile reminder time"
              time={time}
              onTimeChange={setTime}
            />
          </Field>
          <Field label="Quick note">
            <TextArea
              autoGrow
              value={note}
              onValueChange={setNote}
              placeholder="Write a note for your next check-in…"
            />
          </Field>
          <Button
            bare
            onClick={() => setDetailsOpen(!detailsOpen)}
            aria-expanded={detailsOpen}
          >
            {detailsOpen ? "Hide checklist" : "Show checklist"}
          </Button>
          <Disclosure expanded={detailsOpen}>
            <Card variant="tonal" padding="medium" gap="small">
              <Text size="small" color="secondary" ellipsis={false}>
                Check narrow viewport scrolling, glass fallback, and keyboard
                focus before publishing.
              </Text>
            </Card>
          </Disclosure>
          <Button
            color="primary"
            onClick={() => {
              toast.show({ title: "Reminder saved", tone: "positive" });
              setNote("");
            }}
          >
            Save reminder
          </Button>
        </Column>
      )}

      {tab === "settings" && (
        <Column gap="large">
          <Card variant="tonal" padding="large" gap="large">
            <Row align="center" justify="space-between" gap="medium">
              <Text>Push notifications</Text>
              <Switch
                label="Push notifications"
                checked={notifications}
                onCheckedChange={setNotifications}
              />
            </Row>
            <Row align="center" justify="space-between" gap="medium">
              <Text>Background sync</Text>
              <Switch
                label="Background sync"
                checked={backgroundSync}
                onCheckedChange={setBackgroundSync}
              />
            </Row>
            <Checkbox
              checked={digest}
              onCheckedChange={setDigest}
              label="Weekly email digest"
            />
          </Card>

          <Field label="Summary cadence">
            <Select
              label="Summary cadence"
              value={cadence}
              onValueChange={setCadence}
              options={[
                { value: "daily", label: "Daily" },
                { value: "weekly", label: "Weekly" },
                { value: "off", label: "Off" },
              ]}
            />
          </Field>

          <Field label={`Alert volume (${volume}%)`}>
            <RangeInput
              aria-label="Alert volume"
              value={volume}
              onValueChange={setVolume}
            />
          </Field>

          <Link href="/#design-principles" bare color="primary" icon="book-open">
            Read design principles
          </Link>
        </Column>
      )}
    </Pane>
  );
}
