import test from "node:test";
import assert from "node:assert/strict";
import nock from "nock";

// Importing the .ts source directly — run via `node --experimental-strip-types`
// or after `tsc`; see test script in package.json.
import { sendSms, getSmsStatus, getBalance, SmspmApiError } from "../src/smspm-client.ts";

const creds = { hash: "test-hash", token: "test-token" };

test.beforeEach(() => nock.cleanAll());

test("sendSms: flattens the first message on success", async () => {
	nock("https://api.smspm.com")
		.post("/", (body) => body.hash === "test-hash" && body.toNumber === "37256789045")
		.reply(200, { messages: [{ id: "msg-1", toNumber: "37256789045", status: "Added to queue" }] });

	const result = await sendSms(creds, { fromNumber: "SMSPM.com", toNumber: "37256789045", text: "Hi" });
	assert.equal(result.id, "msg-1");
	assert.equal(result.status, "Added to queue");
});

test("sendSms: throws SmspmApiError with the API-provided message", async () => {
	nock("https://api.smspm.com").post("/").reply(200, { error: "Sender ID not approved" });

	await assert.rejects(
		() => sendSms(creds, { fromNumber: "Unapproved", toNumber: "37256789045", text: "Hi" }),
		SmspmApiError,
	);
});

test("getSmsStatus: returns the raw status payload", async () => {
	nock("https://api.smspm.com")
		.get("/smsdetails")
		.query({ id: "msg-1", hash: "test-hash", token: "test-token" })
		.reply(200, { id: "msg-1", toNumber: "37256789045", status: "Delivered", price: 0.042 });

	const result = await getSmsStatus(creds, "msg-1");
	assert.equal(result.status, "Delivered");
});

test("getSmsStatus: throws SmspmApiError on 404", async () => {
	nock("https://api.smspm.com")
		.get("/smsdetails")
		.query({ id: "unknown", hash: "test-hash", token: "test-token" })
		.reply(404, { error: "Not found" });

	await assert.rejects(() => getSmsStatus(creds, "unknown"), SmspmApiError);
});

test("getBalance: returns the balance", async () => {
	nock("https://api.smspm.com")
		.get("/balance")
		.query({ hash: "test-hash", token: "test-token" })
		.reply(200, { hash: "test-hash", balance: 42.5, minBalance: 5 });

	const result = await getBalance(creds);
	assert.equal(result.balance, 42.5);
});

test("getBalance: surfaces stale:true from the API response", async () => {
	nock("https://api.smspm.com")
		.get("/balance")
		.query({ hash: "test-hash", token: "test-token" })
		.reply(200, { hash: "test-hash", balance: 100, stale: true });

	const result = await getBalance(creds);
	assert.equal(result.stale, true);
});

test("getBalance: throws SmspmApiError on invalid token", async () => {
	nock("https://api.smspm.com")
		.get("/balance")
		.query({ hash: "test-hash", token: "test-token" })
		.reply(401, { error: "Invalid token" });

	await assert.rejects(() => getBalance(creds), SmspmApiError);
});
