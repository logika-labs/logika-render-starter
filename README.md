# Render starter

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/logika-labs/logika-render-starter)

A Node server (no framework, `node:http`) with Logika's enhancer (`logika-otel`) started at the top of `server.mjs`: it sends spans in batches, ends its instance cleanly when Render stops the process, and reads the commit from `RENDER_GIT_COMMIT`. The ledger, `logika.json`, declares one event, `order`, whose amount must be positive. Any language with an enhancer runs on Render the same way.

## Set it up

You need the `logika` CLI (`curl -fsSL https://logika.host/install.sh | sh`) and a Logika account. In a clone of this repository:

```sh
logika login      # pick or create a project: its id goes into logika.json, a token into .env
logika sync       # send the starter's ledger, so what the app sends is judged by it
logika api keys create '{"ledger": "starter", "env": "prod"}'   # its secret is the app's key
```

`render.yaml` is a Blueprint for one free web service: press the button above (or, in the Render Dashboard, **New → Blueprint** and pick your copy of this repository), and paste `authorization=Bearer%20ls_…` when it asks for `OTEL_EXPORTER_OTLP_HEADERS`.

## Try it

```sh
curl -X POST https://logika-starter.onrender.com/orders -d '{"amount": 12.5}'   # an order
curl -X POST https://logika-starter.onrender.com/orders -d '{"amount": -3}'     # an order the ledger refuses
```

Within five minutes the console shows the second as an issue, `order: amount must be > 0`, and `logika query` lists it for your coding agent. `logika init` adds the agent's hooks and skills when you build on the starter.

Guide: https://logika.host/docs/render/
