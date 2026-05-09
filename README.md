# 🤖 OpenAI PR Reviewer

<div align="center">

![AI](./docs/images/ai.png)

**An AI-powered GitHub Action that automatically reviews pull requests using OpenAI's GPT models.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-4.x-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![GitHub Actions](https://img.shields.io/badge/GitHub-Actions-2088FF.svg?logo=github-actions)](https://github.com/features/actions)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [How It Works](#-how-it-works)
- [Quick Start](#-quick-start)
- [Configuration](#-configuration)
- [Prompt Templates](#-prompt-templates)
- [FAQ](#-faq)
- [Development](#-development)
- [Code Quality Audit](#-code-quality-audit)
- [License](#-license)

---

## 🌟 Overview

This **OpenAI GPT-based GitHub Action** automatically reviews pull requests by:

- 📝 Generating a **summary** of all changes
- 📦 Creating **release notes** and updating the PR description
- 🔍 Performing a **line-by-line code review** on every changed patch
- 💬 **Replying to follow-up comments** in review conversations when mentioned with `@openai`

> **⚠️ Privacy Note:** Your code (files, diff, PR title/description) will be sent to OpenAI's servers for processing. Please check with your compliance team before using this on private code repositories.
>
> OpenAI's [API data usage policy](https://openai.com/policies/api-data-usage-policies) is more conservative than their ChatGPT offering.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔍 **Automated Code Review** | Reviews each patch in every changed file |
| 📝 **PR Summarization** | Generates a concise summary of all changes |
| 📦 **Release Notes** | Auto-updates the PR description with release notes |
| 💬 **Interactive Conversation** | Reply `@openai` in comments to ask follow-up questions |
| 🚦 **LGTM Filtering** | Optionally skip "looks good" comments to reduce noise |
| 📂 **Path Filtering** | Include/exclude files with glob patterns |
| 🔄 **Concurrency Control** | Rate-limited parallel reviews |
| 🔁 **Auto Retry** | Retries failed API calls automatically |

---

## 🔧 How It Works

```
Pull Request Created / Updated
        │
        ▼
┌───────────────────┐
│  Filter Files     │  (path_filters, max_files)
└────────┬──────────┘
         │
         ▼
┌───────────────────┐
│  Summarize Stage  │  → Sends diffs to OpenAI → Posts PR Summary comment
└────────┬──────────┘
         │
         ▼
┌───────────────────┐
│  Review Stage     │  → Sends each patch to OpenAI → Posts inline review comments
└────────┬──────────┘
         │
         ▼
┌───────────────────┐
│  Comment Reply    │  → If user mentions @openai in a review comment → AI replies
└───────────────────┘
```

---

## 🚀 Quick Start

Add the following file to your repository at `.github/workflows/openai-pr-reviewer.yml`:

```yaml
name: Code Review

permissions:
  contents: read
  pull-requests: write

on:
  pull_request:
  pull_request_review_comment:
    types: [created]

concurrency:
  group:
    ${{ github.repository }}-${{ github.event.number || github.head_ref ||
    github.sha }}-${{ github.workflow }}-${{ github.event_name ==
    'pull_request_review_comment' && 'pr_comment' || 'pr' }}
  cancel-in-progress: ${{ github.event_name != 'pull_request_review_comment' }}

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: AbhiramDhanvi/openai-pr-reviewer@main
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
        with:
          debug: false
          review_comment_lgtm: false
```

### 🔑 Required Secrets

| Secret | Description |
|---|---|
| `GITHUB_TOKEN` | Automatically available in GitHub Actions — used to post comments |
| `OPENAI_API_KEY` | Your OpenAI API key — [get one here](https://platform.openai.com/account/api-keys) |

---

## ⚙️ Configuration

All inputs are configured in the workflow `with:` block. See [`action.yml`](./action.yml) for full details.

| Input | Default | Description |
|---|---|---|
| `debug` | `false` | Enable debug mode — logs all messages between OpenAI and the action in CI |
| `max_files` | `60` | Max files to review (≤ 0 = unlimited) |
| `review_comment_lgtm` | `false` | Leave comments even when the patch looks good |
| `path_filters` | `""` | Glob rules to include/exclude files (prefix `!` to exclude) |
| `openai_model` | `gpt-3.5-turbo` | OpenAI model to use (`gpt-4`, `gpt-3.5-turbo`, etc.) |
| `openai_model_temperature` | `0.0` | Model temperature (0.0 = deterministic) |
| `openai_retries` | `3` | Number of retries on API failure |
| `openai_timeout_ms` | `60000` | Request timeout in milliseconds |
| `openai_concurrency_limit` | `4` | Max concurrent OpenAI API calls |
| `system_message` | _(see action.yml)_ | Override the system prompt sent to OpenAI |

### 📂 Path Filters Example

```yaml
with:
  path_filters: |
    !dist/**
    !**/*.lock
    src/**
    *.ts
```

> Lines starting with `!` are **exclusion rules**. All others are **inclusion rules**.

---

## 💬 Interactive Bot Conversations

You can reply to any review comment left by this bot and get a context-aware response:

```
@openai Can you suggest a more efficient approach for this function?
```

The bot will respond using:
- The **full file content** (if within token limits)
- The **file diff**
- The **existing conversation chain**
- The **PR summary**

---

## 📄 Prompt Templates

All prompts are fully customizable via `action.yml`. Key templates:

| Template | Purpose |
|---|---|
| `system_message` | System-level instruction for the AI |
| `review_patch` | Prompt for reviewing individual code patches |
| `summarize_file_diff` | Prompt for summarizing per-file diffs |
| `summarize` | Prompt for the final PR summary |
| `summarize_release_notes` | Prompt for release notes generation |
| `comment` | Prompt for replying to user review comments |

See all defaults in [`action.yml`](./action.yml). Any suggestions for improving the prompts are welcome!

---

## 📸 Screenshots

<details>
<summary>Click to expand screenshots</summary>

### PR Summary
![PR Summary](./docs/images/openai-pr-summary.png)

### PR Release Notes
![PR Release Notes](./docs/images/openai-pr-release-notes.png)

### PR Review Comments
![PR Review](./docs/images/openai-pr-review.png)

### AI Conversation Reply
![PR Conversation](./docs/images/openai-review-conversation.png)

</details>

---

## ❓ FAQ

### Can I review pull requests from forks?

GitHub Actions limits secret access from forked repos. Use `pull_request_target` instead:

```yaml
on:
  pull_request_target:
```

> ⚠️ With `pull_request_target`, ensure you check out the correct commit to avoid security risks. See [GitHub docs](https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#pull_request_target).

### How do I debug the OpenAI messages?

Set `debug: true` in your workflow file to print all messages between OpenAI and the action in CI logs.

### Which OpenAI models are supported?

Any model available through the [OpenAI Chat Completions API](https://platform.openai.com/docs/guides/chat), including:
- `gpt-4`
- `gpt-3.5-turbo`
- `gpt-4-turbo`

---

## 🛠️ Development

> Requires **Node.js 16+**

### Install Dependencies

```bash
npm install
```

### Build

```bash
npm run build
```

### Format Code

```bash
npm run format
```

### Lint

```bash
npm run lint
```

### Package for Distribution

```bash
npm run package
```

### Run All (build + format + lint + package + test)

```bash
npm run all
```

### Project Structure

```
openai-pr-reviewer/
├── src/
│   ├── main.ts           # Entry point — routes events to handlers
│   ├── bot.ts            # OpenAI ChatGPT API wrapper with retry logic
│   ├── review.ts         # PR review logic (summary + patch review)
│   ├── review-comment.ts # Handles @openai mentions in review comments
│   ├── commenter.ts      # GitHub comment CRUD (create/replace/append/prepend)
│   ├── options.ts        # Options, Prompts, Inputs, PathFilter classes
│   ├── tokenizer.ts      # Token counting with tiktoken
│   ├── utils.ts          # Generic retry utility
│   └── fetch-polyfill.js # node-fetch polyfill for Node.js < 18
├── __tests__/
│   └── main.test.ts      # Integration test (runs in GitHub Actions env)
├── dist/                 # Bundled output (ncc)
├── lib/                  # TypeScript compiled output
├── action.yml            # GitHub Action definition & prompt templates
└── package.json
```

---

## 📊 Code Quality Audit

This fork includes the following improvements over the original codebase:

| Area | Issue Fixed |
|---|---|
| **Windows Compatibility** | Fixed single-quoted glob pattern in `format` npm script |
| **Type Safety** | Replaced all `any` types with proper typed interfaces (`ReviewComment`, `IssueComment`) and generics |
| **ESLint Config** | Disabled `import/no-unresolved` — incompatible with ESM `.js` → `.ts` resolution |
| **Error Handling** | Updated all catch blocks from `e: any` to `e: unknown` with safe `instanceof Error` checks |
| **Unsafe Finally** | Removed `return` from `finally` block in `bot.ts` (fixes `no-unsafe-finally` lint rule) |
| **Console Statements** | Replaced `console.warn` with `core.warning` for consistent GitHub Actions logging |
| **Return Types** | Added explicit `Promise<void>` return types to all exported async functions |

---

## 📜 License

[MIT](./LICENSE) © [Abhiram Dhanvi](https://github.com/AbhiramDhanvi)

---

<div align="center">

**Built with ❤️ on top of [OpenAI's GPT](https://platform.openai.com/) and [GitHub Actions](https://github.com/features/actions)**

⭐ Star this repo if you find it useful!

</div>
