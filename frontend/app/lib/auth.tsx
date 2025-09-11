import CredentialsProvider from "next-auth/providers/credentials";
import { SIGNIN } from "../utils/httpClient";

export const NEXT_AUTH_CONFIG = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "UserName", type: "text" },
        password: { label: "password", type: "password" },
      },
      async authorize(credentials: any) {
        //Call your backend
        console.log(credentials);
        const user = await SIGNIN(credentials.username, credentials.password);

        if (user.userId === "-1") {
          return null; // invalid credentials
        }

        // Normalize for NextAuth
        return {
          id : user.userId,
          name: user.username,
        };
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async jwt({ user, token }: any) {
      if (user) {
        token.uid = user.id; // comes from normalized authorize()
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session.user) {
        session.user.id = token.uid;
      }
      return session;
    },
  },
};
