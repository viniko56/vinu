# Local OpenJarvis integration

The portfolio's assistant tries a local OpenJarvis API first, then falls back
to the existing `/api/ask-agent` function. Vite proxies `/jarvis-api` to
`OPENJARVIS_URL` (default `http://127.0.0.1:8000`). This proxy is for local
development; it does not expose a developer's local assistant on the deployed
public website.

## Install and run OpenJarvis

OpenJarvis is a separate Python service, not a React dependency. Install it
from its upstream repository and start its API:

```bash
git clone https://github.com/open-jarvis/OpenJarvis.git
cd OpenJarvis
uv sync --extra server
uv run jarvis init
uv run jarvis serve --port 8000
```

Configure an inference engine and model in OpenJarvis before asking questions.
See the [OpenJarvis quick start](https://github.com/open-jarvis/OpenJarvis/blob/main/docs/getting-started/quickstart.md)
for supported local engines and model setup.

In another terminal, copy `.env.example` to `.env.local` if needed, set
`OPENJARVIS_URL`, and run this portfolio with `npm run dev`. The assistant
will discover a model via `/v1/models` and send chat requests to
`/v1/chat/completions`.

## Karen voice

The assistant has an opt-in “Enable Karen voice” control. It uses the browser's
installed speech synthesis voice whose name includes “Karen”; it does not
download or impersonate a voice. Voice availability depends on the browser and
operating system. If Karen is not installed, the control explains that rather
than silently switching to a different voice.

## Gmail permissions

Gmail has **not** been connected. The upstream OpenJarvis Google OAuth flow
currently requests `gmail.modify` together with other Google scopes. That
exceeds the read-only permission selected for this integration, so this
project does not start that authorization flow or request Gmail tokens.
Connecting Gmail read-only requires a separate OAuth setup restricted to
`https://www.googleapis.com/auth/gmail.readonly` and a compatible local
connector. Do not paste Google client secrets or mailbox tokens into the
frontend or commit them to this repository.
