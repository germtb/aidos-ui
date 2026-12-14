import React, { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  Column,
  Dialog,
  Divider,
  Field,
  IconButton,
  List,
  ListButtonItem,
  ListDivider,
  ListHeaderItem,
  Modal,
  Notice,
  Pane,
  ProgressBar,
  ProgressCircle,
  Row,
  Select,
  Switch,
  Table,
  Text,
  TextInput,
  TextPairing,
  Toolbar,
  Workspace,
  useToast,
} from "../../src";

type Section = "general" | "notifications" | "billing";
type Plan = "starter" | "pro" | "team";

const plans: Array<{
  id: Plan;
  name: string;
  price: string;
  description: string;
}> = [
  {
    id: "starter",
    name: "Starter",
    price: "$0 / mo",
    description: "Personal projects and local workspaces · 1 member",
  },
  {
    id: "pro",
    name: "Pro",
    price: "$16 / mo",
    description: "Unlimited repositories and encrypted sync · up to 5 members",
  },
  {
    id: "team",
    name: "Team",
    price: "$42 / mo",
    description: "SAML SSO, audit logs, and custom retention · unlimited",
  },
];

const invoices = [
  { id: "INV-2026-12", date: "Dec 1, 2026", amount: "$16.00", status: "Paid" },
  { id: "INV-2026-11", date: "Nov 1, 2026", amount: "$16.00", status: "Paid" },
  { id: "INV-2026-10", date: "Oct 1, 2026", amount: "$16.00", status: "Paid" },
];

export function SettingsWorkspaceDemo() {
  const toast = useToast();
  const [section, setSection] = useState<Section>("general");
  const [name, setName] = useState("Aidos Studio");
  const [slug, setSlug] = useState("aidos-studio");
  const [region, setRegion] = useState("eu-west");
  const [density, setDensity] = useState("comfortable");
  const [desktopAlerts, setDesktopAlerts] = useState(true);
  const [mentionsOnly, setMentionsOnly] = useState(false);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [plan, setPlan] = useState<Plan>("pro");
  const [refreshing, setRefreshing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmSlug, setConfirmSlug] = useState("");

  const dirty = name !== "Aidos Studio" || slug !== "aidos-studio";
  const reloadInvoices = () => {
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 700);
  };

  return (
    <Workspace
      data-settings-workspace-demo
      navigationTitle="Settings"
      jss={{
        height: 580,
        flex: "none",
        border: "1px solid var(--divider)",
        borderRadius: 16,
      }}
      navigation={({ dismissNavigation }) => (
        <Pane
          tag="nav"
          aria-label="Settings sections"
          padding={["small", "medium"]}
        >
          <List aria-label="Settings categories">
            <ListHeaderItem headline="Workspace" />
            <ListButtonItem
              headline="General"
              icon="sliders-horizontal"
              selected={section === "general"}
              onClick={() => {
                setSection("general");
                dismissNavigation();
              }}
            />
            <ListButtonItem
              headline="Notifications"
              icon="bell"
              selected={section === "notifications"}
              onClick={() => {
                setSection("notifications");
                dismissNavigation();
              }}
            />
            <ListButtonItem
              headline="Billing & plan"
              icon="credit-card"
              selected={section === "billing"}
              addOn={
                <Text size="small" color="inherit">
                  {plans.find((p) => p.id === plan)?.name}
                </Text>
              }
              onClick={() => {
                setSection("billing");
                dismissNavigation();
              }}
            />
          </List>
        </Pane>
      )}
    >
      <Pane
        overlay="header"
        padding="xlarge"
        aria-label="Settings panel"
        header={
          <Toolbar
            variant="floating"
            headline={
              section === "general"
                ? "General"
                : section === "notifications"
                  ? "Notifications"
                  : "Billing & plan"
            }
            actions={
              section === "general" && dirty ? (
                <Button
                  size="small"
                  color="primary"
                  onClick={() =>
                    toast.show({
                      title: "Workspace settings saved",
                      tone: "positive",
                    })
                  }
                >
                  Save
                </Button>
              ) : section === "billing" ? (
                refreshing ? (
                  <Row align="center" padding={["none", "small"]}>
                    <ProgressCircle size="small" aria-label="Refreshing" />
                  </Row>
                ) : (
                  <IconButton
                    bare
                    icon="refresh-cw"
                    aria-label="Reload invoices"
                    onClick={reloadInvoices}
                  />
                )
              ) : undefined
            }
          />
        }
      >
        <Column
          gap="xlarge"
          jss={{ maxWidth: 600, width: "100%", marginInline: "auto" }}
        >
          {section === "general" && (
            <>
              <Row align="center" gap="large">
                <Avatar name={name || "Aidos"} size="large" />
                <TextPairing
                  headline={name || "Untitled workspace"}
                  headlineBold
                  body={`aidos.app/${slug || "workspace"}`}
                  bodySize="small"
                />
              </Row>

              <Card variant="tonal" padding="large" gap="large">
                <Row align="center" justify="space-between" gap="large" wrap>
                  <TextPairing
                    headline="Workspace name"
                    body="Shown in the sidebar and invites."
                    bodySize="small"
                  />
                  <TextInput
                    aria-label="Workspace name"
                    value={name}
                    onValueChange={setName}
                    jssRoot={{ width: 220 }}
                  />
                </Row>
                <Divider />
                <Row align="center" justify="space-between" gap="large" wrap>
                  <TextPairing
                    headline="Workspace URL"
                    body="Unique path segment."
                    bodySize="small"
                  />
                  <TextInput
                    aria-label="Workspace slug"
                    value={slug}
                    onValueChange={setSlug}
                    jssRoot={{ width: 220 }}
                  />
                </Row>
                <Divider />
                <Row align="center" justify="space-between" gap="large" wrap>
                  <TextPairing
                    headline="Data region"
                    body="Where encrypted snapshots live."
                    bodySize="small"
                  />
                  <Select
                    label="Data region"
                    value={region}
                    onValueChange={setRegion}
                    options={[
                      { value: "eu-west", label: "Europe (Frankfurt)" },
                      { value: "us-east", label: "US East (Virginia)" },
                      { value: "ap-northeast", label: "Asia (Tokyo)" },
                    ]}
                  />
                </Row>
                <Divider />
                <Row align="center" justify="space-between" gap="large" wrap>
                  <TextPairing
                    headline="Interface density"
                    body="Row padding in lists and tables."
                    bodySize="small"
                  />
                  <ButtonGroup
                    label="Interface density"
                    value={density}
                    onValueChange={setDensity}
                    options={[
                      { value: "compact", label: "Compact" },
                      { value: "comfortable", label: "Comfortable" },
                    ]}
                  />
                </Row>
              </Card>

              <Row align="center" justify="space-between" gap="medium" wrap>
                <TextPairing
                  headline="Delete workspace"
                  body="Permanently remove this workspace and all encrypted snapshots."
                  bodySize="small"
                />
                <Button
                  bare
                  color="negative"
                  onClick={() => {
                    setConfirmSlug("");
                    setDeleteOpen(true);
                  }}
                >
                  Delete…
                </Button>
              </Row>
            </>
          )}

          {section === "notifications" && (
            <>
              <Card variant="tonal" padding="large" gap="large">
                <Row align="center" justify="space-between" gap="medium">
                  <TextPairing
                    headline="Desktop alerts"
                    body="Show native notifications for incoming review requests."
                    bodySize="small"
                  />
                  <Switch
                    label="Desktop alerts"
                    checked={desktopAlerts}
                    onCheckedChange={setDesktopAlerts}
                  />
                </Row>
                <Divider />
                <Row align="center" justify="space-between" gap="medium">
                  <TextPairing
                    headline="Direct mentions only"
                    body="Mute thread replies unless your handle is mentioned."
                    bodySize="small"
                  />
                  <Switch
                    label="Direct mentions only"
                    checked={mentionsOnly}
                    onCheckedChange={setMentionsOnly}
                  />
                </Row>
                <Divider />
                <Checkbox
                  checked={weeklyDigest}
                  onCheckedChange={setWeeklyDigest}
                  label="Send weekly activity summary by email"
                />
              </Card>
              <Notice tone="info" title="Quiet hours follow macOS Focus">
                Notifications pause automatically while Do Not Disturb is
                active.
              </Notice>
            </>
          )}

          {section === "billing" && (
            <>
              <Column gap="small">
                <Text size="small" color="secondary" bold>
                  Plan
                </Text>
                <Card variant="tonal" padding="small" gap="none">
                  <List aria-label="Subscription plan" gap="xsmall">
                    {plans.map((item, index) => (
                      <React.Fragment key={item.id}>
                        {index > 0 && <ListDivider />}
                        <ListButtonItem
                          headline={item.name}
                          headlineBold
                          body={item.description}
                          bodySize="small"
                          icon="check"
                          iconJss={{ opacity: plan === item.id ? 1 : 0 }}
                          selected={plan === item.id}
                          addOn={
                            <Text size="small" color="inherit" bold tabular>
                              {item.price}
                            </Text>
                          }
                          onClick={() => {
                            setPlan(item.id);
                            toast.show({
                              title: `Switched to ${item.name} plan`,
                              tone: "positive",
                            });
                          }}
                        />
                      </React.Fragment>
                    ))}
                  </List>
                </Card>
              </Column>

              <Column gap="small">
                <Row align="center" justify="space-between">
                  <Text size="small" color="secondary" bold>
                    Encrypted storage
                  </Text>
                  <Text size="small" color="secondary" tabular>
                    14.2 GB of 50 GB
                  </Text>
                </Row>
                <ProgressBar progress={0.284} aria-label="Storage usage" />
              </Column>

              <Column gap="small">
                <Text size="small" color="secondary" bold>
                  Recent invoices
                </Text>
                <Table>
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td>
                          <Text mono size="small">
                            {inv.id}
                          </Text>
                        </td>
                        <td>{inv.date}</td>
                        <td>
                          <Text size="small" tabular>
                            {inv.amount}
                          </Text>
                        </td>
                        <td>
                          <Badge size="small" tone="positive">
                            {inv.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Column>
            </>
          )}
        </Column>
      </Pane>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        label="Delete workspace"
      >
        <Dialog
          label="Delete workspace"
          close={() => setDeleteOpen(false)}
          footer={
            <>
              <Button bare onClick={() => setDeleteOpen(false)}>
                Cancel
              </Button>
              <Button
                color="negative"
                disabled={confirmSlug !== slug}
                onClick={() => {
                  setDeleteOpen(false);
                  toast.show({
                    title: "Deletion simulated (demo only)",
                    tone: "warning",
                  });
                }}
              >
                Permanently delete
              </Button>
            </>
          }
        >
          <Column padding="xlarge" gap="large">
            <Notice tone="negative" title="This action cannot be undone">
              Type{" "}
              <Text mono bold>
                {slug}
              </Text>{" "}
              below to confirm removing all workspace data.
            </Notice>
            <Field label="Confirm workspace slug">
              <TextInput
                placeholder={slug}
                value={confirmSlug}
                onValueChange={setConfirmSlug}
              />
            </Field>
          </Column>
        </Dialog>
      </Modal>
    </Workspace>
  );
}
