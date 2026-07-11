import { getPreferenceValues, showHUD, showToast, Toast } from "@raycast/api";
import { getBalance, SmspmApiError } from "./smspm-client";

interface Preferences {
  hash: string;
  token: string;
}

export default async function Command() {
  const { hash, token } = getPreferenceValues<Preferences>();

  try {
    const result = await getBalance({ hash, token });
    const staleNote = result.stale ? " (may be a few minutes stale)" : "";
    await showHUD(`💰 SMSPM balance: ${result.balance}${staleNote}`);
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Failed to check balance",
      message: error instanceof SmspmApiError ? error.message : String(error),
    });
  }
}
