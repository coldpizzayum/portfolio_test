"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface ChatWidgetContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

/** Both chat entry points (ChatWidget's desktop floating button and
 *  Header's mobile nav-bar avatar) are gated on this, so the whole feature
 *  stays off the live site while it isn't ready, without removing any
 *  code. Flip to true to bring the chatbot back. */
export const CHAT_ENTRY_VISIBLE = false;

const ChatWidgetContext = createContext<ChatWidgetContextValue | null>(null);

/**
 * Lifts the chat panel's open/closed state above both Header.tsx (whose
 * mobile nav bar now carries the chat trigger icon, on request — see the
 * mobile NavPills row in Header.tsx) and ChatWidget.tsx (which still owns
 * the actual panel/conversation). The two are rendered as siblings in
 * app/layout.tsx, so neither can hold this as local state anymore — this
 * provider is their shared source of truth.
 */
export function ChatWidgetProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <ChatWidgetContext.Provider value={{ isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false) }}>
      {children}
    </ChatWidgetContext.Provider>
  );
}

export function useChatWidget(): ChatWidgetContextValue {
  const ctx = useContext(ChatWidgetContext);
  if (!ctx) throw new Error("useChatWidget must be used within a ChatWidgetProvider");
  return ctx;
}
