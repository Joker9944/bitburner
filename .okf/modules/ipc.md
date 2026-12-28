---
type: Module
title: IPC
description: Port-based messaging between scripts, with request/response and broadcast flavours.
resource: src/lib/ipc/
tags: [library, ipc]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-28T21:13:02Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: port-client
    resource: src/lib/ipc/IpcPortClient.ts
  - id: messaging
    resource: src/lib/ipc/messaging/
  - id: broadcast
    resource: src/lib/ipc/broadcast/
---

# Overview

Three layers on top of Netscript ports. Which port is used for what is in the
[port map](/architecture/ports.md).

| Layer       | Files                                                                | Role                                                |
| ----------- | -------------------------------------------------------------------- | --------------------------------------------------- |
| Port client | `IpcPortClient.ts`                                                   | JSON envelopes on one inbound and one outbound port |
| Messaging   | `messaging/IpcMessagingClient.ts`, `messaging/IpcMessagingServer.ts` | request/response with endpoints                     |
| Broadcast   | `broadcast/IpcBroadcastServer.ts`, `broadcast/IpcBroadcastClient.ts` | one current value on a port, read by everyone       |

# Envelope

Every port message is a JSON-serialised envelope.[^port-client]

| Field       | Meaning                                                                                         |
| ----------- | ----------------------------------------------------------------------------------------------- |
| `author`    | identifier of the sender                                                                        |
| `recipient` | identifier of the reader, `ALL` for broadcasts                                                  |
| `sent`      | send time in ms since epoch, used by the [port cleanup daemon](/scripts/port-cleanup-daemon.md) |
| `data`      | payload                                                                                         |

# Port client

| Method      | Behaviour                                                                      |
| ----------- | ------------------------------------------------------------------------------ |
| `read`      | wait until the **head** message is for this identifier, then consume it        |
| `tryRead`   | like `read`, but give up after a number of 200 ms polls, returning `undefined` |
| `peek`      | wait until the port is non-empty, return the head message without consuming    |
| `write`     | retry every 200 ms until the outbound port has room                            |
| `forcePeek` | head message or `undefined`, no waiting                                        |
| `pop`       | drop the head message                                                          |

`simplex` constructors use one port both ways, `duplex` constructors separate in and out.

# Messaging

A message carries `endpoint` (an enum value of the server), `messageId`
(`<identifier>-<pid>-<counter>`) and optional `messageData`. The client sends and then reads
messages addressed to it until one carries its message id; others, such as a response
left over from a previous instance, are dropped. It assumes one outstanding request per
identifier. The server's `listen` returns a handler whose `respond` answers
the requester; `tryListen` gives up like `tryRead` and returns `undefined`.[^messaging]

# Broadcast

The server replaces the single message on its port (`pop`, then `write`). Clients only
`peek`, so the value stays for every later reader.[^broadcast]

[^port-client]: `src/lib/ipc/IpcPortClient.ts`

[^messaging]: `src/lib/ipc/messaging/`

[^broadcast]: `src/lib/ipc/broadcast/`
