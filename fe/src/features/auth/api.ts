import { graphqlRequest } from "@/lib/graphql/client";
import type { AuthPayload } from "@/lib/graphql/types";
import type { LoginFormValues, SignupFormValues } from "@/lib/validation/auth";

type AuthResponse = {
  signUp?: AuthPayload;
  login?: AuthPayload;
};

export async function signUp(input: SignupFormValues) {
  const data = await graphqlRequest<AuthResponse, { input: SignupFormValues }>(
    `
      mutation SignUp($input: SignUpInput!) {
        signUp(input: $input) {
          token
          user {
            id
            name
            email
          }
        }
      }
    `,
    { input },
  );

  if (!data.signUp) {
    throw new Error("Signup failed");
  }

  return data.signUp;
}

export async function login(input: LoginFormValues) {
  const data = await graphqlRequest<AuthResponse, { input: LoginFormValues }>(
    `
      mutation Login($input: LoginInput!) {
        login(input: $input) {
          token
          user {
            id
            name
            email
          }
        }
      }
    `,
    { input },
  );

  if (!data.login) {
    throw new Error("Login failed");
  }

  return data.login;
}
