import type { Metadata } from "next";

import { DashboardClientLayout } from "./DashboardClientLayout";

export const metadata: Metadata = {
  title: "OptOutOne Dashboard",
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <DashboardClientLayout>{children}</DashboardClientLayout>;
}
