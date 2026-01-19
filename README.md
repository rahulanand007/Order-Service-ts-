# KKS Order Service

This is the microservice responsible for handling order management in the KKS system. It supports order creation, inventory reservation, rollback handling, and integration with other services via events and queues.

---

## 🐳 Run Locally with Docker Compose

### 1. Clone the Repository

```bash
git clone https://github.com/<your-org>/kks_order_service.git
cd kks_order_service

2. Configure Environment Variables

Create a .env file in the root directory:

MONGO_URI=mongodb://mongo:27017/order_service
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=ap-south-1
ORDER_EVENT_QUEUE_URL=https://sqs.ap-south-1.amazonaws.com/xyz/order-queue

    ✅ Note: When using local MongoDB container, keep MONGO_URI as mongodb://mongo:27017/order_service.

3. Start the Service

Make sure Docker and Docker Compose are installed.

Run the following:

docker-compose up --build

This will:

    Build the kks-order-service Docker image

    Start the service and a local MongoDB container

    Map ports (by default, service runs on port 5000)

4. Initialize MongoDB Replica Set (First Time Only)

After containers are up, run the following to initialize the replica set:    

sudo docker exec -it mongo mongosh

Inside the Mongo shell:

rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "mongo:27017" }
  ]
})

rs.status()

Then restart the services:

sudo docker compose up -d

🌐 Access the Service

Once running, the service will be available at:

http://localhost:5000

💡 Using MongoDB Atlas Instead of Local Mongo

If you prefer to use MongoDB Atlas, update the .env file as follows:

MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/order_service?retryWrites=true&w=majority

Then simply restart the service:

docker-compose down
docker-compose up --build

NOTE- Health URL - <URL>/api/v1/health

Make sure:

    Your Atlas IP whitelist allows access from your Docker host.

    Replace <username>, <password>, and <cluster> with your Atlas details.

🛑 Stop the Service

To stop the services:

docker-compose down

🛠 Tech Stack

    Node.js (TypeScript)

    Express

    MongoDB / Mongoose

    AWS SQS

    Docker & Docker Compose

👨‍💻 Author

Rahul Anand