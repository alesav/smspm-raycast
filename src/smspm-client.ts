// src/smspm-client.ts
//
// Framework-free client for the SMSPM API — deliberately has zero
// dependency on @raycast/api so it can be unit tested with plain
// node:test + nock (see test/smspm-client.test.mjs), without needing a
// Raycast installation or the `ray` CLI runtime.
//
// Real response shapes (verified against our own worker code and API
// docs, not guessed):
//   send success -> { messages: [ { id, toNumber, status } ] }
//   send error   -> { error: "..." }
//   status       -> { id, toNumber, status, price, country, carrier }
//   balance      -> { hash, balance, minBalance, stale? }

const BASE_URL = "https://api.smspm.com";

export interface SmspmCredentials {
  hash: string;
  token: string;
}

export interface SmspmMessage {
  id: string;
  toNumber: string;
  status: string;
  error?: string;
}

export interface SendSmsResult {
  id: string | null;
  toNumber: string;
  status: string | null;
  messages: SmspmMessage[];
}

export interface BalanceResult {
  hash: string;
  balance: number;
  minBalance?: number;
  stale?: boolean;
}

interface ErrorBody {
  error?: string;
}

type SendResponseBody = ErrorBody & { messages?: SmspmMessage[] };
type StatusResponseBody = ErrorBody & Record<string, unknown>;
type BalanceResponseBody = ErrorBody & Partial<BalanceResult>;

export class SmspmApiError extends Error {}

async function parseJsonSafe<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    return {} as T;
  }
}

function assertOk(body: ErrorBody, response: Response): void {
  if (body.error) {
    throw new SmspmApiError(body.error);
  }
  if (!response.ok) {
    throw new SmspmApiError(`SMSPM returned HTTP ${response.status}`);
  }
}

export async function sendSms(
  creds: SmspmCredentials,
  params: { fromNumber: string; toNumber: string; text: string },
): Promise<SendSmsResult> {
  const response = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      hash: creds.hash,
      token: creds.token,
      fromNumber: params.fromNumber,
      toNumber: params.toNumber,
      text: params.text,
    }),
  });

  const body = await parseJsonSafe<SendResponseBody>(response);
  assertOk(body, response);

  const messages = body.messages ?? [];
  const first = messages[0];

  return {
    id: first?.id ?? null,
    toNumber: first?.toNumber ?? params.toNumber,
    status: first?.status ?? null,
    messages,
  };
}

export async function getSmsStatus(
  creds: SmspmCredentials,
  messageId: string,
): Promise<Record<string, unknown>> {
  const url = new URL(`${BASE_URL}/smsdetails`);
  url.searchParams.set("id", messageId);
  url.searchParams.set("hash", creds.hash);
  url.searchParams.set("token", creds.token);

  const response = await fetch(url.toString());
  const body = await parseJsonSafe<StatusResponseBody>(response);
  assertOk(body, response);

  return body;
}

export async function getBalance(
  creds: SmspmCredentials,
): Promise<BalanceResult> {
  const url = new URL(`${BASE_URL}/balance`);
  url.searchParams.set("hash", creds.hash);
  url.searchParams.set("token", creds.token);

  const response = await fetch(url.toString());
  const body = await parseJsonSafe<BalanceResponseBody>(response);
  assertOk(body, response);

  // hash/balance are guaranteed present once assertOk() hasn't thrown —
  // SMSPM's /balance only omits them alongside an `error` field, which
  // assertOk() already turned into a thrown SmspmApiError above.
  return body as BalanceResult;
}
