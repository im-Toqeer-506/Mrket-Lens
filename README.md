# Mrket-Lens

## Local MongoDB

Start the local development database with `docker compose up -d`. This creates a persistent Docker volume and a single-node replica set. The first health check initializes the replica set; allow a few seconds for election before connecting.

For a process running on the host, use `mongodb://127.0.0.1:27017/marketlens?directConnection=true&replicaSet=rs0`. This local instance has no authentication and listens only on the host's loopback interface; it is for development only. The replica set advertises localhost, so this URI is intended for host processes, not a separate application container. The application does not yet implement a MongoDB connection or schema.

Stop the container with `docker compose stop`. The volume remains intact. Choosing MongoDB as the primary application database and adapting the previous PostgreSQL/Prisma design remains a separate architecture decision.
