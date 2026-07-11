import { useState } from "react";
import {
  Action,
  ActionPanel,
  Form,
  Toast,
  getPreferenceValues,
  showToast,
  Detail,
  useNavigation,
} from "@raycast/api";
import { getSmsStatus, SmspmApiError } from "./smspm-client";

interface Preferences {
  hash: string;
  token: string;
}

function StatusView({ status }: { status: Record<string, unknown> }) {
  const lines = Object.entries(status)
    .map(([key, value]) => `**${key}:** ${value}`)
    .join("\n\n");
  return <Detail markdown={`# SMS Status\n\n${lines}`} />;
}

export default function Command() {
  const { hash, token } = getPreferenceValues<Preferences>();
  const { push } = useNavigation();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(values: { messageId: string }) {
    if (!values.messageId) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Message ID is required",
      });
      return;
    }

    setIsLoading(true);
    const toast = await showToast({
      style: Toast.Style.Animated,
      title: "Looking up status…",
    });

    try {
      const status = await getSmsStatus({ hash, token }, values.messageId);
      toast.style = Toast.Style.Success;
      toast.title = `Status: ${status.status ?? "unknown"}`;
      push(<StatusView status={status} />);
    } catch (error) {
      toast.style = Toast.Style.Failure;
      toast.title = "Failed to look up status";
      toast.message =
        error instanceof SmspmApiError ? error.message : String(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Get Status" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="messageId"
        title="Message ID"
        placeholder="Returned by a previous Send SMS"
      />
    </Form>
  );
}
