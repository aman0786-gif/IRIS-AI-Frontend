import { useEffect, useRef, useState } from "react";
import type {
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  ChangeEvent,
  MouseEvent as ReactMouseEvent,
} from "react";

import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { useNavigate } from "react-router-dom";

import {
  MessageSquare,
  Plus,
  User,
  Sparkles,
  ArrowUp,
  Trash2,
  LoaderCircle,
  Copy,
  ThumbsUp,
  ThumbsDown,
  MoreHorizontal,
  Pencil,
  Check,
  X,
  Menu,
  LogOut,
} from "lucide-react";

import { toast } from "react-toastify";
import chatService from "../services/chatService";
import authService from "../services/authService";

import "highlight.js/styles/github-dark.css";

interface ChatItem {
  id?: number;
  chatId?: number;
  title?: string;
}

interface MessageItem {
  id?: number;
  chatId?: number;
  role?: string;
  content?: string;
  createdAt?: string;
}

interface SendResponse {
  userMessage: MessageItem;
  assistantMessage: MessageItem;
}

interface MenuPosition {
  top: number;
  left: number;
}

const getChatId = (chat: ChatItem): number | undefined => {
  return chat.id ?? chat.chatId;
};

function Chat() {
  const navigate = useNavigate();

  const userName = localStorage.getItem("iris_name") || "User";

  const [chats, setChats] = useState<ChatItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);

  const [message, setMessage] = useState("");
  const [inputCompact, setInputCompact] = useState(false);

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const [editingChatId, setEditingChatId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [renamingChatId, setRenamingChatId] = useState<number | null>(null);

  const [menuChatId, setMenuChatId] = useState<number | null>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);

  const [deletingChatId, setDeletingChatId] = useState<number | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const messagesContainerRef = useRef<HTMLElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Keep the app fitted to the visible mobile viewport and prevent body scroll when keyboard opens.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlHeight = html.style.height;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyHeight = body.style.height;
    const prevBodyMinHeight = body.style.minHeight;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = "hidden";
    html.style.height = "100%";
    html.style.overscrollBehavior = "none";
    body.style.overflow = "hidden";
    body.style.height = "100%";
    body.style.minHeight = "0";
    body.style.overscrollBehavior = "none";

    let maxHeight = window.visualViewport?.height ?? window.innerHeight;
    let lastWidth = window.innerWidth;
    const timers: number[] = [];

    const updateViewport = () => {
      const viewport = window.visualViewport;
      const width = window.innerWidth;
      const height = viewport?.height ?? window.innerHeight;
      const offsetTop = Math.max(0, viewport?.offsetTop ?? 0);

      if (Math.abs(width - lastWidth) > 20 || height > maxHeight) {
        maxHeight = height;
        lastWidth = width;
      }

      if (window.scrollX !== 0 || window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }

      html.style.setProperty("--iris-viewport-height", `${height}px`);
      html.style.setProperty("--iris-viewport-offset", `${offsetTop}px`);

      const activeEl = document.activeElement;
      const isTextFieldFocused =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement;

      const keyboardVisible =
        width < 768 && isTextFieldFocused && maxHeight - height > 120;
      setIsKeyboardOpen(keyboardVisible);
    };

    const scheduleViewportSync = () => {
      updateViewport();
      [60, 180, 350].forEach((delay) => {
        const id = window.setTimeout(updateViewport, delay);
        timers.push(id);
      });
    };

    updateViewport();

    window.addEventListener("resize", updateViewport);
    window.addEventListener("orientationchange", scheduleViewportSync);
    window.addEventListener("scroll", updateViewport, { passive: true });
    window.addEventListener("focusin", scheduleViewportSync);
    window.addEventListener("focusout", scheduleViewportSync);
    window.visualViewport?.addEventListener("resize", updateViewport);
    window.visualViewport?.addEventListener("scroll", updateViewport);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("orientationchange", scheduleViewportSync);
      window.removeEventListener("scroll", updateViewport);
      window.removeEventListener("focusin", scheduleViewportSync);
      window.removeEventListener("focusout", scheduleViewportSync);
      window.visualViewport?.removeEventListener("resize", updateViewport);
      window.visualViewport?.removeEventListener("scroll", updateViewport);
      html.style.removeProperty("--iris-viewport-height");
      html.style.removeProperty("--iris-viewport-offset");
      html.style.overflow = prevHtmlOverflow;
      html.style.height = prevHtmlHeight;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.height = prevBodyHeight;
      body.style.minHeight = prevBodyMinHeight;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, []);

  // Only auto-toggle the sidebar when crossing the desktop/mobile width breakpoint
  // so mobile virtual keyboard open/close resize events never dismiss the sidebar.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const handleBreakpointChange = (event: MediaQueryListEvent) => {
      setSidebarOpen(event.matches);
    };

    mediaQuery.addEventListener("change", handleBreakpointChange);
    return () => mediaQuery.removeEventListener("change", handleBreakpointChange);
  }, []);

  // Load previous conversations
  useEffect(() => {
    let isMounted = true;

    const fetchChats = async () => {
      try {
        const data = await chatService.getMyChats();

        if (!isMounted) return;

        const chatList = data as ChatItem[];
        setChats(chatList);

        if (chatList.length > 0) {
          const firstChatId = getChatId(chatList[0]);

          if (firstChatId !== undefined) {
            const messagesData = await chatService.getMessages(firstChatId);

            if (!isMounted) return;

            setActiveChatId(firstChatId);
            setMessages(messagesData as MessageItem[]);
          }
        }
      } catch {
        if (isMounted) {
          toast.error("Unable to load chat history.");
        }
      }
    };

    void fetchChats();

    return () => {
      isMounted = false;
    };
  }, []);

  // Scroll to latest message inside the message container without scrolling the window
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, sending]);

  // Keep the active rename input focused and visible when mobile keyboard opens
  useEffect(() => {
    if (editingChatId === null) return;

    const focusTimer = window.setTimeout(() => {
      const input = renameInputRef.current;
      if (!input) return;
      input.focus();
      input.select();
      input.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 80);

    return () => window.clearTimeout(focusTimer);
  }, [editingChatId]);

  // Close chat menu with Escape
  useEffect(() => {
    if (menuChatId === null) return;

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuChatId(null);
        setMenuPosition(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [menuChatId]);

  // Close logout modal with Escape
  useEffect(() => {
    if (!showLogoutModal) return;

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !loggingOut) {
        setShowLogoutModal(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showLogoutModal, loggingOut]);

  // Reset input after sending or changing chat
  const resetInput = () => {
    setMessage("");
    setInputCompact(true);

    if (messageInputRef.current) {
      messageInputRef.current.style.height = "32px";
    }
  };

  // Restore normal input height when clicked
  const handleInputFocus = () => {
    setInputCompact(false);

    if (messageInputRef.current) {
      messageInputRef.current.style.height = "44px";
      messageInputRef.current.style.height = `${Math.min(
        Math.max(messageInputRef.current.scrollHeight, 44),
        160,
      )}px`;
    }

    if (window.innerWidth < 768) {
      window.setTimeout(() => {
        const container = messagesContainerRef.current;
        if (container) {
          container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
        }
      }, 220);
    }
  };

  // Open or close chat options
  const toggleChatMenu = (
    event: ReactMouseEvent<HTMLButtonElement>,
    chatId: number,
  ) => {
    event.stopPropagation();

    if (menuChatId === chatId) {
      setMenuChatId(null);
      setMenuPosition(null);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const viewport = window.visualViewport;
    const viewportTop = Math.max(0, viewport?.offsetTop ?? 0);
    const viewportHeight = viewport?.height ?? window.innerHeight;
    const viewportBottom = viewportTop + viewportHeight;
    const viewportWidth = viewport?.width ?? window.innerWidth;

    const menuWidth = 160;
    const menuHeight = 100;
    const spacing = 8;

    const spaceBelow = viewportBottom - rect.bottom;
    const spaceAbove = rect.top - viewportTop;

    const openAbove =
      spaceBelow < menuHeight + spacing &&
      spaceAbove > spaceBelow;

    const top = openAbove
      ? Math.max(viewportTop + spacing, rect.top - menuHeight - 6)
      : Math.min(
          rect.bottom + 6,
          viewportBottom - menuHeight - spacing,
        );

    const left = Math.max(
      spacing,
      Math.min(
        rect.right - menuWidth,
        viewportWidth - menuWidth - spacing,
      ),
    );

    setMenuPosition({ top, left });
    setMenuChatId(chatId);
  };

  // Select existing conversation
  const selectChat = async (chatId: number) => {
    try {
      setMenuChatId(null);
      setMenuPosition(null);
      setActiveChatId(chatId);
      setMessages([]);
      if (window.innerWidth < 768) setSidebarOpen(false);
      resetInput();

      const data = await chatService.getMessages(chatId);
      setMessages(data as MessageItem[]);
    } catch {
      toast.error("Unable to load messages.");
    }
  };

  // Create new conversation
  const createNewChat = async () => {
    try {
      setLoading(true);

      const response = await chatService.createChat({
        title: "New Chat",
      });

      const createdChat = response as ChatItem;
      const newChatId = getChatId(createdChat);

      if (newChatId === undefined) {
        toast.error("Chat created, but its ID was not returned.");
        return;
      }

      setChats((previous) => [createdChat, ...previous]);
      setActiveChatId(newChatId);
      setMessages([]);
      if (window.innerWidth < 768) setSidebarOpen(false);

      setMenuChatId(null);
      setMenuPosition(null);

      resetInput();

      toast.success("New chat created!");
      messageInputRef.current?.focus();
    } catch {
      toast.error("Unable to create a new chat.");
    } finally {
      setLoading(false);
    }
  };

  // Send message to Gemini
  const sendMessage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const content = message.trim();

    if (!content || sending) return;

    try {
      setSending(true);

      let chatId = activeChatId;

      if (chatId === null) {
        const response = await chatService.createChat({
          title: content.substring(0, 40),
        });

        const createdChat = response as ChatItem;
        chatId = getChatId(createdChat) ?? null;

        if (chatId === null) {
          toast.error("Unable to create chat.");
          return;
        }

        setActiveChatId(chatId);
        setChats((previous) => [createdChat, ...previous]);
      }

      resetInput();

      const response = await chatService.sendMessage(chatId, {
        content,
      });

      const result = response as SendResponse;

      setMessages((previous) => [
        ...previous,
        result.userMessage,
        result.assistantMessage,
      ]);

      const updatedChats = await chatService.getMyChats();
      setChats(updatedChats as ChatItem[]);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to send message. Please try again.",
        );
      } else {
        toast.error("Something went wrong.");
      }
    } finally {
      setSending(false);
    }
  };

  // Rename conversation
  const renameChat = async (chatId: number) => {
    if (renamingChatId !== null) return;

    const title = editingTitle.trim();

    if (!title) {
      toast.error("Chat title cannot be empty.");
      return;
    }

    try {
      setRenamingChatId(chatId);
      await chatService.renameChat(chatId, title);

      setChats((previous) =>
        previous.map((chat) =>
          getChatId(chat) === chatId ? { ...chat, title } : chat,
        ),
      );

      setEditingChatId(null);
      setEditingTitle("");

      setMenuChatId(null);
      setMenuPosition(null);

      toast.success("Chat renamed successfully!");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.message || "Unable to rename chat.");
      } else {
        toast.error("Unable to rename chat.");
      }
    } finally {
      setRenamingChatId(null);
    }
  };

  // Delete conversation
  const deleteChat = async (chatId: number) => {
    if (deletingChatId !== null) return;

    try {
      setDeletingChatId(chatId);

      setMenuChatId(null);
      setMenuPosition(null);

      await chatService.deleteChat(chatId);

      const remainingChats = chats.filter(
        (chat) => getChatId(chat) !== chatId,
      );

      setChats(remainingChats);

      if (activeChatId === chatId) {
        const nextChatId = getChatId(remainingChats[0] ?? {});

        if (nextChatId !== undefined) {
          setActiveChatId(nextChatId);
          setMessages([]);

          try {
            const nextMessages = await chatService.getMessages(nextChatId);
            setMessages(nextMessages as MessageItem[]);
          } catch {
            toast.error(
              "Chat deleted, but the next conversation could not load.",
            );
          }
        } else {
          setActiveChatId(null);
          setMessages([]);
        }
      }

      if (editingChatId === chatId) {
        setEditingChatId(null);
        setEditingTitle("");
      }

      toast.success("Chat deleted successfully!");
    } catch {
      toast.error("Unable to delete chat.");
    } finally {
      setDeletingChatId(null);
    }
  };

  // Cancel rename
  const cancelRename = () => {
    setEditingChatId(null);
    setEditingTitle("");
  };

  // Enter to send, Shift + Enter for new line
  const handleKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  // Automatically expand textarea
  const handleMessageChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.target;

    setMessage(textarea.value);
    setInputCompact(false);

    textarea.style.height = "44px";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  };

  // Copy assistant response
  const copyResponse = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Response copied!");
    } catch {
      toast.error("Unable to copy response.");
    }
  };

  // Copy code
  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Code copied!");
    } catch {
      toast.error("Unable to copy code.");
    }
  };

  // Logout
  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    const refreshToken = localStorage.getItem("iris_refreshToken");

    try {
      if (refreshToken) {
        await authService.logout(refreshToken);
      }

      toast.success("Logged out successfully!");
    } catch {
      toast.info(
        "Local session cleared. Server logout could not be confirmed.",
      );
    } finally {
      localStorage.removeItem("iris_token");
      localStorage.removeItem("iris_refreshToken");
      localStorage.removeItem("iris_userId");
      localStorage.removeItem("iris_name");
      localStorage.removeItem("iris_email");

      navigate("/login", { replace: true });
    }
  };

  const isUserMessage = (role?: string) => {
    return role?.toLowerCase() === "user";
  };

  return (
    <div
      className="fixed inset-x-0 flex w-full min-w-0 overflow-hidden bg-black text-white"
      style={{
        top: "var(--iris-viewport-offset, 0px)",
        height: "var(--iris-viewport-height, 100dvh)",
      }}
    >

      {/* MOBILE SIDEBAR BACKDROP */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => {
            setMenuChatId(null);
            setMenuPosition(null);
            setSidebarOpen(false);
          }}
          className="absolute inset-0 z-40 bg-black/70 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* SIDEBAR: DRAWER ON MOBILE, COLLAPSIBLE PANEL ON DESKTOP */}
      <aside
        className={`absolute inset-y-0 left-0 z-50 flex h-full w-72 flex-col overflow-hidden bg-[#080808] shadow-2xl shadow-black/40 transition-transform duration-300 ease-in-out md:relative md:z-auto md:shrink-0 md:shadow-none md:transition-[width] ${
          sidebarOpen ? "translate-x-0 md:w-72" : "-translate-x-full md:w-0 md:translate-x-0"
        }`}
      >
        <div className="flex h-full w-72 flex-col">

          {/* Logo */}
          <div className="flex items-center gap-3 px-5 py-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6366F1] text-xl font-bold text-white shadow-lg shadow-indigo-500/20">
              I
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight">
                IRIS <span className="text-[#818CF8]">AI</span>
              </h1>
              <p className="text-[11px] text-gray-500">
                Your Ideas. Your Intelligence.
              </p>
            </div>
          </div>

          {/* New Chat */}
          <div className="px-4 pb-6">
            <button
              onClick={createNewChat}
              disabled={loading}
              className="flex w-full items-center gap-3 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-sm font-medium text-indigo-200 transition hover:border-indigo-400/40 hover:bg-indigo-500/20 disabled:opacity-50"
            >
              <Plus size={18} />
              New Chat
            </button>
          </div>

          {/* Conversation History */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <p className="mb-4 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-600">
              Recent Conversations
            </p>

            {chats.length === 0 && (
              <p className="px-2 text-xs text-gray-600">
                No conversations yet.
              </p>
            )}

            <div className="space-y-1 pb-4">
              {chats.map((chat) => {
                const chatId = getChatId(chat);

                if (chatId === undefined) return null;

                const isEditing = editingChatId === chatId;
                const isMenuOpen = menuChatId === chatId;

                return (
                  <div
                    key={chatId}
                    className={`group relative flex items-center gap-1 rounded-xl transition ${
                      activeChatId === chatId
                        ? "bg-indigo-500/10 text-white"
                        : "text-gray-400 hover:bg-white/[0.04]"
                    }`}
                  >
                    {isEditing ? (
                      <form
                        className="flex min-w-0 flex-1 items-center gap-1 px-2 py-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          void renameChat(chatId);
                        }}
                      >
                        <input
                          ref={renameInputRef}
                          autoFocus
                          value={editingTitle}
                          disabled={renamingChatId === chatId}
                          onChange={(event) =>
                            setEditingTitle(event.target.value)
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Escape") cancelRename();
                          }}
                          maxLength={100}
                          className="min-w-0 flex-1 rounded-lg border border-indigo-400/30 bg-[#111111] px-2.5 py-2 text-base text-white outline-none focus:border-indigo-400 md:py-1.5 md:text-xs"
                          aria-label="Chat title"
                        />

                        <button
                          type="submit"
                          title="Save name"
                          disabled={renamingChatId === chatId}
                          className="rounded-md p-1.5 text-green-400 transition hover:bg-white/10 disabled:opacity-50"
                        >
                          {renamingChatId === chatId ? (
                            <LoaderCircle size={15} className="animate-spin" />
                          ) : (
                            <Check size={15} />
                          )}
                        </button>

                        <button
                          type="button"
                          title="Cancel"
                          disabled={renamingChatId === chatId}
                          onClick={cancelRename}
                          className="rounded-md p-1.5 text-gray-400 transition hover:bg-white/10 disabled:opacity-50"
                        >
                          <X size={15} />
                        </button>
                      </form>
                    ) : (
                      <>
                        <button
                          onClick={() => void selectChat(chatId)}
                          className="flex min-w-0 flex-1 items-center gap-3 px-3 py-3 text-left text-[13px]"
                        >
                          <MessageSquare
                            size={16}
                            className={`shrink-0 ${
                              activeChatId === chatId
                                ? "text-[#818CF8]"
                                : "text-gray-500"
                            }`}
                          />

                          <span className="truncate">
                            {chat.title || "New Chat"}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={(event) => toggleChatMenu(event, chatId)}
                          title="Chat options"
                          aria-label="Chat options"
                          aria-expanded={isMenuOpen}
                          className={`mr-2 rounded-lg p-2 text-gray-500 transition hover:bg-white/10 hover:text-white ${
                            isMenuOpen
                              ? "bg-white/10 text-white"
                              : "md:opacity-0 md:group-hover:opacity-100"
                          }`}
                        >
                          <MoreHorizontal size={17} />
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Profile */}
          <div className="shrink-0 p-4">
            <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-[#A5B4FC]">
                <User size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-200">
                  {userName}
                </p>
                <p className="text-[11px] text-gray-500">
                  IRIS AI Account
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                title="Logout"
                aria-label="Logout"
                className="rounded-lg p-2 text-gray-500 transition hover:bg-red-500/10 hover:text-red-400"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>

        </div>
      </aside>

      {/* FIXED CHAT OPTIONS MENU */}
      {menuChatId !== null && menuPosition !== null && (
        <>
          <button
            type="button"
            aria-label="Close chat menu"
            className="fixed inset-0 z-[60] cursor-default"
            onClick={() => {
              setMenuChatId(null);
              setMenuPosition(null);
            }}
          />

          <div
            style={{
              position: "fixed",
              top: menuPosition.top,
              left: menuPosition.left,
              width: 160,
            }}
            className="z-[70] rounded-xl border border-white/10 bg-[#171717] p-1.5 shadow-2xl shadow-black/60"
          >
            <button
              type="button"
              onClick={() => {
                const selectedChat = chats.find(
                  (chat) => getChatId(chat) === menuChatId,
                );

                if (selectedChat) {
                  setEditingChatId(menuChatId);
                  setEditingTitle(selectedChat.title || "");
                }

                setMenuChatId(null);
                setMenuPosition(null);
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs text-gray-200 transition hover:bg-white/[0.08]"
            >
              <Pencil size={14} className="text-gray-400" />
              Rename
            </button>

            <button
              type="button"
              disabled={deletingChatId === menuChatId}
              onClick={() => void deleteChat(menuChatId)}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
            >
              {deletingChatId === menuChatId ? (
                <LoaderCircle size={14} className="animate-spin" />
              ) : (
                <Trash2 size={14} />
              )}
              Delete
            </button>
          </div>
        </>
      )}

      {/* MAIN CHAT */}
      <main className="relative flex h-full min-h-0 min-w-0 w-full flex-1 flex-col bg-black">

        {/* Header */}
        <header className="z-10 flex h-16 shrink-0 items-center justify-between bg-black px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setMenuChatId(null);
                setMenuPosition(null);
                setSidebarOpen((previous) => !previous);
              }}
              title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
              aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
              aria-expanded={sidebarOpen}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/[0.07] hover:text-white"
            >
              <Menu size={20} />
            </button>

            <div>
              <h2 className="text-base font-semibold tracking-tight">
                IRIS <span className="text-[#818CF8]">AI</span>
              </h2>
              <p className="text-[11px] text-gray-500">
                Powered by Gemini
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-green-500/[0.05] px-3 py-1.5 text-[11px] text-gray-400">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400 shadow-[0_0_8px_#4ade80]" />
            Online
          </div>
        </header>

        {/* MESSAGE AREA */}
        <section
          ref={messagesContainerRef}
          className="min-h-0 min-w-0 w-full flex-1 overflow-y-auto overscroll-contain px-3 py-6 sm:px-6 sm:py-8 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {messages.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center pb-20">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 shadow-lg shadow-indigo-500/5">
                <Sparkles size={30} className="text-[#818CF8]" />
              </div>

              <h1 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
                Hello, <span className="text-[#A5B4FC]">{userName}</span>
              </h1>

              <p className="mt-3 text-center text-sm text-gray-400 sm:text-base">
                What can I help you with today?
              </p>

              <p className="mt-2 text-center text-xs text-gray-600">
                Your Ideas. Your Intelligence.
              </p>
            </div>
          ) : (
            <div className="mx-auto w-full min-w-0 max-w-4xl space-y-7 pb-6 sm:space-y-9">
              {messages.map((item, index) => {
                const isUser = isUserMessage(item.role);

                return (
                  <div
                    key={item.id ?? `${item.role}-${index}`}
                    className={`flex w-full gap-3 sm:gap-4 ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isUser && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
                        <Sparkles size={17} className="text-[#A5B4FC]" />
                      </div>
                    )}

                    <div
                      className={`min-w-0 ${
                        isUser
                          ? "max-w-[88%] rounded-2xl bg-[#171722] px-4 py-3 sm:max-w-[78%] sm:px-5"
                          : "min-w-0 flex-1 pt-1"
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap break-words text-[13px] leading-7 text-gray-100 sm:text-sm">
                          {item.content}
                        </p>
                      ) : (
                        <div className="markdown-content min-w-0 break-words text-[14px] leading-7 text-gray-300 sm:text-[15px]">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            rehypePlugins={[rehypeHighlight]}
                            components={{
                              h1: ({ children }) => (
                                <h1 className="mb-4 mt-7 text-2xl font-bold tracking-tight text-white first:mt-0">
                                  {children}
                                </h1>
                              ),

                              h2: ({ children }) => (
                                <h2 className="mb-3 mt-7 text-xl font-semibold tracking-tight text-[#C4B5FD]">
                                  {children}
                                </h2>
                              ),

                              h3: ({ children }) => (
                                <h3 className="mb-3 mt-6 text-base font-semibold text-[#A5B4FC]">
                                  {children}
                                </h3>
                              ),

                              h4: ({ children }) => (
                                <h4 className="mb-2 mt-5 text-sm font-semibold text-white">
                                  {children}
                                </h4>
                              ),

                              p: ({ children }) => (
                                <p className="mb-4 text-[14px] leading-7 text-gray-300 sm:text-[15px]">
                                  {children}
                                </p>
                              ),

                              strong: ({ children }) => (
                                <strong className="font-semibold text-white">
                                  {children}
                                </strong>
                              ),

                              em: ({ children }) => (
                                <em className="text-[#C4B5FD]">{children}</em>
                              ),

                              ul: ({ children }) => (
                                <ul className="mb-5 ml-1 space-y-2 pl-5 marker:text-[#818CF8] [&>li]:pl-1">
                                  {children}
                                </ul>
                              ),

                              ol: ({ children }) => (
                                <ol className="mb-5 ml-1 list-decimal space-y-2 pl-5 marker:font-semibold marker:text-[#A5B4FC] [&>li]:pl-1">
                                  {children}
                                </ol>
                              ),

                              li: ({ children }) => (
                                <li className="text-[14px] leading-7 text-gray-300 sm:text-[15px]">
                                  {children}
                                </li>
                              ),

                              blockquote: ({ children }) => (
                                <blockquote className="my-5 bg-indigo-500/[0.06] py-3 pl-4 pr-3 text-gray-300 [&>p]:mb-0">
                                  {children}
                                </blockquote>
                              ),

                              hr: () => null,

                              a: ({ children, href }) => (
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[#A5B4FC] underline decoration-indigo-400/40 underline-offset-4 transition hover:text-white"
                                >
                                  {children}
                                </a>
                              ),

                              table: ({ children }) => (
                                <div className="my-5 w-full overflow-x-auto rounded-xl bg-[#111111]">
                                  <table className="w-full min-w-[400px] border-collapse text-left text-sm">
                                    {children}
                                  </table>
                                </div>
                              ),

                              thead: ({ children }) => (
                                <thead className="bg-indigo-500/10 text-[#C4B5FD]">
                                  {children}
                                </thead>
                              ),

                              th: ({ children }) => (
                                <th className="px-4 py-3 font-semibold">
                                  {children}
                                </th>
                              ),

                              td: ({ children }) => (
                                <td className="px-4 py-3 text-gray-300">
                                  {children}
                                </td>
                              ),

                              pre: ({ children }) => <>{children}</>,

                              code: ({ className, children, ...props }) => {
                                const codeText = String(children).replace(
                                  /\n$/,
                                  "",
                                );

                                const isBlock =
                                  Boolean(className) || codeText.includes("\n");

                                if (!isBlock) {
                                  return (
                                    <code
                                      className="rounded-md bg-indigo-500/10 px-1.5 py-0.5 font-mono text-[0.9em] text-[#C4B5FD]"
                                      {...props}
                                    >
                                      {children}
                                    </code>
                                  );
                                }

                                return (
                                  <div className="my-5 overflow-hidden rounded-xl bg-[#0D0D0D] shadow-lg shadow-black/20">
                                    <div className="flex items-center justify-between bg-[#151515] px-4 py-2.5">
                                      <span className="text-[10px] font-semibold uppercase tracking-widest text-[#A5B4FC]">
                                        {className
                                          ?.replace("language-", "")
                                          .replace("hljs", "")
                                          .trim() || "Code"}
                                      </span>

                                      <button
                                        type="button"
                                        onClick={() => void copyCode(codeText)}
                                        className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] text-gray-400 transition hover:bg-indigo-500/10 hover:text-white"
                                      >
                                        <Copy size={12} />
                                        Copy code
                                      </button>
                                    </div>

                                    <pre className="overflow-x-auto p-4 text-[12px] leading-6 sm:text-[13px]">
                                      <code className={className} {...props}>
                                        {children}
                                      </code>
                                    </pre>
                                  </div>
                                );
                              },
                            }}
                          >
                            {item.content || ""}
                          </ReactMarkdown>
                        </div>
                      )}

                      {/* AI RESPONSE ACTIONS */}
                      {!isUser && (
                        <div className="mt-3 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              void copyResponse(item.content || "")
                            }
                            title="Copy response"
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-white/[0.07] hover:text-[#A5B4FC]"
                          >
                            <Copy size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              toast.success("Thanks for your feedback!")
                            }
                            title="Good response"
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-white/[0.07] hover:text-green-400"
                          >
                            <ThumbsUp size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              toast.info("Feedback received. Thank you!")
                            }
                            title="Bad response"
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-white/[0.07] hover:text-red-400"
                          >
                            <ThumbsDown size={15} />
                          </button>
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-[#A5B4FC]">
                        <User size={16} />
                      </div>
                    )}
                  </div>
                );
              })}

              {sending && (
                <div className="flex items-center gap-3 pl-11 text-xs text-gray-400">
                  <LoaderCircle
                    size={17}
                    className="animate-spin text-[#818CF8]"
                  />
                  <span>IRIS is thinking...</span>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </section>

        {/* BOTTOM INPUT */}
        <div
          className={`w-full min-w-0 shrink-0 bg-black px-3 sm:px-6 sm:pt-3 sm:pb-4 ${
            isKeyboardOpen
              ? "pt-2 pb-2"
              : "pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          }`}
        >
          <div className="mx-auto w-full min-w-0 max-w-4xl">
            <form
              onSubmit={sendMessage}
              className="rounded-2xl bg-[#111111] px-4 py-3 shadow-2xl shadow-black/30 transition focus-within:bg-[#151515]"
            >
              <textarea
                ref={messageInputRef}
                rows={1}
                value={message}
                onChange={handleMessageChange}
                onFocus={handleInputFocus}
                onKeyDown={handleKeyDown}
                placeholder="Ask IRIS AI anything..."
                disabled={sending}
                className={`w-full resize-none overflow-y-auto bg-transparent px-2 text-base leading-7 text-white outline-none placeholder:text-gray-500 sm:text-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden transition-all duration-200 ${
                  inputCompact ? "min-h-8 py-1" : "min-h-11 py-2"
                }`}
              />

              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-2 pl-2">
                  <Sparkles size={15} className="text-[#818CF8]" />
                  <span className="text-[10px] text-gray-600">
                    Powered by Gemini
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={!message.trim() || sending}
                  title="Send message"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6366F1] text-white shadow-lg shadow-indigo-500/20 transition hover:bg-[#5558E8] disabled:cursor-not-allowed disabled:bg-[#292929] disabled:text-gray-600 disabled:shadow-none"
                >
                  {sending ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <ArrowUp size={20} />
                  )}
                </button>
              </div>
            </form>

            {!isKeyboardOpen && (
              <p className="mt-3 text-center text-[10px] text-gray-600">
                IRIS AI can make mistakes. Verify important information.
              </p>
            )}
          </div>
        </div>
      </main>

      {/* LOGOUT CONFIRMATION MODAL */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
          onClick={() => {
            if (!loggingOut) setShowLogoutModal(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#101014] p-6 shadow-2xl shadow-black/50"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
              <LogOut size={22} />
            </div>

            <h2
              id="logout-title"
              className="text-lg font-semibold text-white"
            >
              Logout from IRIS AI?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-400">
              Are you sure you want to logout? You will need to sign in again
              to access your conversations.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setShowLogoutModal(false)}
                className="rounded-xl px-4 py-2.5 text-xs font-medium text-gray-400 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={loggingOut}
                onClick={() => void handleLogout()}
                className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                {loggingOut && (
                  <LoaderCircle size={14} className="animate-spin" />
                )}

                {loggingOut ? "Logging out..." : "Yes, Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Chat;
