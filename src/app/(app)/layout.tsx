import { AppShell } from "@/components/layout/AppShell";
import { RealtimeBridge } from "@/components/providers/RealtimeBridge";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <RealtimeBridge />
      {children}
    </AppShell>
  );
}
