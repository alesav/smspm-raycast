/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** API Hash - Find this at SMSPM App → API (app.smspm.com/app/api) */
  "hash": string,
  /** API Token - Click "Manage API Tokens" on the API page to generate one */
  "token": string,
  /** Default Sender ID - Pre-fills the Sender ID field in Send SMS. Leave blank to type it each time. */
  "defaultSender": string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `send-sms` command */
  export type SendSms = ExtensionPreferences & {}
  /** Preferences accessible in the `get-sms-status` command */
  export type GetSmsStatus = ExtensionPreferences & {}
  /** Preferences accessible in the `check-balance` command */
  export type CheckBalance = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `send-sms` command */
  export type SendSms = {}
  /** Arguments passed to the `get-sms-status` command */
  export type GetSmsStatus = {}
  /** Arguments passed to the `check-balance` command */
  export type CheckBalance = {}
}

