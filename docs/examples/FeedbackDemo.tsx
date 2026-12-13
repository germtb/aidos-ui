import React, { useState } from "react";
import {
  ActionScope,
  Badge,
  Button,
  Card,
  Checkbox,
  Column,
  ContextualActions,
  Field,
  IconButton,
  Kbd,
  List,
  ListButtonItem,
  Menu,
  MenuItem,
  Notice,
  PopoverTrigger,
  ProgressCircle,
  Row,
  Select,
  Text,
  TextInput,
  useKeybindings,
  useToast,
} from "../../src";

export function NoticeDemo() {
  const [dismissed, setDismissed] = useState(false);
  return (
    <Column gap="medium">
      <Notice title="Workspace synced" tone="positive">
        Local edits are up to date with the remote branch.
      </Notice>
      <Notice tone="info" title="Keyboard shortcuts available">
        Press <Kbd keys={["⌘", "B"]} /> to toggle navigation.
      </Notice>
      <Notice
        tone="warning"
        title="Unsaved draft"
        action={
          <Button size="xsmall" color="secondary" onClick={() => {}}>
            Save
          </Button>
        }
      >
        Changes in this workspace are stored locally until committed.
      </Notice>
      {!dismissed ? (
        <Notice
          tone="negative"
          title="Connection lost"
          onDismiss={() => setDismissed(true)}
        >
          Unable to reach the local server. Retrying in the background.
        </Notice>
      ) : (
        <Row>
          <Button
            size="small"
            color="secondary"
            onClick={() => setDismissed(false)}
          >
            Restore error notice
          </Button>
        </Row>
      )}
    </Column>
  );
}

export function BadgePillDemo() {
  const [tags, setTags] = useState(["Design", "Accessibility", "Zero deps"]);
  return (
    <Column gap="medium">
      <Row gap="small" wrap align="center">
        <Badge>Neutral</Badge>
        <Badge tone="info" icon="info">
          Info
        </Badge>
        <Badge tone="positive" icon="circle-check">
          Ready
        </Badge>
        <Badge tone="warning" icon="triangle-alert">
          Draft
        </Badge>
        <Badge tone="negative" icon="circle-alert">
          Blocked
        </Badge>
      </Row>
      <Row gap="small" wrap align="center">
        {tags.map((tag) => (
          <Badge
            key={tag}
            tone="info"
            onRemove={() => setTags((items) => items.filter((t) => t !== tag))}
            removeLabel={`Remove ${tag}`}
          >
            {tag}
          </Badge>
        ))}
        {tags.length === 0 && (
          <Button
            size="xsmall"
            onClick={() => setTags(["Design", "Accessibility", "Zero deps"])}
          >
            Reset tags
          </Button>
        )}
      </Row>
    </Column>
  );
}

export function IndeterminateProgressDemo() {
  return (
    <Row gap="large" align="center">
      <ProgressCircle size="small" />
      <ProgressCircle size="medium" />
      <ProgressCircle size="large" color="positive" />
    </Row>
  );
}

export function ToastDemo() {
  const toast = useToast();
  return (
    <Row gap="small" wrap>
      <Button
        onClick={() =>
          toast.show({
            title: "Copied to clipboard",
            tone: "positive",
          })
        }
      >
        Success toast
      </Button>
      <Button
        onClick={() =>
          toast.show({
            title: "Branch archived",
            description: "You can restore it anytime from history.",
            tone: "info",
            action: { label: "Undo", onClick: () => {} },
          })
        }
      >
        With action
      </Button>
      <Button
        onClick={() =>
          toast.show({
            title: "Publish failed",
            description: "Sign in to npm before publishing.",
            tone: "negative",
          })
        }
      >
        Error toast
      </Button>
    </Row>
  );
}

export function FieldDemo() {
  const [name, setName] = useState("");
  const [channel, setChannel] = useState("stable");
  const [agree, setAgree] = useState(true);
  const nameError =
    name.trim().length > 0 && name.trim().length < 3
      ? "Use at least 3 characters."
      : undefined;

  return (
    <Column gap="large" jss={{ maxWidth: 360 }}>
      <Field
        label="Workspace name"
        required
        description="Shown in the left navigation header."
        error={nameError}
      >
        <TextInput
          placeholder="e.g. Studio"
          value={name}
          onValueChange={setName}
        />
      </Field>
      <Field
        label="Release channel"
        description="Controls which updates appear automatically."
      >
        <Select
          label="Release channel"
          value={channel}
          onValueChange={setChannel}
          options={[
            { value: "stable", label: "Stable" },
            { value: "beta", label: "Beta" },
            { value: "canary", label: "Canary" },
          ]}
        />
      </Field>
      <Checkbox
        checked={agree}
        onCheckedChange={setAgree}
        label="Enable desktop notifications"
      />
    </Column>
  );
}

export function KeybindingsDemo() {
  const bindings = useKeybindings();
  return (
    <Column gap="medium">
      <Row align="center" justify="space-between" gap="large">
        <Text size="small">Toggle left navigation</Text>
        <Row align="center" gap="small">
          <Kbd keys={["⌘", "B"]} />
          <Text size="small" color="secondary">
            ({String(bindings.toggleNavigation)})
          </Text>
        </Row>
      </Row>
      <Row align="center" justify="space-between" gap="large">
        <Text size="small">Toggle right panel</Text>
        <Row align="center" gap="small">
          <Kbd keys={["⌘", "⇧", "B"]} />
          <Text size="small" color="secondary">
            ({String(bindings.togglePanel)})
          </Text>
        </Row>
      </Row>
      <Row align="center" justify="space-between" gap="large">
        <Text size="small">Select document tab (opt-in)</Text>
        <Text size="small" color="secondary">
          {bindings.selectTab ? String(bindings.selectTab) : "disabled"}
        </Text>
      </Row>
    </Column>
  );
}

const initialDocs = [
  { id: "readme", name: "README.md", pinned: false },
  { id: "spec", name: "Architecture.md", pinned: true },
  { id: "changelog", name: "CHANGELOG.md", pinned: false },
];

export function ContextualActionsDemo() {
  const toast = useToast();
  const [docs, setDocs] = useState(initialDocs);

  return (
    <Column gap="large">
      <Card variant="tonal" padding="small">
        <List aria-label="Documents with contextual actions">
          {docs.map((doc) => (
            <ListButtonItem
              key={doc.id}
              headline={doc.name}
              icon="file-text"
              headlineAddOn={
                doc.pinned ? (
                  <Badge size="small" tone="info">
                    Pinned
                  </Badge>
                ) : undefined
              }
              onClick={() => toast.show({ title: `Opened ${doc.name}` })}
              addOn={
                <ContextualActions>
                  <IconButton
                    size="xsmall"
                    bare
                    icon={doc.pinned ? "pin-off" : "pin"}
                    aria-label={`${doc.pinned ? "Unpin" : "Pin"} ${doc.name}`}
                    onClick={() =>
                      setDocs((items) =>
                        items.map((item) =>
                          item.id === doc.id
                            ? { ...item, pinned: !item.pinned }
                            : item,
                        ),
                      )
                    }
                  />
                  <PopoverTrigger
                    content={({ close }) => (
                      <Menu label={`${doc.name} actions`} onClose={close}>
                        <MenuItem
                          icon="copy"
                          onClick={() =>
                            toast.show({
                              title: `Copied ${doc.name}`,
                              tone: "positive",
                            })
                          }
                        >
                          Copy link
                        </MenuItem>
                        <MenuItem
                          icon="trash-2"
                          destructive
                          onClick={() => {
                            setDocs((items) =>
                              items.filter((item) => item.id !== doc.id),
                            );
                            toast.show({
                              title: `Removed ${doc.name}`,
                              tone: "neutral",
                            });
                          }}
                        >
                          Delete
                        </MenuItem>
                      </Menu>
                    )}
                  >
                    {({ toggle, expanded, id }) => (
                      <IconButton
                        size="xsmall"
                        bare
                        icon="ellipsis"
                        aria-label={`More actions for ${doc.name}`}
                        aria-haspopup="menu"
                        aria-expanded={expanded}
                        aria-controls={id}
                        onClick={() => toggle()}
                      />
                    )}
                  </PopoverTrigger>
                </ContextualActions>
              }
            />
          ))}
        </List>
        {docs.length < initialDocs.length && (
          <Row padding="small">
            <Button size="small" bare onClick={() => setDocs(initialDocs)}>
              Restore files
            </Button>
          </Row>
        )}
      </Card>

      <ActionScope>
        <Card variant="tonal" padding="medium">
          <Row align="center" justify="space-between" gap="medium">
            <Column gap="xsmall">
              <Text bold>Custom ActionScope</Text>
              <Text size="small" color="secondary">
                Hover or focus this card to reveal its action button.
              </Text>
            </Column>
            <ContextualActions>
              <IconButton
                size="small"
                bare
                icon="copy"
                aria-label="Copy snippet"
                onClick={() =>
                  toast.show({ title: "Snippet copied", tone: "positive" })
                }
              />
            </ContextualActions>
          </Row>
        </Card>
      </ActionScope>
    </Column>
  );
}
