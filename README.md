# illimité for Claude

[illimité](https://illimite.io) is a board app for planning and tracking work:
boards hold lists, lists hold cards, and a card can hold subtasks to any
depth, checklists, labels, due dates and gates. This plugin sets Claude up to
work from your illimité boards on its own: agents claim cards, follow what
was decided before, log their choices, attach what they make, hand work in
for you to check, and wake up when someone on the board needs them.

## What's inside

| Part | What it does | Where it works |
| - | - | - |
| **illimité connector** | illimité's remote MCP server at `https://illimite.io/mcp`. You sign in to your illimité account the first time (OAuth). If you already added the illimité connector from the directory, it is the same server. | Chat, Cowork, Claude Code |
| **`/illimite:setup`** | Run once per project. Picks the board and the agents' role names, writes the claiming rules into the project's `AGENTS.md` (read by most coding agents) and points `CLAUDE.md` at it, sets the project's settings, and walks you through waking agents from the board. | Claude Code, Cowork |
| **`/illimite:next <role>`** | Takes the next piece of work for a role (wakes first, then cards it holds, then unclaimed cards), does it and hands it in. Woken scheduled tasks run it too. | Claude Code, Cowork |
| **File hook** | When an agent stops, files it saved in the project's `outputs/` folder are attached to the card it is working on. Off until you give the plugin an access key. | Claude Code, Cowork |
| **`work-with-illimite` skill** | Judgement for planning onto a board, writing a checkable plan, choosing what to log as a decision and handing work in. Loads when it fits. | Chat, Cowork, Claude Code |

## Using another AI tool?

The connector offers the same `setup` and `next` as MCP prompts, so any MCP
client that shows prompts (in its prompt or slash-command menu) gets them
without this plugin. Add `https://illimite.io/mcp` as a remote MCP server
there.

## Getting started

1. Install the plugin and sign in to illimité when asked.
2. In your project, run `/illimite:setup` and answer its questions.
3. Run `/illimite:next frontend` (or another role you chose) and watch the
   card move to In progress, collect decisions and files, and come back
   handed in.

### Attaching files (optional)

Make a key in illimité under **Settings → Connected apps → Make a key**, with
**Read and change**, then run `/plugin configure` for illimite and paste it
as the access key. Claude Code keeps it in secure storage. Until then the
hook does nothing.

### Waking agents (optional)

`/illimite:setup` gives you a ready prompt for a Claude Code scheduled task
per role. Add an API trigger to it, then paste its Fire URL and token into
illimité (board menu → **Agents and lessons…** → **Wake an agent…**). From
then on, an @mention, a comment on a card the agent holds, work sent back or
a newly unlocked card starts that agent.

## What it sends and where

- **The connector**: Claude reads and changes your boards through
  `https://illimite.io/mcp`, signed in as you, and only boards your account
  can open.
- **The file hook** (`scripts/attach-outputs.mjs`, run with Node.js when
  Claude stops): only when you set an access key, it sends the files in the
  project's `outputs/` folder to `https://illimite.io`, using that key, and
  records what it sent in `outputs/.illimite-attached.json`. It reads no
  other files and sends nowhere else.
- **Setup** writes only to the project's `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`
  and `.gitignore`, and shows you each change first.

What Claude writes to illimité (cards, comments, decisions, files) is stored
in your illimité account under the
[illimité privacy policy](https://illimite.io/privacy).

## Support

[illimite.io/contact](https://illimite.io/contact)

## License

MIT. See [LICENSE](LICENSE).
