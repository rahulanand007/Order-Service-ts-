/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  CreateQueueCommand,
  GetQueueUrlCommand,
  GetQueueUrlCommandOutput,
  SQSClient,
} from "@aws-sdk/client-sqs";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const REGION = process.env.AWS_REGION || "ap-south-1";
const ENV = (process.env.SQS_SCOPE || "dev").toUpperCase();
const ENV_FILE_PATH = path.join(process.cwd(), ".env");

const sqsClient = new SQSClient({ region: REGION });

//Update the queue names here when adding new queues
const queueNames = [
  "ORDER_CREATED_PAYMENT",
  "PAYMENT_SUCCESS_ORDER",
  "PAYMENT_FAILED_ORDER",
  "ORDER_CONFIRMED_TO_INVENTORY",
  "ORDER_CONFIRMED_COMMUNICATION",
  "ORDER_DELIVERY_ASSIGNED_COMMUNICATION",
  "ORDER_STORE_ACCEPTED_COMMUNICATION",
  "ORDER_STORE_CANCELLED_COMMUNICATION",
  "ORDER_USER_CANCELLED_COMMUNICATION",
  "ORDER_USER_CANCELLED_DELIVERY",
  "ORDER_READY_FOR_PICKUP_COMMUNICATION",
  "ORDER_DELIVERY_PICKED_COMMUNICATION",
  "ORDER_DELIVERY_ARRIVED_USER_COMMUNICATION",
  "ORDER_DELIVERY_ARRIVED_STORE_COMMUNICATION",
  "ORDER_DELIVERED_COMMUNICATION",
  "ORDER_SHOP_RATING_SHOP",
  "ORDER_DELIVERY_AGENT_RATING_DELIVERY",
  "ORDER_STORE_ACCEPTED_DELIVERY",
  "DELIVERY_RIDER_ASSIGN_ORDER",
  "ORDER_DELIVERED_DELIVERY",
  "ORDER_USER_FIRST_ORDER_USER",
  "ORDER_COUPON_RECORD_REDEMPTION_USER"
];

const getFullQueueName = (baseName: string): string => `${baseName}_${ENV}`;

async function ensureQueueAndGetUrl(baseQueueName: string): Promise<string> {
  const fullQueueName = getFullQueueName(baseQueueName);

  try {
    const getQueueUrlCmd = new GetQueueUrlCommand({ QueueName: fullQueueName });
    const result: GetQueueUrlCommandOutput =
      await sqsClient.send(getQueueUrlCmd);
    console.log(`✅ Queue exists: ${fullQueueName}`);
    return result.QueueUrl!;
  } catch (error: any) {
    console.log(`⚠️ Queue does not exist: ${fullQueueName}`);
    if (
      error.name?.includes("NonExistentQueue") ||
      error.name?.includes("QueueDoesNotExist")
    ) {
      const createQueueCmd = new CreateQueueCommand({
        QueueName: fullQueueName,
        Attributes: {
          VisibilityTimeout: "30",
          DelaySeconds: "0",
        },
      });
      await sqsClient.send(createQueueCmd);

      const getQueueUrlCmd = new GetQueueUrlCommand({
        QueueName: fullQueueName,
      });
      const result: GetQueueUrlCommandOutput =
        await sqsClient.send(getQueueUrlCmd);
      console.log(`🚀 Created queue: ${fullQueueName}`);
      return result.QueueUrl!;
    } else {
      throw error;
    }
  }
}

function readEnvFile(filepath: string): Record<string, string> {
  const envVars: Record<string, string> = {};
  if (!fs.existsSync(filepath)) {
    return envVars;
  }

  const lines = fs.readFileSync(filepath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const [key, ...rest] = trimmed.split("=");
      envVars[key] = rest.join("=");
    }
  }
  return envVars;
}

function writeEnvFile(vars: Record<string, string>, filepath: string): void {
  const sortedEntries = Object.entries(vars).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  const lines = sortedEntries.map(([key, value]) => `${key}=${value}`);
  fs.writeFileSync(filepath, lines.join("\n") + "\n");
  console.log(`📝 .env updated and sorted at ${filepath}`);
}

async function seedQueues(): Promise<void> {
  const existingEnv = readEnvFile(ENV_FILE_PATH);

  for (const queueName of queueNames) {
    const queueUrl = await ensureQueueAndGetUrl(queueName);
    existingEnv[queueName] = queueUrl;
  }

  writeEnvFile(existingEnv, ENV_FILE_PATH);
}

seedQueues()
  .then(() => console.log("🎉 SQS queue seeding and .env update complete!"))
  .catch((err) => {
    console.error("❌ Failed to seed SQS queues:", err);
    process.exit(1);
  });
