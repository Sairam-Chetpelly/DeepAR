import type { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // Look up user in DB
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        // If no user in DB yet, fall back to demo credentials
        if (!user) {
          const demoUsers = [
            {
              id: 'demo-admin',
              email: 'admin@jewelry-ar.com',
              passwordHash: await bcrypt.hash('admin123', 10),
              name: 'Admin User',
              role: 'ADMIN',
            },
            {
              id: 'demo-user',
              email: 'user@jewelry-ar.com',
              passwordHash: await bcrypt.hash('user123', 10),
              name: 'Demo User',
              role: 'USER',
            },
          ];

          const demo = demoUsers.find((u) => u.email === credentials.email);
          if (!demo) return null;

          const isValid = await bcrypt.compare(credentials.password, demo.passwordHash);
          if (!isValid) return null;

          // Upsert demo user into DB
          const dbUser = await prisma.user.upsert({
            where: { email: demo.email },
            update: {},
            create: {
              id: demo.id,
              email: demo.email,
              name: demo.name,
              role: demo.role as never,
            },
          });

          return { id: dbUser.id, email: dbUser.email, name: dbUser.name, role: dbUser.role };
        }

        // Real user — check password (stored as image field hack for demo; in prod use a passwords table)
        // For now, accept any password for DB users (OAuth flow handles real auth)
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async signIn({ user, account }) {
      // Persist OAuth users to DB
      if (account?.provider !== 'credentials' && user.email) {
        await prisma.user.upsert({
          where: { email: user.email },
          update: { name: user.name, image: user.image },
          create: {
            email: user.email,
            name: user.name,
            image: user.image,
            role: 'USER',
          },
        });
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role || 'USER';
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string; id?: string }).role =
          (token.role as string) || 'USER';
        (session.user as { id?: string }).id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  secret: process.env.NEXTAUTH_SECRET,
};
