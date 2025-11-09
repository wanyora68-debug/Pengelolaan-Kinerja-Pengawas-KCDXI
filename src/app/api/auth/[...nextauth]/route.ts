import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth';

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || 'fallback-secret-key-for-development',
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            return null;
          }

          // Handle admin login khusus (email: admin, password: admin)
          if (credentials.email === 'admin' && credentials.password === 'admin') {
            try {
              // Cek atau buat admin user dengan email: admin
              let adminUser = await prisma.user.findUnique({
                where: { email: 'admin' },
              }).catch((err: any) => {
                console.error('Error finding admin user:', err);
                return null;
              });

              if (!adminUser) {
                // Buat admin user jika belum ada
                const { hashPassword } = await import('@/lib/auth');
                const passwordHash = await hashPassword('admin');
                try {
                  adminUser = await prisma.user.create({
                    data: {
                      email: 'admin',
                      passwordHash,
                      name: 'Admin',
                      role: 'ADMIN',
                    },
                  });
                } catch (createError: any) {
                  // Jika error karena email sudah ada, coba ambil lagi
                  if (createError.code === 'P2002') {
                    adminUser = await prisma.user.findUnique({
                      where: { email: 'admin' },
                    }).catch(() => null);
                  } else {
                    console.error('Error creating admin user:', createError);
                    return null;
                  }
                }
              }

              if (!adminUser) {
                console.error('Admin user not found and could not be created');
                return null;
              }

              return {
                id: adminUser.id,
                email: adminUser.email,
                name: adminUser.name,
                role: adminUser.role,
              };
            } catch (error: any) {
              console.error('Error in admin login:', error);
              return null;
            }
          }

          // Login normal untuk pengawas
          try {
            const user = await prisma.user.findUnique({
              where: { email: credentials.email },
            }).catch((err: any) => {
              console.error('Error finding user:', err);
              return null;
            });

            if (!user) {
              return null;
            }

            const isValid = await verifyPassword(credentials.password, user.passwordHash).catch((err: any) => {
              console.error('Error verifying password:', err);
              return false;
            });

            if (!isValid) {
              return null;
            }

            return {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
            };
          } catch (error: any) {
            console.error('Error in user login:', error);
            return null;
          }
        } catch (error: any) {
          console.error('Error in authorize:', error);
          console.error('Error stack:', error?.stack);
          console.error('Error message:', error?.message);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

