import { startServer } from "./src/app/server";

const server = startServer();

console.log(`GraphQL server running at ${server.url}graphql`);
