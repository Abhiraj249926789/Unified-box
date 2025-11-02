"use client";

import { useState } from "react";
import { InboxThreadList } from "@/components/inbox/thread-list";
import { ThreadDetail } from "@/components/inbox/thread-detail";

export default function InboxPage() {
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-1 overflow-hidden">
        <div className="w-96 border-r border-border bg-card">
          <InboxThreadList
            selectedThreadId={selectedThreadId}
            onSelectThread={setSelectedThreadId}
          />
        </div>
        <div className="flex-1">
          {selectedThreadId ? (
            <ThreadDetail threadId={selectedThreadId} />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>Select a conversation to start</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
