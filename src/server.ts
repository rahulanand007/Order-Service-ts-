import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import { connectDB } from "./config/database/mongo.connection";
import { initializeCrons } from "./cron";
import { AppError, errorHandler } from "./error/AppError";
import logger from "./logger";
import startBroker from "./messageBrokers/brokers/startBroker";
import { initializeRedisClients } from "./redis";

const PORT = process.env.PORT || 5000;

process.on("unhandledRejection", (reason: Error) => {
    logger.error("Unhandled Rejection:", reason);
    throw reason;
});

process.on("uncaughtException", (error: AppError) => {
    logger.error("Uncaught Exception:", error);
    errorHandler.handleError(error);
    if (!errorHandler.isTrustedError(error)) {
        process.exit(1);
    }
});

const startServer = async () => {
    await connectDB();
    await initializeRedisClients();
    await startBroker().catch((err) => {
        logger.error("❌ Failed to start broker", err);
        process.exit(1);
    });

    initializeCrons();

    app.listen(PORT, () => {
        logger.info(`Order Service is Up On Port: http://localhost:${PORT}`);
        logger.info(`Api Doc is available at: http://localhost:${PORT}/api-docs`);
    });
};

startServer();
