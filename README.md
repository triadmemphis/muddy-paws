# Muddy Paws

## The exercise

Pick one business problem to build a solution for.

1. **No-shows.** In the owner's words:
   > No-shows are killing us. A groomer blocks out two hours for a doodle, the dog never comes, and that's money we don't get back. It happens a few times a week. I don't know what the answer is, I just know it's a problem.
2. **Regulars drift away.** Nobody notices when a dog that came every six weeks stops coming.
3. **Uneven workload.** One groomer is slammed while another has gaps, and big dogs stack up on one person.

Product has proposed a feature for each one in the [feature briefs](https://claude.ai/artifact/DvLJiKqTzWKX3EXnUeP6fJ).

- Address the problem with the feature Product proposes, or take an entirely new approach.
- Use this codebase as a starting point and expand it, or solve the same problem with entirely different technology.
- Use any tools you like.
- Ask the client questions.
- Be ready to demo what you built and answer questions about your decisions and execution.

## Setup

The quickest way needs only a browser. Open the repo in GitHub Codespaces and the app installs and starts by itself.

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/triadmemphis/muddy-paws)

To work on your own machine instead, clone the repo and run:

```
bin/setup
```

This installs dependencies for both apps, then creates and seeds the database. If you don't have Ruby 3.3 and Node 22, it installs them for you with [mise](https://mise.jdx.dev), and nothing else on your machine changes. You need git, curl and a C compiler (Xcode command line tools on a Mac, `build-essential` on Linux). On Windows, use Codespaces or WSL.

## Run

```
bin/dev
```

Open http://127.0.0.1:5173. The Rails API in `api/` runs on port 3000 and the React app in `web/` runs on port 5173. The React app reaches the API through `/api`.

Or, with Docker instead of a local Ruby and Node:

```
docker compose up
```

It serves the same two ports and seeds the database the first time it starts.

To run the tests:

```
cd api && bin/rails test
cd web && npm test
```

If `bin/setup` installed Ruby and Node for you, put `~/.local/bin/mise exec --` in front of commands like these, for example `~/.local/bin/mise exec -- bin/rails test`.

To reset the data, run `bin/rails db:seed` in `api/`. It wipes the database and reloads the data relative to today's date.
