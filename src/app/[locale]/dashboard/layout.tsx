import { DemoWorkspaceProvider } from "@/components/dashboard/demo-workspace-provider";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DemoWorkspaceProvider>{children}</DemoWorkspaceProvider>;
}
