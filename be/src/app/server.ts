import { createYoga } from "graphql-yoga";
import { ENV } from "./env";
import { createContext } from "./context";
import { schema } from "../graphql/schema";
import { toGraphQLError } from "../shared/errors/error-map";
import { ensureDatabaseSchema } from "../shared/utils/database-init";

export function createGraphQLApp() {
  return createYoga({
    schema,
    graphqlEndpoint: "/graphql",
    context: async ({ request }) => createContext(request),
    maskedErrors: false,
    logging: false,
    formatError: error => toGraphQLError(error.originalError ?? error),
  });
}

export function startServer() {
  ensureDatabaseSchema();
  const yoga = createGraphQLApp();

  return Bun.serve({
    port: ENV.PORT,
    fetch: yoga.fetch,
  });
}
