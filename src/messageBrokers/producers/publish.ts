import logger from "../../logger";
import { getBroker } from "../brokerContext";
import { BrokerTopics } from "../Interfaces/topics";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function publish(topic: BrokerTopics, message: { data: any; type: string ,corelationId?:string}) {
    const broker = getBroker();
    logger.info("publish -------> topic:"+ topic + " message: "+ message)
    await broker.publish(topic, message);
}
