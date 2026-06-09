import type { Metadata } from "next";
import AppThemeProvider from "@/components/AppThemeProvider";
import TopBar from "@/components/TopBar";
import AuthGuard from "@/components/AuthGuard";

export const metadata: Metadata = {
  title: "Campus Notify",
  description: "Stay updated with campus Placements, Results and Events",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, backgroundColor: "#EEF2F7" }}>
        <AppThemeProvider>
          <TopBar />
          <AuthGuard>
            <main>{children}</main>
          </AuthGuard>
        </AppThemeProvider>
      </body>
    </html>
  );
}
