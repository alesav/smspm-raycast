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
import { sendSms, SmspmApiError } from "./smspm-client";

interface Preferences {
  hash: string;
  token: string;
  defaultSender?: string;
}

interface FormValues {
  toNumber: string;
  fromNumber: string;
  text: string;
}

function ResultView({
  result,
  toNumber,
}: {
  result: Awaited<ReturnType<typeof sendSms>>;
  toNumber: string;
}) {
  const markdown = `# SMS sent\n\n**To:** ${toNumber}\n\n**Status:** ${result.status ?? "unknown"}\n\n**Message ID:** \`${result.id ?? "n/a"}\``;
  return <Detail markdown={markdown} />;
}

export default function Command() {
  const { hash, token, defaultSender } = getPreferenceValues<Preferences>();
  const { push } = useNavigation();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(values: FormValues) {
    if (!values.toNumber || !values.fromNumber || !values.text) {
      await showToast({
        style: Toast.Style.Failure,
        title: "All fields are required",
      });
      return;
    }

    setIsLoading(true);
    const toast = await showToast({
      style: Toast.Style.Animated,
      title: "Sending SMS…",
    });

    try {
      const result = await sendSms({ hash, token }, values);
      toast.style = Toast.Style.Success;
      toast.title = `Sent — ${result.status ?? "queued"}`;
      push(<ResultView result={result} toNumber={values.toNumber} />);
    } catch (error) {
      toast.style = Toast.Style.Failure;
      toast.title = "Failed to send SMS";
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
          <Action.SubmitForm title="Send SMS" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="toNumber"
        title="To"
        placeholder="37256789045"
        info="International format, no leading +"
      />
      <Form.TextField
        id="fromNumber"
        title="Sender ID"
        defaultValue={defaultSender ?? "SMSPM.com"}
        info="One of your approved Sender IDs (App → SMS → Sender request)"
      />
      <Form.TextArea
        id="text"
        title="Message"
        placeholder="Hello from SMSPM!"
      />
    </Form>
  );
}
