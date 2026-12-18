import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { SpanStatusCode, trace } from "@opentelemetry/api";
import { init } from "logika-otel";

const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url)));
init({
  serviceVersion: pkg.version,
  ledger: new URL("./logika.json", import.meta.url).pathname,
});

const tracer = trace.getTracer("starter");
const port = Number(process.env.PORT ?? 3000);

const USAGE = `POST /orders with {"amount": 12.5} places an order.
An amount of 0 or less breaks the ledger's rule, and Logika raises an issue.
`;

createServer(async (request, response) => {
  if (request.method === "POST" && request.url === "/orders") {
    const { status, body } = await placeOrder(await read(request));
    response.writeHead(status, { "content-type": "application/json" });
    response.end(JSON.stringify(body));
    return;
  }
  response.writeHead(200, { "content-type": "text/plain" });
  response.end(USAGE);
}).listen(port, () => console.log(`listening on ${port}`));

async function placeOrder(text) {
  let amount;
  try {
    amount = Number(JSON.parse(text).amount);
  } catch {
    amount = Number.NaN;
  }
  if (!Number.isFinite(amount)) {
    return { status: 400, body: { error: 'send {"amount": 12.5}' } };
  }
  const order_id = randomUUID();
  return tracer.startActiveSpan(
    "order",
    { attributes: { order_id, amount: amount.toFixed(2) } },
    async (span) => {
      try {
        // Store the order here: whatever this awaits is inside the span.
        return { status: 201, body: { order_id, amount } };
      } catch (error) {
        span.recordException(error);
        span.setStatus({ code: SpanStatusCode.ERROR });
        throw error;
      } finally {
        span.end();
      }
    },
  );
}

async function read(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return Buffer.concat(chunks).toString();
}
