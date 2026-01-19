import { randomInt } from "crypto";

/**
 * Hybrid Snowflake + Human Readable ID Generator
 * Suitable for distributed systems without central coordination.
 */
export class OrderIdGenerator {
    private static readonly epoch = 1704067200000; // Jan 1 2024 UTC
    private static readonly nodeBits = 10;
    private static readonly sequenceBits = 12;
    private static readonly maxNodeId = (1 << OrderIdGenerator.nodeBits) - 1;
    private static readonly maxSequence = (1 << OrderIdGenerator.sequenceBits) - 1;

    private lastTimestamp = -1n;
    private sequence = 0n;

    constructor(private nodeId: number) {
        if (nodeId < 0 || nodeId > OrderIdGenerator.maxNodeId) {
            throw new Error(`Node ID must be between 0 and ${OrderIdGenerator.maxNodeId}`);
        }
    }

    private currentTime(): bigint {
        return BigInt(Date.now() - OrderIdGenerator.epoch);
    }

    private waitNextMillis(lastTimestamp: bigint): bigint {
        let timestamp = this.currentTime();
        while (timestamp <= lastTimestamp) {
            timestamp = this.currentTime();
        }
        return timestamp;
    }

    private generateSnowflake(): bigint {
        let timestamp = this.currentTime();

        if (timestamp === this.lastTimestamp) {
            this.sequence = (this.sequence + 1n) & BigInt(OrderIdGenerator.maxSequence);
            if (this.sequence === 0n) {
                timestamp = this.waitNextMillis(timestamp);
            }
        } else {
            this.sequence = 0n;
        }

        this.lastTimestamp = timestamp;

        const id =
            (timestamp << BigInt(OrderIdGenerator.nodeBits + OrderIdGenerator.sequenceBits)) |
            (BigInt(this.nodeId) << BigInt(OrderIdGenerator.sequenceBits)) |
            this.sequence;

        return id;
    }

    /**
     * Generates a hybrid readable ID like: ORD-251008-1ZJX7G8R9
     */
    public generateReadable(prefix = "ORD"): string {
        const snowflakeId = this.generateSnowflake();
        const base36 = snowflakeId.toString(36).toUpperCase().slice(-8);
        const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, ""); // YYMMDD
        return `${prefix}-${datePart}-${base36}`;
    }

    /** Generates both snowflake + readable pair */
    public generatePair(prefix = "ORD") {
        const snowflake = this.generateSnowflake();
        const base36 = snowflake.toString(36).toUpperCase().slice(-8);
        const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
        return {
            snowflakeId: snowflake.toString(),
            humanReadableId: `${prefix}-${datePart}-${base36}`,
        };
    }
}

/**
 * Singleton factory to ensure one generator per instance
 */
let generator: OrderIdGenerator | null = null;

export function getOrderIdGenerator(): OrderIdGenerator {
    if (!generator) {
        const nodeId = process.env.NODE_ID
            ? Number(process.env.NODE_ID)
            : randomInt(0, 1023); // Random fallback
        generator = new OrderIdGenerator(nodeId);
    }
    return generator;
}
