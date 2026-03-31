import { ClientError, GraphQLClient } from "graphql-request";
import { getStoredAuth } from "@/features/auth/auth-store";

function getGraphQLEndpoint() {
  const configuredUrl =
    typeof process !== "undefined" && typeof process.env !== "undefined" ? process.env.FE_GRAPHQL_URL : undefined;
  if (configuredUrl) {
    return configuredUrl;
  }

  if (typeof window === "undefined") {
    return "http://localhost:4000/graphql";
  }

  return `${window.location.protocol}//${window.location.hostname}:4000/graphql`;
}

export async function graphqlRequest<TData, TVariables extends Record<string, unknown> | undefined = undefined>(
  query: string,
  variables?: TVariables,
): Promise<TData> {
  const auth = getStoredAuth();
  const client = new GraphQLClient(getGraphQLEndpoint(), {
    headers: auth?.token
      ? {
          authorization: `Bearer ${auth.token}`,
        }
      : undefined,
  });

  return client.request<TData, TVariables>(query, variables);
}

export function getErrorMessage(error: unknown) {
  if (error instanceof ClientError) {
    return error.response.errors?.[0]?.message ?? "Something went wrong";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong";
}

export function isUnauthorizedError(error: unknown) {
  if (error instanceof ClientError) {
    return error.response.errors?.[0]?.message === "Unauthorized";
  }

  if (error instanceof Error) {
    return error.message.includes("Unauthorized");
  }

  return false;
}
