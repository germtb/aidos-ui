import React, { useState } from "react";
import {
  Avatar,
  AvatarStack,
  Badge,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  Column,
  DateInput,
  Field,
  Kbd,
  Link,
  Notice,
  ProgressBar,
  ProgressCircle,
  RangeInput,
  Row,
  Select,
  Switch,
  Text,
  TextInput,
  TextPairing,
  useToast,
} from "../../../src";

export function LandingHero() {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const copyInstall = () => {
    void navigator.clipboard?.writeText("npm install aidos-ui");
    setCopied(true);
    toast.show({ title: "Copied npm install aidos-ui", tone: "positive" });
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Column gap="large" padding={["none", "none"]}>
      <Row align="center" gap="small" wrap>
        <Badge size="small" tone="info" icon="sparkles">
          v6 · 47 KB gzip
        </Badge>
        <Badge size="small" tone="neutral">
          0 runtime deps
        </Badge>
        <Badge size="small" tone="positive">
          React + SSR
        </Badge>
      </Row>

      <Column gap="small" jss={{ maxWidth: 680 }}>
        <Text type="h1" size="xxxlarge" bold ellipsis={false}>
          Calm, desktop-grade React UI.
        </Text>
        <Text size="large" color="secondary" ellipsis={false}>
          Opinionated primitives, tactile motion, refractive glass, and strong
          defaults that compose into full desktop and mobile apps with zero
          custom CSS.
        </Text>
      </Column>

      <Row align="center" gap="medium" wrap>
        <Link color="primary" size="large" href="/VisualSystem" icon="sparkles">
          Visual system
        </Link>
        <Button
          size="large"
          icon={copied ? "check" : "copy"}
          onClick={copyInstall}
          jss={{ fontFamily: "var(--font-mono)", fontWeight: 500 }}
        >
          npm i aidos-ui
        </Button>
        <Link bare size="large" href="/Philosophy" icon="book-open">
          Design principles
        </Link>
      </Row>
    </Column>
  );
}

export function LandingPlayground() {
  const toast = useToast();
  const [progress, setProgress] = useState(68);
  const [density, setDensity] = useState("comfortable");
  const [syncEnabled, setSyncEnabled] = useState(true);
  const [quietFocus, setQuietFocus] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [role, setRole] = useState("editor");
  const [startDate, setStartDate] = useState<Date | null>(
    () => new Date(2026, 11, 18),
  );
  const [invited, setInvited] = useState(["maya@aidos.dev", "noah@aidos.dev"]);

  const sendInvite = () => {
    const email = inviteEmail.trim();
    if (!email) return;
    setInvited((list) => (list.includes(email) ? list : [...list, email]));
    setInviteEmail("");
    toast.show({
      title: `Invited ${email}`,
      description: `Role: ${role}`,
      tone: "positive",
      action: {
        label: "Undo",
        onClick: () =>
          setInvited((list) => list.filter((item) => item !== email)),
      },
    });
  };

  return (
    <Row gap="large" align="stretch" wrap>
      <Card grow basis={340} variant="tonal" padding="xlarge" gap="large">
        <TextPairing
          headline="Tactile controls & motion"
          headlineBold
          headlineAddOn={<Badge size="small" color="highlight" />}
          body="Drag the slider, scrub the segmented control, or flip a switch."
          bodySize="small"
        />

        <Column gap="small">
          <Row align="center" justify="space-between" gap="medium">
            <Row align="center" gap="medium">
              <ProgressCircle progress={progress / 100} size="medium" />
              <ProgressCircle size="small" aria-label="Active sync" />
              <Text size="small" bold>
                Cargol &amp; grooved stone
              </Text>
            </Row>
            <Text size="small" color="secondary" tabular>
              {progress}%
            </Text>
          </Row>
          <ProgressBar progress={progress / 100} aria-label="Demo progress" />
          <RangeInput
            aria-label="Adjust progress"
            value={progress}
            onValueChange={setProgress}
            label={`${progress}%`}
          />
        </Column>

        <Row align="center" justify="space-between" gap="medium" wrap>
          <Text size="small" color="secondary">
            Scrub or click
          </Text>
          <ButtonGroup
            label="Density preview"
            value={density}
            onValueChange={setDensity}
            options={[
              { value: "compact", label: "Compact" },
              { value: "comfortable", label: "Comfortable" },
              { value: "airy", label: "Airy" },
            ]}
          />
        </Row>

        <Column gap="medium">
          <Row align="center" justify="space-between" gap="medium">
            <Text size="small">Elastic switch</Text>
            <Switch
              label="Elastic switch"
              checked={syncEnabled}
              onCheckedChange={setSyncEnabled}
            />
          </Row>
          <Checkbox
            checked={quietFocus}
            onCheckedChange={setQuietFocus}
            label="Pointer-quiet keyboard focus rings"
          />
        </Column>

        <Row
          align="center"
          justify="space-between"
          gap="medium"
          jss={{ marginTop: "auto" }}
        >
          <Row align="center" gap="small">
            <Kbd keys={["⌘", "B"]} />
            <Kbd keys={["⌘", "K"]} />
          </Row>
          <Button
            size="small"
            onClick={() =>
              toast.show({
                title: "Glass toast with swipe-to-dismiss",
                description: "Stacked with FLIP motion.",
                tone: "info",
              })
            }
          >
            Show toast
          </Button>
        </Row>
      </Card>

      <Card grow basis={340} padding="xlarge" gap="large">
        <Row align="center" justify="space-between" gap="medium">
          <TextPairing
            headline="Forms that line up"
            headlineBold
            body="Every input, select, date picker, and button shares 30px height."
            bodySize="small"
          />
          <AvatarStack>
            <Avatar name="Maya Chen" size="small" />
            <Avatar name="Noah Williams" size="small" />
            <Avatar name="Iris Okafor" size="small" />
          </AvatarStack>
        </Row>

        <Field label="Collaborator email">
          <TextInput
            icon="mail"
            type="email"
            placeholder="name@company.com"
            value={inviteEmail}
            onValueChange={setInviteEmail}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendInvite();
            }}
          />
        </Field>

        <Row gap="medium" wrap>
          <Column grow basis={150}>
            <Field label="Role">
              <Select
                label="Role"
                value={role}
                onValueChange={setRole}
                options={[
                  { value: "admin", label: "Admin" },
                  { value: "editor", label: "Editor" },
                  { value: "viewer", label: "Viewer" },
                ]}
              />
            </Field>
          </Column>
          <Column grow basis={160}>
            <Field label="Access starts">
              <DateInput
                aria-label="Access start date"
                date={startDate}
                onDateChange={setStartDate}
              />
            </Field>
          </Column>
        </Row>

        {invited.length > 0 && (
          <Row gap="small" wrap>
            {invited.map((email) => (
              <Badge
                key={email}
                size="small"
                tone="info"
                onRemove={() =>
                  setInvited((list) => list.filter((item) => item !== email))
                }
              >
                {email}
              </Badge>
            ))}
          </Row>
        )}

        <Notice tone="positive" title="Zero app CSS required">
          Defaults handle spacing, focus rings, ARIA wiring, and dark mode.
        </Notice>

        <Row justify="flex-end" gap="small" jss={{ marginTop: "auto" }}>
          <Button
            bare
            disabled={!inviteEmail.trim()}
            onClick={() => setInviteEmail("")}
          >
            Clear
          </Button>
          <Button
            color="primary"
            icon="send"
            disabled={!inviteEmail.trim()}
            onClick={sendInvite}
          >
            Send invite
          </Button>
        </Row>
      </Card>
    </Row>
  );
}
