
import "./globals.css";
import { Inter } from "next/font/google";
import { Appbar } from "./components/Appbar";
import { Providers } from "./providers";
import AuthBar from "./components/next-auth/auth";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "INR Exchange",
  description: "Simple INR trading platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <AuthBar/>
          <Appbar/>
          {children}
        </Providers>
      </body>
    </html>
  );
}

