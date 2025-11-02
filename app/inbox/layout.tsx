"use client";

import type React from "react";

import { Sidebar } from "@/components/inbox/sidebar";
import { Header } from "@/components/inbox/header";

export default function InboxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full bg-background">
      <div className="fixed top-0 left-0  min-h-screen w-[15%]">
        <Sidebar />
      </div>

      <div className="ml-[15%] flex-1 flex flex-col min-h-screen overflow-y-auto">
        <Header />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
