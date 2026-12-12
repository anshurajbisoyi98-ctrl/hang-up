# Hang Up

Practise the scam call before the real one comes.

**Try it: https://hang-up.amplify.app** (English and Hindi)

Warnings about scams are easy to agree with and hard to remember when a frightening voice is on the line. Hang Up lets you take the call somewhere safe. You answer, reply and hang up when you are ready, and then you get the call back as a transcript with every trick marked.

Eleven callers, grouped by day, and every day has at least one genuine one. The goal is to learn to check, not to fear every unknown number.

After each call you practise one habit: checking without using anything the caller gave you.

Three pages are for real life rather than practice:

- **A call is worrying me right now.** Tap what the caller wants and get one clear answer.
- **I already lost money.** What to do first, who to call in India, and a place to collect the details the bank will ask for. Those notes are never saved or sent.
- **Someone I love is being fooled.** How to break the call and what to say, without a fight.

## Run it

Needs Node.js 22 or later.

```bash
npm install
npm run dev
```

`npm test` plays every route through every conversation, and checks that no line is missing its Hindi translation.

## How it works

- `src/scenarios.ts` holds the conversations as plain data. Add a caller by adding an entry.
- `src/hi.ts` and `src/i18n.ts` hold the Hindi and the interface text.
- `src/engine.ts` moves through a conversation and records which tactics worked.
- `src/voice.ts` uses the browser's own speech. It can be turned off, and the words are always on screen.

There is no account, tracking or server. Results stay in the browser.

## AWS Amplify

The app is set up for Amplify Gen 3 (`amplify.jsonc`), following the `aws-amplify` skill from the [Agent Toolkit for AWS](https://github.com/aws/agent-toolkit-for-aws). The copy used is in `.claude/skills/aws-amplify` under its own Apache 2.0 licence.

```bash
aws amplifygen3 deploy
```

## Licence

MIT. All callers, companies and events are invented.
