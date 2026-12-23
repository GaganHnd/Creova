"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import {
  Check,
  Copy,
  Download,
  ArrowUp,
  ImagePlus,
  Plus,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Video,
  WandSparkles,
  X,
  Paperclip,
  Settings2,
  Clock3,
  Trash2,
  ChevronDown,
  AlertCircle,
  Loader2,
  Pencil,
  LogOut,
} from "lucide-react";

type Attachment = {
  name: string;
  type: string;
  url: string;
  persistentUrl?: string;
  storageKey?: string;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: Attachment[];
  model?: string;
  mode?: string;
};

type Conversation = {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
};

const STORAGE_KEY = "creova-conversations";

const modelNames: Record<string, string> = {
      "google/nano-banana-2.1": "Nano Banana 2.1",
      "google/nano-banana-2.1/edit": "Nano Banana 2.1 Edit",
      "fal-ai/flux/dev": "Flux Dev",
      "fal-ai/flux/schnell": "Flux Schnell",
      "openai/gpt-image-2": "GPT Image 2",
      "openai/gpt-image-2/edit": "GPT Image 2 Edit",
    };

const suggestions = [
  {
    icon: ImagePlus,
    title: "Create an image",
    prompt: "Create a cinematic photograph of a futuristic city at sunset.",
  },
  {
    icon: WandSparkles,
    title: "Transform a photo",
    prompt: "I want to transform a photo into a premium editorial photograph.",
  },
  {
    icon: Video,
    title: "Generate a video",
    prompt: "Create a cinematic video of a car driving through a futuristic city.",
  },
  {
    icon: Sparkles,
    title: "Explore an idea",
    prompt: "Help me develop a creative concept for a luxury product advertisement.",
  },
];

export default function Home() {
  const [selectedModel, setSelectedModel] = useState("google/nano-banana-2.1");
  const [selectedEditModel, setSelectedEditModel] = useState("google/nano-banana-2.1/edit");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [creationMode, setCreationMode] = useState("text-to-image");
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeConversation =
    conversations.find((conversation) => conversation.id === activeId) ??
    null;

  const messages = activeConversation?.messages ?? [];
  const hasMessages = messages.length > 0;

  
  useEffect(() => {
    async function loadConversations() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsedConversations: Conversation[] = JSON.parse(saved);

          const restoredConversations = await Promise.all(
            parsedConversations.map(async (conversation) => ({
              ...conversation,
              messages: await Promise.all(
                conversation.messages.map(async (message) => ({
                  ...message,
                  attachments: await Promise.all(
                    (message.attachments || []).map(async (attachment) => {
                      if (attachment.storageKey) {
                        const imageData = await getImageFromDB(
                          attachment.storageKey
                        );

                        return {
                          ...attachment,
                          persistentUrl: imageData,
                        };
                      }

                      return attachment;
                    })
                  ),
                }))
              ),
            }))
          );

          setConversations(restoredConversations);
        }
      } catch (error) {
        console.error("Could not restore Creova conversations:", error);
      } finally {
        setLoaded(true);
      }
    }

    loadConversations();
  }, []);

  useEffect(() => {
    if (loaded) {
      try {
        const safeConversations = conversations.map((conversation) => ({
          ...conversation,
          messages: conversation.messages.map((message) => ({
            ...message,
            attachments: message.attachments?.map(
              ({ persistentUrl, ...attachment }) => attachment
            ),
          })),
        }));

        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(safeConversations)
        );
      } catch (error) {
        console.error("Could not save Creova conversations:", error);
      }
    }
  }, [conversations, loaded]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function startNewChat() {
    setActiveId(null);
    setPrompt("");
    setAttachments([]);
    textareaRef.current?.focus();
  }

  function selectConversation(id: string) {
    setActiveId(id);
    setPrompt("");
    setAttachments([]);
  }

  function deleteConversation(id: string) {
    setConversations((previous) =>
      previous.filter((conversation) => conversation.id !== id)
    );
    if (activeId === id) {
      setActiveId(null);
    }
  }

  
  async function handleFiles(files: FileList | null) {
    if (!files) return;

    const selected = Array.from(files);

    const validFiles = selected.filter(
      (file) =>
        file.type.startsWith("image/") ||
        file.type.startsWith("video/")
    );

    try {
      const newAttachments = await Promise.all(
        validFiles.map(async (file) => {
          const attachment: Attachment = {
            name: file.name,
            type: file.type,
            url: URL.createObjectURL(file),
          };

          if (file.type.startsWith("image/")) {
            const storageKey = crypto.randomUUID();
            const imageData = await fileToBase64(file);

            await saveImageToDB(storageKey, imageData);

            attachment.storageKey = storageKey;
          }

          return attachment;
        })
      );

      setAttachments((previous) => [
        ...previous,
        ...newAttachments,
      ]);
    } catch (error) {
      console.error("Could not save uploaded files:", error);
      alert("Could not save the uploaded image. Please try again.");
    }
  }

  function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const result = reader.result as string;
        resolve(result);
      };

      reader.onerror = () => reject(new Error("Could not read image file."));

      reader.readAsDataURL(file);
    });
  }

  async function optimizeImageForAPI(file: File): Promise<string> {
    const originalBase64 = await fileToBase64(file);
    const maxBase64Length = 3_500_000;

    // Keep smaller images unchanged.
    if (originalBase64.length <= maxBase64Length) {
      return originalBase64;
    }

    const image = new Image();

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () =>
        reject(new Error("Could not process the image."));

      image.src = originalBase64;
    });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Image optimization is unavailable.");
    }

    const maxDimension = 2048;

    let scale = Math.min(
      1,
      maxDimension / Math.max(image.width, image.height)
    );

    for (let attempt = 0; attempt < 8; attempt++) {
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));

      context.drawImage(
        image,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const optimizedBase64 = canvas.toDataURL(
        "image/webp",
        0.85
      );

      if (optimizedBase64.length <= maxBase64Length) {
        return optimizedBase64;
      }

      scale *= 0.8;
    }

    throw new Error(
      "Could not optimize the image. Please use a smaller image."
    );
  }

  const DB_NAME = "creova-image-storage";
  const STORE_NAME = "images";

  function openImageDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);

      request.onupgradeneeded = () => {
        const db = request.result;

        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function saveImageToDB(
    key: string,
    data: string
  ): Promise<void> {
    const db = await openImageDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");

      transaction.objectStore(STORE_NAME).put(data, key);

      transaction.oncomplete = () => {
        db.close();
        resolve();
      };

      transaction.onerror = () => {
        db.close();
        reject(transaction.error);
      };
    });
  }

  async function getImageFromDB(
    key: string
  ): Promise<string | undefined> {
    const db = await openImageDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get(key);

      request.onsuccess = () => {
        db.close();
        resolve(request.result as string | undefined);
      };

      request.onerror = () => {
        db.close();
        reject(request.error);
      };
    });
  }

  function editGeneratedImage(attachment: Attachment) {
  if (isSending) return;

  setCreationMode("image-to-image");

  setAttachments([
    {
      ...attachment,
      url: attachment.persistentUrl || attachment.url,
    },
  ]);

  setPrompt("");

  requestAnimationFrame(() => {
    textareaRef.current?.focus();
  });
}

  function removeAttachment(index: number) {
    setAttachments((previous) => {
      URL.revokeObjectURL(previous[index].url);
      return previous.filter((_, i) => i !== index);
    });
  }

  
async function sendMessage() {
  const trimmed = prompt.trim();

  if (isSending || !trimmed) return;

  if (
    creationMode === "image-to-image" &&
    !attachments.some((attachment) =>
      attachment.type.startsWith("image/")
    )
  ) {
    return;
  }

  const now = Date.now();
  const conversationId = activeConversation?.id ?? crypto.randomUUID();

  const newMessage: Message = {
    id: crypto.randomUUID(),
    role: "user",
    content: trimmed,
    attachments: attachments.map((attachment) => ({ ...attachment })),
  };

  const assistantMessage: Message = {
    id: crypto.randomUUID(),
    role: "assistant",
    content: "Working on your creation...",
    model:
      creationMode === "image-to-image"
        ? selectedEditModel
        : selectedModel,
    mode: creationMode,
  };

  if (activeConversation) {
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              messages: [
                ...conversation.messages,
                newMessage,
                assistantMessage,
              ],
              updatedAt: now,
            }
          : conversation
      )
    );
  } else {
    const newConversation: Conversation = {
      id: conversationId,
      title: trimmed.slice(0, 34) || "New creative project",
      messages: [newMessage, assistantMessage],
      updatedAt: now,
    };

    setConversations((previous) => [newConversation, ...previous]);
  }

  setActiveId(conversationId);
  setPrompt("");
  setAttachments([]);
  setIsSending(true);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: trimmed,
        model:
          creationMode === "image-to-image"
            ? selectedEditModel
            : selectedModel,
        aspectRatio: aspectRatio,
        images: await Promise.all(
          attachments
            .filter((attachment) => attachment.type.startsWith("image/"))
            .map(async (attachment) => {
              const response = await fetch(attachment.url);
              const blob = await response.blob();
              const file = new File([blob], attachment.name, {
                type: attachment.type,
              });

              return await optimizeImageForAPI(file);
            })
        ),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Image generation failed.");
    }

    if (data.error) {
      throw new Error(
        typeof data.error === "string"
          ? data.error
          : "The Agent reported an error."
      );
    }

    const generatedImages: Attachment[] = (
      Array.isArray(data.artifacts) ? data.artifacts : []
    ).flatMap((artifact: any) =>
      (Array.isArray(artifact.files) ? artifact.files : [])
        .filter(
          (file: any) =>
            typeof file.url === "string" &&
            (file.mime_type?.startsWith("image/") ||
              artifact.media_type?.startsWith("image/"))
        )
        .map((file: any) => ({
          name: "Generated image",
          type: file.mime_type || artifact.media_type || "image/png",
          url: file.url,
        }))
    );

    const activeModel =
      creationMode === "image-to-image"
        ? selectedEditModel
        : selectedModel;

    const assistantContent = generatedImages.length > 0
      ? `Your image is ready! Generated successfully with ${modelNames[activeModel]}.`
      : data.outputText || "Your request has been processed.";

    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              messages: conversation.messages.map((message) =>
                message.id === assistantMessage.id
                  ? {
                      ...message,
                      content: assistantContent,
                      attachments: generatedImages,
                    }
                  : message
              ),
              updatedAt: Date.now(),
            }
          : conversation
      )
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred.";

    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              messages: conversation.messages.map((message) =>
                message.id === assistantMessage.id
                  ? {
                      ...message,
                      content: `Sorry, I couldn't complete your request. ${errorMessage}`,
                    }
                  : message
              ),
            }
          : conversation
      )
    );
  } finally {
    setIsSending(false);
  }
}

async function downloadImage(url: string, filename: string) {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Download failed");
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename || "creova-image.png";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(objectUrl);
  } catch (error) {
    console.error("Image download failed:", error);
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }


async function handleLogout() {
  if (isLoggingOut) return;

  setIsLoggingOut(true);

  try {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Logout failed");
    }

    window.location.replace("/login");
  } catch {
    setToastMessage("Unable to sign out. Please try again.");
    setIsLoggingOut(false);
  }
}


  const groupedConversations = {
    today: conversations.filter(
      (conversation) =>
        new Date(conversation.updatedAt).toDateString() ===
        new Date().toDateString()
    ),
    earlier: conversations.filter(
      (conversation) =>
        new Date(conversation.updatedAt).toDateString() !==
        new Date().toDateString()
    ),
  };

  return (
    <>
    <main className="flex h-dvh overflow-hidden bg-[#101010] text-white">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-[260px]" : "w-0"
        } hidden shrink-0 flex-col overflow-hidden border-r border-white/[0.07] bg-[#141414] transition-all duration-300 md:flex`}
      >
        <div className="flex h-[76px] items-center justify-between px-5">
          <button
            onClick={startNewChat}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500 text-white">
              <Sparkles size={17} />
            </div>
            <span className="text-[19px] font-semibold tracking-tight">
              Creova<span className="text-violet-400">.</span>
            </span>
          </button>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-white/5 hover:text-white"
            aria-label="Close sidebar"
          >
            <PanelLeftClose size={17} />
          </button>
        </div>

        <div className="px-3 pt-3">
          <button
            onClick={startNewChat}
            className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-zinc-200 transition hover:border-violet-400/30 hover:bg-white/[0.07]"
          >
            <Plus size={17} className="text-violet-400" />
            New creative session
            <span className="ml-auto text-[10px] text-zinc-600">⌘ K</span>
          </button>
        </div>

        <div className="mt-8 px-5">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
            Workspace
          </p>
          <div className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-zinc-400">
            <MessageSquare size={16} />
            All conversations
          </div>
        </div>

        <div className="mt-8 min-h-0 flex-1 overflow-y-auto px-3">
          <div className="mb-4 flex items-center justify-between px-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
              Recent sessions
            </p>
            <Clock3 size={13} className="text-zinc-600" />
          </div>

          {groupedConversations.today.length > 0 && (
            <>
              <p className="mb-2 px-2 text-[11px] text-zinc-600">Today</p>
              {groupedConversations.today.map((conversation) => (
                <ConversationItem
                  key={conversation.id}
                  conversation={conversation}
                  active={activeId === conversation.id}
                  onSelect={() => selectConversation(conversation.id)}
                  onDelete={() => deleteConversation(conversation.id)}
                />
              ))}
            </>
          )}

          {groupedConversations.earlier.length > 0 && (
            <>
              <p className="mb-2 mt-5 px-2 text-[11px] text-zinc-600">
                Earlier
              </p>
              {groupedConversations.earlier.map((conversation) => (
                <ConversationItem
                  key={conversation.id}
                  conversation={conversation}
                  active={activeId === conversation.id}
                  onSelect={() => selectConversation(conversation.id)}
                  onDelete={() => deleteConversation(conversation.id)}
                />
              ))}
            </>
          )}

          {conversations.length === 0 && (
            <p className="px-2 text-xs leading-6 text-zinc-600">
              Your creative sessions will appear here.
            </p>
          )}
        </div>

        <div className="border-t border-white/[0.07] p-3">
          <div className="flex items-center gap-3 rounded-xl px-2 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-semibold">
              C
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Creative workspace</p>
              <p className="text-[11px] text-zinc-500">Personal studio</p>
            </div>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white"
              aria-label="Settings"
            >
              <Settings2 size={17} />
            </button>
          </div>
          {showSettings && (
            <div className="rounded-lg border border-white/10 bg-[#202020] p-3 text-xs text-zinc-400">
              <p className="font-medium text-white">Creova settings</p>
              <p className="mt-2">Theme: Dark</p>
              <p className="mt-1">Storage: This browser</p>
              <p className="mt-1">Agent: Connected</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoggingOut ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <LogOut size={16} />
            )}

            <span>
              {isLoggingOut ? "Signing out..." : "Sign out"}
            </span>
          </button>
        </div>
      </aside>

      {/* Main workspace */}
      <section className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.07] px-4 sm:px-7">
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
                aria-label="Open sidebar"
              >
                <PanelLeftOpen size={19} />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {activeConversation?.title ?? "Creative workspace"}
                </span>
                <ChevronDown size={14} className="text-zinc-600" />
              </div>
              <p className="mt-0.5 text-[10px] tracking-wide text-zinc-600">
                AI CREATIVE STUDIO
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/[0.06] px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span className="whitespace-nowrap text-[10px] font-medium text-amber-300">
                Agent connected
              </span>
            </div>

            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50 md:hidden"
            >
              {isLoggingOut ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <LogOut size={17} />
              )}
            </button>
          </div>
        </header>

        {/* Chat content */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {!hasMessages ? (
            <div className="flex min-h-full flex-col items-center justify-center px-5 pb-8 pt-12">
              <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 text-violet-300 shadow-[0_0_50px_rgba(139,92,246,0.12)]">
                <WandSparkles size={26} />
              </div>

              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-violet-300">
                Your imagination, amplified
              </p>

              <h1 className="max-w-[620px] text-center text-3xl font-medium leading-tight tracking-tight sm:text-5xl">
                What will we{" "}
                <span className="bg-gradient-to-r from-violet-300 via-purple-300 to-indigo-300 bg-clip-text text-transparent">
                  create
                </span>{" "}
                today?
              </h1>

              <p className="mt-5 max-w-md text-center text-sm leading-7 text-zinc-500">
                Describe your vision. Create images, bring ideas to life with
                video, and explore what's possible with AI.
              </p>

              <div className="mt-12 grid w-full max-w-[690px] grid-cols-1 gap-3 sm:grid-cols-2">
                {suggestions.map((suggestion) => {
                  const Icon = suggestion.icon;
                  return (
                    <button
                      key={suggestion.title}
                      onClick={() => {
                        if (suggestion.title === "Generate a video") {
                          setToastMessage("Video generation is coming soon!");
                          setTimeout(() => setToastMessage(""), 5000);
                          return;
                        }

                        setPrompt(suggestion.prompt);
                        textareaRef.current?.focus();
                      }}
                      className="group flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-left transition duration-200 hover:border-violet-400/30 hover:bg-violet-500/[0.05]"
                    >
                      <div className="rounded-xl bg-white/[0.05] p-2.5 text-zinc-400 transition group-hover:bg-violet-500/10 group-hover:text-violet-300">
                        <Icon size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-zinc-200">
                          {suggestion.title}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-zinc-600">
                          {suggestion.prompt}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-10 flex items-center gap-2 text-[10px] text-zinc-600">
                <Sparkles size={12} />
                Powered by your creative ideas
              </div>
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-[850px] flex-col gap-8 px-5 py-10 sm:px-8">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                      <Sparkles size={16} />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] ${
                      message.role === "user"
                        ? "rounded-2xl rounded-br-md bg-[#29232f] px-4 py-3"
                        : "pt-1"
                    }`}
                  >
                    {message.role === "assistant" &&
                    message.content === "Working on your creation..." ? (
                      <div className="w-full min-w-[240px] rounded-2xl border border-white/[0.08] bg-[#191919] px-6 py-8 sm:min-w-[300px]">
                        <div className="flex flex-col items-center gap-4 text-center">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10">
                            <Loader2
                              size={28}
                              className="animate-spin text-violet-400"
                            />
                          </div>

                          <div>
                            <p className="text-sm font-medium text-zinc-200">
                              Bringing your vision to life
                            </p>

                            <p className="mt-2 text-xs text-violet-400">
                              {message.model
                                ? modelNames[message.model] ?? message.model
                                : "AI Creative Agent"}
                            </p>

                            <p className="mt-2 text-xs text-zinc-400">
                              {message.mode === "image-to-image"
                                ? "Editing your image..."
                                : "Generating your image..."}
                            </p>

                            <p className="mt-2 text-[11px] text-zinc-500">
                              This may take a few moments...
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {[0, 1, 2].map((dot) => (
                              <span
                                key={dot}
                                className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400"
                                style={{ animationDelay: `${dot * 150}ms` }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-200">
                        {message.content}
                      </p>
                    )}

                    {message.role === "user" && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(message.content);
                            setCopiedMessageId(message.id);

                            setTimeout(() => {
                              setCopiedMessageId(null);
                            }, 1500);
                          } catch (error) {
                            console.error("Failed to copy prompt:", error);
                          }
                        }}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-zinc-500 transition hover:bg-white/10 hover:text-white"
                        title="Copy prompt"
                      >
                        {copiedMessageId === message.id ? (
                          <>
                            <Check size={13} className="text-emerald-400" />
                            <span className="text-emerald-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} />
                            Copy prompt
                          </>
                        )}
                      </button>
                    )}

                    {message.attachments?.map((attachment, index) => (
                      <div key={index} className="mt-3">
                        {attachment.type.startsWith("image/") ? (
                          <div className="space-y-2">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewImage(attachment.persistentUrl || attachment.url)
                              }
                              className="block cursor-zoom-in text-left"
                            >
                              <img
                                src={attachment.persistentUrl || attachment.url}
                                alt={attachment.name}
                                className="max-h-64 max-w-full rounded-xl object-contain transition hover:opacity-90"
                              />
                            </button>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  downloadImage(
                                    attachment.persistentUrl || attachment.url,
                                    attachment.name
                                  )
                                }
                                className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-white/80 transition hover:bg-white/10"
                              >
                                <Download size={16} />
                                Download image
                              </button>

                              {message.role === "assistant" && (
                                <button
                                  type="button"
                                  onClick={() => editGeneratedImage(attachment)}
                                  disabled={isSending}
                                  className="inline-flex items-center gap-2 rounded-lg border border-violet-500/20 bg-violet-500/10 px-3 py-2 text-sm text-violet-300 transition hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Pencil size={16} />
                                  Edit image
                                </button>
                              )}
                            </div>
                          </div>
                        ) : (
                          <video
                            src={attachment.url}
                            controls
                            className="max-h-64 max-w-full rounded-xl"
                          />
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-zinc-500">
                          <span>
                            {message.role === "assistant"
                              ? message.mode === "image-to-image"
                                ? "AI-edited image"
                                : "AI-generated image"
                              : attachment.name}
                          </span>

                          {message.role === "assistant" && message.model && (
                            <>
                              <span className="text-zinc-700">•</span>
                              <span>{modelNames[message.model] ?? message.model}</span>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Prompt composer */}
        <div className="shrink-0 px-4 pb-5 pt-3 sm:px-7 sm:pb-7">
          <div className="mx-auto max-w-[760px]">
            {attachments.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {attachments.map((attachment, index) => (
                  <div
                    key={index}
                    className="relative h-20 w-20 overflow-hidden rounded-xl border border-white/10 bg-[#202020]"
                  >
                    {attachment.type.startsWith("image/") ? (
                      <img
                        src={attachment.persistentUrl || attachment.url}
                        alt={attachment.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-1 text-zinc-400">
                        <Video size={20} />
                        <span className="text-[9px]">Video</span>
                      </div>
                    )}
                    <button
                      onClick={() => removeAttachment(index)}
                      className="absolute right-1 top-1 rounded-full bg-black/80 p-1 text-white"
                      aria-label="Remove attachment"
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-2xl border border-white/[0.12] bg-[#1a1a1a] shadow-[0_10px_50px_rgba(0,0,0,0.2)] transition focus-within:border-violet-400/40">
              <textarea
                ref={textareaRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  creationMode === "image-to-image"
                    ? attachments.some((attachment) =>
                        attachment.type.startsWith("image/")
                      )
                      ? "Describe how you want to edit your image..."
                      : "Upload an image and describe your desired changes..."
                    : "Describe what you want to create..."
                }
                rows={2}
                className="max-h-36 min-h-[65px] w-full resize-none bg-transparent px-5 pt-5 text-sm leading-6 text-white outline-none placeholder:text-zinc-600"
              />

              <div className="flex items-center gap-2 overflow-x-auto px-4 pb-3 pt-2">

                {/* Creation Mode */}
                <select
                  value={creationMode}
                  onChange={(e) => setCreationMode(e.target.value)}
                  className="shrink-0 rounded-lg border border-white/10 bg-[#252525] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-violet-400/50"
                >
                  <option value="text-to-image">Text to Image</option>
                  <option value="image-to-image">AI Image Editor</option>
                </select>

                <div className="h-6 w-px shrink-0 bg-white/10" />

                {/* Model */}
                <select
                  value={
                    creationMode === "image-to-image"
                      ? selectedEditModel
                      : selectedModel
                  }
                  onChange={(e) => {
                    if (creationMode === "image-to-image") {
                      setSelectedEditModel(e.target.value);
                    } else {
                      setSelectedModel(e.target.value);
                    }
                  }}
                  className="w-auto shrink-0 rounded-lg border border-white/10 bg-[#252525] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-violet-400/50"
                >
                  {creationMode === "image-to-image" ? (
                    <>
                      <option value="google/nano-banana-2.1/edit">
                        Nano Banana 2.1 Edit
                      </option>
                      <option value="openai/gpt-image-2/edit">
                        GPT Image 2 Edit
                      </option>
                    </>
                  ) : (
                    <>
                      <option value="google/nano-banana-2.1">
                        Nano Banana 2.1
                      </option>
                      <option value="fal-ai/flux/dev">
                        Flux Dev
                      </option>
                      <option value="fal-ai/flux/schnell">
                        Flux Schnell
                      </option>
                      <option value="openai/gpt-image-2">
                        GPT Image 2
                      </option>
                    </>
                  )}
                </select>

                <div className="h-6 w-px shrink-0 bg-white/10" />

                {/* Aspect Ratio */}
                <div className="flex shrink-0 items-center gap-1">
                  {[
                    { ratio: "1:1", width: 12, height: 12, label: "Square" },
                    { ratio: "4:5", width: 10, height: 13, label: "Portrait" },
                    { ratio: "16:9", width: 15, height: 9, label: "Landscape" },
                  ].map(({ ratio, width, height, label }) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspectRatio(ratio)}
                      title={`${label} (${ratio})`}
                      aria-label={`${label} aspect ratio ${ratio}`}
                      aria-pressed={aspectRatio === ratio}
                      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs transition ${
                        aspectRatio === ratio
                          ? "bg-violet-500/20 text-violet-300"
                          : "text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
                      }`}
                    >
                      <span
                        className="shrink-0 rounded-[2px] border border-current"
                        style={{ width, height }}
                      />
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between px-3 pb-3">
                <div className="flex items-center gap-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handleFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-zinc-500 transition hover:bg-white/5 hover:text-zinc-200"
                  >
                    <Paperclip size={15} />
                    <span className="hidden sm:inline">Attach media</span>
                  </button>
                  <span className="hidden text-[10px] text-zinc-700 sm:inline">
                    Images & videos
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="hidden text-[10px] text-zinc-600 sm:inline">
                    Shift + Enter for new line
                  </span>
                  <button
                    onClick={sendMessage}
                    disabled={
                      isSending ||
                      !prompt.trim() ||
                      (creationMode === "image-to-image" &&
                        !attachments.some((attachment) =>
                          attachment.type.startsWith("image/")
                        ))
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500 text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:bg-white/[0.07] disabled:text-zinc-600"
                    aria-label={isSending ? "Processing request" : "Send message"}
                  >
                    {isSending ? (
                      <Loader2 size={19} className="animate-spin" />
                    ) : (
                      <ArrowUp size={19} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <p className="mt-3 text-center text-[10px] text-zinc-700">
              Creova can make mistakes. Review generated content before use.
            </p>
          </div>
        </div>
      </section>
      {toastMessage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
          <div className="flex items-start gap-3 rounded-2xl border border-violet-400/20 bg-[#181620] px-6 py-5 shadow-2xl shadow-black/50 animate-in fade-in zoom-in-95 duration-200">
            <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
              <Video size={22} />
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                Video generation is coming soon!
              </p>
              <p className="mt-1 max-w-[260px] text-xs leading-5 text-zinc-400">
                We're working on bringing AI video creation to Creova. Stay tuned!
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
    {previewImage && (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        onClick={() => setPreviewImage(null)}
      >
        <button
          type="button"
          onClick={() => setPreviewImage(null)}
          className="absolute right-6 top-6 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
          aria-label="Close image preview"
        >
          <X size={22} />
        </button>

        <img
          src={previewImage ?? ""}
          alt="Full-size generated image"
          onClick={(event) => event.stopPropagation()}
          className="max-h-[90vh] max-w-[95vw] rounded-lg object-contain shadow-2xl"
        />
      </div>
    )}
    </>
  );
}

function ConversationItem({
  conversation,
  active,
  onSelect,
  onDelete,
}: {
  conversation: Conversation;
  active: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className={`group mb-1 flex items-center rounded-lg transition ${
        active ? "bg-white/[0.07]" : "hover:bg-white/[0.04]"
      }`}
    >
      <button
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2.5 text-left"
      >
        <MessageSquare size={14} className="shrink-0 text-zinc-600" />
        <span className="truncate text-xs text-zinc-400">
          {conversation.title}
        </span>
      </button>
      <button
        onClick={onDelete}
        className="mr-2 rounded p-1.5 text-zinc-600 opacity-0 transition hover:bg-white/10 hover:text-red-400 group-hover:opacity-100"
        aria-label="Delete conversation"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}