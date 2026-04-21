"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { CoreValue, Post, UserProfile, VisionStory } from "./types";

const STORAGE_KEY = "changemaker-demo";

interface DemoState {
  profile: UserProfile;
  posts: Post[];
}

interface DemoContextValue extends DemoState {
  saveOnboarding: (values: CoreValue[], vision: VisionStory) => void;
  addPost: (post: Omit<Post, "id" | "createdAt">) => void;
  updatePost: (id: string, updates: Partial<Post>) => void;
  deletePost: (id: string) => void;
  resetDemo: () => void;
}

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

function today(offsetDays: number = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0] + "T10:00:00";
}

const SAMPLE_POSTS: Post[] = [
  {
    id: "demo-1",
    title: "Community transparency initiative",
    content:
      "Transparency isn't just about sharing information — it's about creating systems where every voice can be heard. Today we're launching our community decision-making dashboard. 🌱 #Transparency #Community #SocialImpact",
    platformVariants: [],
    platforms: ["instagram", "linkedin"],
    status: "published",
    scheduledAt: today(-3),
    alignmentScore: 92,
    createdAt: today(-5),
  },
  {
    id: "demo-2",
    title: "Collaboration spotlight",
    content:
      "Real change happens when we collaborate across boundaries. This week, three community organisations joined forces to address housing transparency. Here's what we learned about the power of working together.",
    platformVariants: [],
    platforms: ["linkedin", "x"],
    status: "approved",
    scheduledAt: today(1),
    alignmentScore: 88,
    createdAt: today(-2),
  },
  {
    id: "demo-3",
    title: "Hope in action newsletter",
    content:
      "Hope isn't passive — it's a practice. In this week's newsletter, we share 5 stories of communities that turned vision into action. Each one started with a simple question: what does the future look like when we lead with our values?",
    platformVariants: [],
    platforms: ["facebook", "linkedin"],
    status: "review",
    scheduledAt: today(3),
    alignmentScore: 95,
    createdAt: today(-1),
  },
  {
    id: "demo-4",
    title: "Core values workshop recap",
    content:
      "Last night's Core Values Discovery workshop was powerful. 24 changemakers spent 2 hours uncovering what drives them. The most common theme? Community — the belief that we're stronger together than apart.",
    platformVariants: [],
    platforms: ["instagram", "x", "facebook"],
    status: "draft",
    scheduledAt: today(5),
    alignmentScore: 90,
    createdAt: today(0),
  },
  {
    id: "demo-5",
    title: "Vision story series - Part 1",
    content:
      "Every changemaker has a vision story — a narrative for the world as they believe it should be. This week we begin a series exploring how defining your vision transforms your content from noise into signal. What's your vision story?",
    platformVariants: [],
    platforms: ["linkedin"],
    status: "draft",
    scheduledAt: today(7),
    alignmentScore: 85,
    createdAt: today(0),
  },
  {
    id: "demo-6",
    title: "Midweek motivation",
    content:
      "Collaboration isn't about agreeing on everything. It's about committing to a shared purpose even when perspectives differ. That's where the real work — and the real growth — happens.",
    platformVariants: [],
    platforms: ["x", "instagram"],
    status: "approved",
    scheduledAt: today(2),
    alignmentScore: 82,
    createdAt: today(-1),
  },
];

const DEFAULT_STATE: DemoState = {
  profile: {
    name: "Demo User",
    onboardingComplete: false,
    values: [],
    vision: { text: "" },
  },
  posts: SAMPLE_POSTS,
};

const DemoContext = createContext<DemoContextValue | null>(null);

function loadState(): DemoState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as DemoState;
  } catch {
    // ignore
  }
  return DEFAULT_STATE;
}

function saveState(state: DemoState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setState(loadState());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveState(state);
  }, [state, loaded]);

  const saveOnboarding = useCallback(
    (values: CoreValue[], vision: VisionStory) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, values, vision, onboardingComplete: true },
      }));
    },
    [],
  );

  const addPost = useCallback(
    (post: Omit<Post, "id" | "createdAt">) => {
      setState((prev) => ({
        ...prev,
        posts: [
          { ...post, id: generateId(), createdAt: new Date().toISOString() },
          ...prev.posts,
        ],
      }));
    },
    [],
  );

  const updatePost = useCallback((id: string, updates: Partial<Post>) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  }, []);

  const deletePost = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== id),
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setState(DEFAULT_STATE);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  if (!loaded) return null;

  return (
    <DemoContext.Provider
      value={{
        ...state,
        saveOnboarding,
        addPost,
        updatePost,
        deletePost,
        resetDemo,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used within DemoProvider");
  return ctx;
}
