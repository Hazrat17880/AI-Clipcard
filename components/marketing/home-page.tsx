"use client";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Clapperboard,
  ChevronDown,
  Clock3,
  CloudUpload,
  Download,
  Film,
  Globe,
  KeyRound,
  Link,
  LockKeyhole,
  MessageSquare,
  Play,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  Subtitles,
  Users,
  Video,
  WandSparkles,
  AudioLines,
} from "lucide-react";
import { useState } from "react";

/* ----------------------------- SHARED ----------------------------- */

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto mb-16 max-w-2xl text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-700">
        {eyebrow}
      </span>
      <h2 className="mt-5 text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      <p className="mt-5 text-pretty text-base leading-7 text-slate-600 sm:text-lg">
        {description}
      </p>
    </div>
  );
}

/* ----------------------------- 01 HERO ----------------------------- */


function HeroSection() {
  const [videoError, setVideoError] = useState(false);

  const suggestions = [
    {
      title: "Powerful opening statement",
      time: "01:20",
      duration: "00:30",
      type: "Strong statement",
    },
    {
      title: "Interesting discussion",
      time: "02:45",
      duration: "00:40",
      type: "Engaging moment",
    },
    {
      title: "Important explanation",
      time: "04:10",
      duration: "00:25",
      type: "Educational insight",
    },
  ];

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden px-5 pb-24 pt-24 sm:pt-32"
    >
      {/* Background effects */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-violet-300/30 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-40 -z-10 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-blue-300/25 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.04] [background-image:linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]"
      />

      <div className="relative mx-auto max-w-6xl text-center">
        {/* Heading */}
        <h1 className="mx-auto max-w-5xl text-balance text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
          Turn Long Videos Into
          <span className="mt-2 block bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 bg-clip-text pb-2 text-transparent">
            Engaging Short Clips
          </span>
          <span className="text-slate-700">With AI Assistance</span>
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-pretty text-base leading-8 text-slate-600 sm:text-lg">
          Upload your videos, generate timestamped transcripts, and discover
          engaging moments with AI. Review suggested clips, customize
          timestamps, captions and formats, and stay in control of every
          final video.
        </p>

        {/* CTA buttons */}
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <a
            href="/register"
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-8 py-4 font-semibold text-white shadow-lg shadow-violet-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-violet-500/40 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
          >
            Get Started Free
            <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
          </a>

          <a
            href="#editor-workspace"
            className="group inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-8 py-4 font-semibold text-slate-900 transition-all duration-200 hover:border-violet-300 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2"
          >
            <Play className="h-5 w-5 fill-slate-900 transition-transform duration-200 group-hover:scale-110" />
            Explore Workspace
          </a>
        </div>

        {/* Benefits */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-slate-500">
          {[
            "Timestamped transcripts",
            "AI-assisted clip discovery",
            "You control final clips",
          ].map((item) => (
            <span key={item} className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-violet-600" />
              {item}
            </span>
          ))}
        </div>

        {/* Product preview */}
        <div className="group relative mx-auto mt-16 max-w-5xl rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-2xl shadow-slate-900/10 transition-shadow duration-500 hover:shadow-slate-900/20 sm:p-5">
          {/* Preview header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-2 pb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500">
                <Clapperboard className="h-5 w-5 text-white" />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900">
                  ClipsChips Workspace
                </p>
                <p className="text-xs text-slate-500">
                  AI-assisted video editing
                </p>
              </div>
            </div>

            <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">
              Product Demo
            </span>
          </div>

          <div className="grid gap-4 p-2 pt-5 md:grid-cols-[1.45fr_1fr]">
            {/* Original video and transcript */}
            <div className="space-y-4">
              {/* Original video */}
              <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
                {!videoError ? (
                  <video
                    key="/videos/clipschips-demo.mp4"
                    className="absolute inset-0 h-full w-full object-contain"
                    controls
                    playsInline
                    preload="auto"
                    onError={() => setVideoError(true)}
                  >
                    <source
                      src="/videos/herosection.mp4"
                      type="video/mp4"
                    />
                    Your browser does not support video playback.
                  </video>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center text-white">
                    <Video className="h-10 w-10 text-violet-400" />
                    <p className="text-sm font-semibold">
                      Video could not be loaded
                    </p>
                    <p className="text-xs text-slate-300">
                      Check the video file path and format.
                    </p>
                  </div>
                )}

                <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-md bg-black/60 px-3 py-1 text-xs font-medium text-white">
                  Original Video
                </span>
              </div>

              {/* Transcript */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AudioLines className="h-4 w-4 text-violet-600" />
                    <span className="text-sm font-semibold text-slate-900">
                      Video Transcript
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">
                    Timestamped
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex gap-3 text-xs leading-6">
                    <span className="font-mono text-violet-600">01:20</span>
                    <p className="text-slate-600">
                      Today I want to share an important idea...
                    </p>
                  </div>

                  <div className="flex gap-3 rounded-lg bg-violet-100/70 p-2 text-xs leading-6">
                    <span className="font-mono font-semibold text-violet-700">
                      01:35
                    </span>
                    <p className="font-medium text-slate-800">
                      This is an important moment worth highlighting...
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* AI suggestions and settings */}
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-violet-700">
                    <Sparkles className="h-4 w-4" />
                    <span className="text-sm font-semibold">
                      AI Clip Discovery
                    </span>
                  </div>

                  <span className="text-[10px] font-medium text-slate-500">
                    Review required
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {suggestions.map((item, index) => (
                    <div
                      key={item.title}
                      className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-colors hover:border-violet-300"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-xs font-bold text-violet-700">
                            {index + 1}
                          </span>

                          <span className="text-xs font-semibold text-slate-800">
                            {item.title}
                          </span>
                        </div>

                        <span className="rounded-md bg-violet-50 px-2 py-1 font-mono text-[10px] text-violet-700">
                          {item.duration}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span>Start: {item.time}</span>
                        <span className="font-medium text-violet-600">
                          {item.type}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="mt-4 text-center text-[11px] leading-5 text-slate-500">
                  AI discovers possible highlights. You review, select and
                  approve the moments you want to turn into clips.
                </p>
              </div>

              {/* Clip settings */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">
                    Clip Settings
                  </span>
                  <Scissors className="h-4 w-4 text-violet-600" />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-white p-3">
                    <p className="text-[11px] text-slate-500">Duration</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      Custom
                    </p>
                  </div>

                  <div className="rounded-lg bg-white p-3">
                    <p className="text-[11px] text-slate-500">
                      Aspect Ratio
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      9:16
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="mx-2 mb-2 mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-semibold">Video Timeline</span>
              <span className="font-mono">00:00 — 10:24</span>
            </div>

            <div className="flex h-10 gap-1 overflow-hidden rounded-lg">
              {Array.from({ length: 16 }, (_, index) => {
                const active = index >= 4 && index <= 9;

                return (
                  <div
                    key={index}
                    className={`flex-1 rounded ${
                      active
                        ? "bg-gradient-to-b from-violet-500 to-blue-500"
                        : "bg-slate-300"
                    }`}
                  />
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {[
                "Review suggestions",
                "Adjust timestamps",
                "Edit selected clips",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-[11px] text-slate-600"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-slate-400">
          Product interface preview. Some features and controls shown here
          represent the planned ClipsChips experience.
        </p>
      </div>
    </section>
  );
}

/* ----------------------------- 03 SUPPORTED PLATFORMS ----------------------------- */

function SupportedPlatformsSection() {
  const platforms = [
    { name: "YouTube", label: "Long-form & Shorts", icon: Video },
    { name: "Twitch", label: "Stream Highlights", icon: Clapperboard },
    { name: "Kick", label: "Live Content Clips", icon: Sparkles },
    { name: "Local Uploads", label: "MP4 & Common Formats", icon: CloudUpload },
    { name: "Podcasts", label: "Audio & Video Episodes", icon: AudioLines },
    { name: "Webinars", label: "Presentations & Talks", icon: Globe },
  ];

  return (
    <section className="relative overflow-hidden border-y border-slate-200 bg-slate-50 px-5 py-14">
      <div className="relative mx-auto max-w-6xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Works With Your Existing Content
        </p>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Import From Supported Sources
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">
          Start with a local video file, or bring in content from supported
          and authorized sources. Available methods depend on the implemented
          processing capabilities.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {platforms.map(({ name, label, icon: Icon }) => (
            <div
              key={name}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-violet-600 transition-colors group-hover:bg-violet-600 group-hover:text-white">
                <Icon size={19} />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">{name}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mx-auto mt-6 max-w-lg text-xs leading-relaxed text-slate-500">
          Import and processing options are subject to supported provider
          integrations and authorized access rules.
        </p>
      </div>
    </section>
  );
}

/* ----------------------------- 04 PROBLEM & SOLUTION ----------------------------- */

function ProblemSection() {
  const problems = [
    [
      "Hours spent finding highlights",
      "Use AI-assisted discovery to find potentially engaging moments faster.",
    ],
    [
      "Important moments get missed",
      "Explore timestamped transcript insights and review suggested clips.",
    ],
    [
      "Too many repetitive editing tasks",
      "Get help generating captions, titles and descriptions for your clips.",
    ],
  ];

  return (
    <section id="about" className="px-5 py-24">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2 md:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-700">
            A Smarter Content Workflow
          </span>
          <h2 className="mt-5 text-balance text-3xl font-bold text-slate-900 sm:text-4xl">
            Turn Long Videos Into Short Clips Without the Guesswork
          </h2>
          <p className="mt-5 leading-8 text-slate-600">
            Finding the best moments in long videos takes time. ClipsChips
            helps you work smarter with transcript-based analysis, AI-assisted
            clip discovery and editing tools — while keeping you in control
            of every final clip.
          </p>
        </div>

        <div className="space-y-4">
          {problems.map(([title, description]) => (
            <div
              key={title}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md"
            >
              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
                <div>
                  <h3 className="font-semibold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 05 WHAT CLIPSchips DOES ----------------------------- */

function FeaturesSection() {
  const featureItems = [
    {
      icon: Sparkles,
      title: "AI Clip Discovery",
      description:
        "Discover potentially engaging moments in your videos using AI-assisted transcript analysis and timestamped suggestions.",
    },
    {
      icon: Subtitles,
      title: "Transcript Generation & Retrieval",
      description:
        "Retrieve available captions or generate transcripts to understand your video content and find important moments.",
    },
    {
      icon: Scissors,
      title: "Smart Video Editing",
      description:
        "Review suggested clips, adjust start and end times, customize captions and prepare clips in different formats.",
    },
    {
      icon: WandSparkles,
      title: "AI Content Generation",
      description:
        "Get AI-assisted captions, titles, descriptions and hashtags to help prepare your clips for sharing.",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description:
        "Work together in shared organization workspaces with roles, task assignments, reviews and approval workflows.",
    },
    {
      icon: Video,
      title: "Social Media Publishing",
      description:
        "Connect supported social accounts and manage approved clip publishing and scheduled content from your workflow.",
    },
  ];

  return (
    <section id="features" className="px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="What ClipsChips Does"
          title="Everything You Need to Create, Manage & Share Clips"
          description="From transcript-based discovery to editing and team collaboration, ClipsChips brings your video content workflow together."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featureItems.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-blue-100 text-violet-600 transition-transform duration-300 group-hover:scale-105">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-6 text-lg font-semibold text-slate-900">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 06 HOW IT WORKS ----------------------------- */

function HowItWorks() {
  const workflowSteps = [
    {
      number: "01",
      icon: CloudUpload,
      title: "Upload Your Video",
      description:
        "Upload a video from your computer or import it from a supported source. ClipsChips prepares the content for analysis.",
    },
    {
      number: "02",
      icon: Subtitles,
      title: "Get a Transcript",
      description:
        "Retrieve an available transcript where supported, or generate one using authorized audio transcription.",
    },
    {
      number: "03",
      icon: Sparkles,
      title: "Discover Moments With AI",
      description:
        "Let AI analyze the transcript and identify potentially engaging moments with timestamps for you to review.",
    },
    {
      number: "04",
      icon: Scissors,
      title: "Review, Edit & Create Clips",
      description:
        "Preview AI suggestions, adjust timestamps, customize captions and create your final clips in your preferred format.",
    },
  ];

  return (
    <section id="how-it-works" className="bg-slate-50 px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Simple Workflow"
          title="From Long Videos to Short Clips in Four Steps"
          description="Upload your video, get a transcript, discover interesting moments with AI assistance, and create clips with full control over the final result."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {workflowSteps.map(({ number, icon: Icon, title, description }) => (
            <div
              key={number}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600 transition-colors duration-300 group-hover:bg-violet-600 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-4xl font-bold text-slate-200 transition-colors duration-300 group-hover:text-violet-200">
                  {number}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-bold text-slate-900">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          AI suggests the moments. You decide which clips make the final cut.
        </p>
      </div>
    </section>
  );
}

/* ----------------------------- 07 IMPORT VIDEOS ----------------------------- */

function PlatformsSection() {
  const importMethods = [
    {
      icon: CloudUpload,
      title: "Upload From Your Computer",
      description:
        "Select a video from your computer and bring it into your ClipsChips workspace to start creating short clips.",
      features: [
        "Choose a local video file",
        "Preview your selected video",
        "Prepare your video for AI analysis",
      ],
      primary: true,
    },
    {
      icon: Globe,
      title: "Import From a Video Link",
      description:
        "Import videos from supported sources when authorized access and the required processing method are available.",
      features: [
        "Supported source URLs",
        "Transcript and caption retrieval",
        "Authorized source processing",
      ],
      primary: false,
    },
  ];

  return (
    <section id="import-videos" className="bg-slate-50 px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Flexible Video Import"
          title="Import Videos Your Way"
          description="Start with a video from your computer. Support for authorized video sources can expand your import options as the platform develops."
        />

        <div className="grid gap-6 md:grid-cols-2">
          {importMethods.map(
            ({ icon: Icon, title, description, features, primary }) => (
              <div
                key={title}
                className={`group relative overflow-hidden rounded-2xl border bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  primary
                    ? "border-violet-200 hover:border-violet-400"
                    : "border-slate-200 hover:border-blue-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                      primary
                        ? "bg-violet-100 text-violet-600"
                        : "bg-blue-100 text-blue-600"
                    }`}
                  >
                    <Icon className="h-7 w-7" />
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      primary
                        ? "bg-violet-50 text-violet-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {primary ? "Primary Method" : "Planned"}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold text-slate-900">
                  {title}
                </h3>
                <p className="mt-3 leading-7 text-slate-600">{description}</p>

                <ul className="mt-6 space-y-3">
                  {features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-slate-600"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-7 border-t border-slate-100 pt-5">
                  <p className="text-xs leading-6 text-slate-500">
                    {primary
                      ? "Local video upload is the current focus of the ClipsChips development workflow."
                      : "URL import will be enabled for supported sources after its authorized processing workflow is implemented."}
                  </p>
                </div>
              </div>
            )
          )}
        </div>

        <p className="mt-8 text-center text-xs text-slate-500">
          Available import methods depend on the supported source and
          implemented processing capabilities.
        </p>
      </div>
    </section>
  );
}

/* ----------------------------- 08 AI TRANSCRIPTION & ANALYSIS ----------------------------- */

function TranscriptSection() {
  const capabilities = [
    {
      icon: Subtitles,
      title: "Transcript Retrieval",
      description:
        "Retrieve existing captions or transcripts when they are available through supported and authorized sources.",
    },
    {
      icon: AudioLines,
      title: "AI-Powered Transcription",
      description:
        "When an existing transcript is unavailable, use audio-based transcription where authorized.",
    },
    {
      icon: Clock3,
      title: "Timestamp Preservation",
      description:
        "Keep transcript segments connected to their original video timestamps for accurate navigation.",
    },
    {
      icon: Sparkles,
      title: "Transcript-Based Analysis",
      description:
        "Use transcript content to help discover meaningful moments and potential short clips.",
    },
  ];

  return (
    <section id="transcript-analysis" className="px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700">
            AI Transcription & Analysis
          </span>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Turn Video Conversations Into{" "}
            <span className="text-violet-600">Searchable Transcripts</span>
          </h2>
          <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
            ClipsChips uses a transcript-first workflow to understand video
            content. It retrieves available captions where supported or uses
            authorized audio transcription when needed, helping you find
            important moments more easily.
          </p>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {capabilities.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group rounded-2xl border border-slate-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/40"
              >
                <div className="flex items-start gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition-colors group-hover:bg-violet-600 group-hover:text-white">
                    <Icon size={23} />
                  </div>
                  <div>
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-violet-600">
                      0{index + 1}
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 rounded-2xl border border-violet-100 bg-violet-50/70 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
              <CheckCircle2 size={25} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Your Transcript, Your Editing Workflow
              </h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                Use timestamped transcript content as a starting point for
                AI-assisted clip discovery. Review the suggested moments and
                decide which ones you want to turn into clips.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 09 AI CLIP DISCOVERY ----------------------------- */

function ClipDiscoverySection() {
  const discoveryFeatures = [
    {
      icon: Sparkles,
      title: "AI-Assisted Moment Detection",
      description:
        "Identify potentially engaging moments from video conversations, discussions, and presentations.",
    },
    {
      icon: Subtitles,
      title: "Transcript-Based Discovery",
      description:
        "Use transcript content and timestamps to understand what is being said and where important moments occur.",
    },
    {
      icon: Clock3,
      title: "Timestamped Suggestions",
      description:
        "Explore suggested moments with their start and end timestamps to navigate directly to relevant video sections.",
    },
    {
      icon: Scissors,
      title: "Review Before Creating",
      description:
        "Preview suggested moments, adjust their timing, and accept or reject each suggestion before creating clips.",
    },
  ];

  return (
    <section id="ai-clip-discovery" className="px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700">
              AI Clip Discovery
            </span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Find the Moments Worth{" "}
              <span className="text-violet-600">Turning Into Clips</span>
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
              Finding the best moments in a long video can take hours.
              ClipsChips uses AI-assisted analysis to suggest interesting
              sections, helping you spend less time searching and more time
              creating.
            </p>

            <div className="mt-9 space-y-6">
              {discoveryFeatures.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                      <Icon size={21} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-7 text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-5 rounded-3xl bg-violet-100/60 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-violet-100/50">
              <div className="border-b border-slate-100 px-6 py-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      AI Clip Suggestions
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Illustrative Preview
                    </p>
                  </div>
                  <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">
                    AI Assisted
                  </span>
                </div>
              </div>

              <div className="space-y-4 p-6">
                {[
                  {
                    number: "01",
                    title: "An Important Key Insight",
                    time: "00:42 – 01:18",
                    duration: "36 sec",
                  },
                  {
                    number: "02",
                    title: "A Useful Discussion Point",
                    time: "02:15 – 02:52",
                    duration: "37 sec",
                  },
                  {
                    number: "03",
                    title: "A Strong Closing Message",
                    time: "05:30 – 06:12",
                    duration: "42 sec",
                  },
                ].map((clip) => (
                  <div
                    key={clip.number}
                    className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-violet-200"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-sm font-semibold text-violet-600">
                          {clip.number}
                        </span>
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900">
                            {clip.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            {clip.time}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                        {clip.duration}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white"
                      >
                        Review Moment
                      </button>
                      <span className="text-xs text-slate-400">
                        Suggested clip
                      </span>
                    </div>
                  </div>
                ))}
                <div className="rounded-xl bg-slate-50 p-4 text-center">
                  <p className="text-xs leading-6 text-slate-500">
                    Suggestions are starting points. You review and control
                    the final clip selection and timing.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 10 SMART EDITING & EXPORT (merged) ----------------------------- */

function SmartEditingSection() {
  const editingFeatures = [
    {
      icon: Scissors,
      title: "Flexible Clip Editing",
      description:
        "Adjust clip start and end points to keep the moments that matter.",
    },
    {
      icon: Clock3,
      title: "Custom Clip Duration",
      description:
        "Choose the length that works best for your content and intended platform.",
    },
    {
      icon: Video,
      title: "Multiple Aspect Ratios",
      description:
        "Prepare your clips for different viewing formats, such as vertical, square, and landscape.",
    },
    {
      icon: Download,
      title: "Export Your Clips",
      description:
        "Prepare your edited clips for export in MP4, with resolution and subtitle options.",
    },
  ];

  const durations = ["10 sec", "30 sec", "40 sec", "60 sec", "Custom"];

  const exportOptions = [
    ["Resolution", "720p / 1080p / Original"],
    ["Aspect Ratio", "9:16 / 16:9 / 1:1"],
    ["Format", "MP4"],
    ["Subtitles", "Optional burned-in captions"],
    ["Audio", "Keep audio or mute"],
    ["Downloads", "Individual clips or ZIP"],
  ];

  return (
    <section id="smart-editing" className="px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700">
            Smart Video Editing & Export
          </span>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Edit Your Clips.{" "}
            <span className="text-violet-600">Make Them Yours.</span>
          </h2>
          <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
            Turn AI-suggested moments into clips that match your vision.
            Customize timestamps, choose your preferred format, and prepare
            your videos for export — while keeping control of every edit.
          </p>
        </div>

        {/* Feature list + editor preview */}
        <div className="mt-16 grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-7">
            {editingFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm leading-7 text-slate-600">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}

            <div className="rounded-xl border border-violet-100 bg-violet-50/70 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <CheckCircle2 size={19} className="text-violet-600" />
                You Stay in Control
              </div>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                AI helps you discover and prepare clips. You decide the final
                timestamps, edits, format, and which clips are ready to export.
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-5 rounded-3xl bg-violet-100/60 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-violet-100/50">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    ClipsChips Video Editor
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Illustrative Preview
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  Editing Workspace
                </span>
              </div>

              <div className="bg-slate-950 p-5">
                <div className="flex aspect-video flex-col items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-slate-800 to-slate-950">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white">
                    <Play size={24} fill="currentColor" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-white">
                    Video Preview
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Your selected video appears here
                  </p>
                </div>

                <div className="mt-5">
                  <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                    <span>00:42</span>
                    <span>01:18</span>
                  </div>
                  <div className="relative h-3 overflow-hidden rounded-full bg-slate-700">
                    <div className="absolute left-[18%] top-0 h-full w-[38%] rounded-full bg-violet-500" />
                    <div className="absolute left-[18%] top-0 h-full w-1 bg-white" />
                    <div className="absolute left-[56%] top-0 h-full w-1 bg-white" />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      Selected clip
                    </span>
                    <span className="text-xs font-medium text-violet-300">
                      00:36 duration
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-5 p-5">
                <div>
                  <p className="mb-3 text-sm font-semibold text-slate-900">
                    Aspect Ratio
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: "Vertical", ratio: "9:16" },
                      { label: "Square", ratio: "1:1" },
                      { label: "Landscape", ratio: "16:9" },
                    ].map((format, index) => (
                      <div
                        key={format.ratio}
                        className={`rounded-xl border p-3 text-center ${
                          index === 0
                            ? "border-violet-300 bg-violet-50"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <p className="text-sm font-semibold text-slate-800">
                          {format.ratio}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {format.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Duration picker */}
        <div className="mt-16 grid gap-12 md:grid-cols-2 md:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-700">
              Your timeline, your rules
            </span>
            <h3 className="mt-5 text-balance text-2xl font-bold text-slate-900 sm:text-3xl">
              Choose Exactly How Long Your Clips Should Be
            </h3>
            <p className="mt-4 leading-8 text-slate-600">
              Create short clips using preset durations or enter a custom
              duration. You can also manually select the exact beginning and
              ending of each clip.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {durations.map((duration) => (
                <span
                  key={duration}
                  className="rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm font-medium text-violet-700 shadow-sm transition-colors hover:border-violet-300 hover:bg-violet-50"
                >
                  {duration}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between text-sm text-slate-700">
              <span>Clip Duration</span>
              <Clock3 className="h-5 w-5 text-violet-600" />
            </div>
            <div className="mt-6 rounded-xl bg-slate-900 p-5">
              <p className="text-xs text-slate-400">Selected duration</p>
              <p className="mt-2 font-mono text-4xl font-bold text-white">
                00:40
              </p>
              <div className="mt-5 h-2 rounded-full bg-slate-700">
                <div className="h-2 w-2/3 rounded-full bg-gradient-to-r from-violet-400 to-blue-400" />
              </div>
              <div className="mt-4 flex justify-between font-mono text-xs text-slate-400">
                <span>00:00</span>
                <span>00:40</span>
                <span>01:00</span>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Illustrative interface preview.
            </p>
          </div>
        </div>

        {/* Export options */}
        <div className="mt-16">
          <SectionHeading
            eyebrow="Export your content"
            title="Your Clips, Your Export Settings"
            description="Prepare videos for different platforms and content formats."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {exportOptions.map(([title, value]) => (
              <div
                key={title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-violet-300"
              >
                <Check className="h-5 w-5 text-violet-600" />
                <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 11 BEFORE / AFTER ----------------------------- */

function BeforeAfter() {
  const clips = [
    { title: "Key Insight", time: "00:42 – 01:18", number: "01" },
    { title: "Important Moment", time: "02:15 – 02:52", number: "02" },
    { title: "Closing Message", time: "05:30 – 06:12", number: "03" },
  ];

  return (
    <section id="before-after" className="bg-slate-50 px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="From long videos to short clips"
          title="One Long Video. Multiple Meaningful Moments."
          description="ClipsChips helps you discover potential highlights from a long recording, review each suggestion, and turn your favorite moments into short clips."
        />

        <div className="grid items-center gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">
                Original Video
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                Full Recording
              </span>
            </div>

            <div className="mt-5 flex aspect-video flex-col items-center justify-center rounded-xl bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950">
              <Film className="h-14 w-14 text-white/70" />
              <p className="mt-4 text-sm font-medium text-white">
                Your Original Video
              </p>
              <p className="mt-1 text-xs text-white/50">One long recording</p>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">
                  Start With Your Video
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Upload your original recording.
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <Video size={20} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-violet-200 bg-violet-50/40 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">
                Suggested Clips
              </span>
              <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-700">
                AI Assisted
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              {clips.map((clip) => (
                <div
                  key={clip.number}
                  className="min-w-0 rounded-xl border border-violet-100 bg-white p-2 shadow-sm transition-transform duration-200 hover:-translate-y-1 sm:p-3"
                >
                  <div className="flex aspect-[9/16] flex-col items-center justify-center rounded-lg bg-gradient-to-b from-violet-900 via-indigo-950 to-slate-950 p-2 text-center">
                    <Play
                      className="h-6 w-6 text-white/80"
                      fill="currentColor"
                    />
                    <span className="mt-3 text-xs font-semibold text-white">
                      Clip {clip.number}
                    </span>
                    <span className="mt-1 text-[10px] text-white/60">
                      {clip.time}
                    </span>
                  </div>
                  <p className="mt-3 truncate text-xs font-semibold text-slate-800">
                    {clip.title}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Suggested moment
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <h3 className="font-semibold text-slate-900">
                Choose Your Favorite Moments
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Review suggested moments, adjust timestamps, and decide which
                clips you want to create and export.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Sparkles size={22} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">
              AI Finds Suggestions. You Make the Final Choice.
            </h3>
            <p className="mt-1 text-sm leading-7 text-slate-600">
              Every suggested clip is a starting point. You stay in control
              of selection, timing, editing, and the final result.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 12 USE CASES ----------------------------- */

function UseCases() {
  const audiences = [
    {
      icon: Video,
      title: "Content Creators",
      description:
        "Turn long-form videos into shorter content pieces and discover moments worth sharing with your audience.",
    },
    {
      icon: Camera,
      title: "YouTubers & Podcasters",
      description:
        "Find interesting moments from interviews, podcasts, discussions, and long-form recordings.",
    },
    {
      icon: Users,
      title: "Marketing Teams",
      description:
        "Repurpose existing video content into shorter assets for marketing campaigns and brand communication.",
    },
    {
      icon: MessageSquare,
      title: "Coaches & Educators",
      description:
        "Identify useful explanations, lessons, and important insights from recorded sessions.",
    },
    {
      icon: Globe,
      title: "Digital Agencies",
      description:
        "Organize video repurposing workflows and prepare short-form content for different clients.",
    },
    {
      icon: Clapperboard,
      title: "Businesses & Organizations",
      description:
        "Make better use of webinars, presentations, interviews, and internal video recordings.",
    },
  ];

  return (
    <section id="use-cases" className="px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Who Can Use ClipsChips?"
          title="One Platform. Different Content Creators."
          description="Whether you create videos independently or manage content for an organization, ClipsChips helps you discover and prepare more content from your recordings."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {audiences.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-100/40"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition-colors duration-300 group-hover:bg-violet-600 group-hover:text-white">
                <Icon size={24} />
              </div>
              <h3 className="mt-5 font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-violet-100 bg-violet-50/60 px-6 py-8 text-center">
          <h3 className="text-xl font-bold text-slate-900">
            Create More From Every Recording
          </h3>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            From a single creator to a growing content team, ClipsChips
            provides an AI-assisted workflow for discovering, reviewing,
            and preparing short-form video content.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 13 TEAM COLLABORATION ----------------------------- */

function TeamCollaborationSection() {
  const roles = [
    {
      icon: ShieldCheck,
      role: "Organization Administrator",
      badge: "Workspace Control",
      description:
        "Manage the organization workspace, team members, access permissions, and overall workspace settings.",
      responsibilities: [
        "Manage organization members",
        "Assign workspace roles",
        "Control access permissions",
      ],
    },
    {
      icon: Users,
      role: "Manager",
      badge: "Team Management",
      description:
        "Organize team projects, assign video tasks, and coordinate the review and approval workflow.",
      responsibilities: [
        "Create and manage projects",
        "Assign work to employees",
        "Review submitted clips",
      ],
    },
    {
      icon: Video,
      role: "Employee",
      badge: "Content Creation",
      description:
        "Work on assigned videos, review AI-suggested moments, edit clips, and submit work for approval.",
      responsibilities: [
        "Access assigned projects",
        "Create and edit video clips",
        "Submit clips for review",
      ],
    },
  ];

  return (
    <section id="team-collaboration" className="px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700">
            Team Collaboration
          </span>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Bring Your Team Together.{" "}
            <span className="text-violet-600">Create Together.</span>
          </h2>
          <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
            Manage video projects with an organized team workspace.
            Assign responsibilities, review submitted clips, and keep
            everyone connected throughout the content creation process.
          </p>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          {roles.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.role}
                className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-100/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition-colors group-hover:bg-violet-600 group-hover:text-white">
                    <Icon size={24} />
                  </div>
                  <span className="text-xs font-semibold text-slate-400">
                    ROLE 0{index + 1}
                  </span>
                </div>

                <span className="mt-6 inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">
                  {item.badge}
                </span>

                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {item.role}
                </h3>
                <p className="mt-3 min-h-[84px] text-sm leading-7 text-slate-600">
                  {item.description}
                </p>

                <div className="my-6 border-t border-slate-100" />

                <div className="space-y-3">
                  {item.responsibilities.map((responsibility) => (
                    <div
                      key={responsibility}
                      className="flex items-start gap-3"
                    >
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-violet-600"
                      />
                      <span className="text-sm text-slate-600">
                        {responsibility}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 rounded-2xl border border-violet-100 bg-violet-50/60 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
              <MessageSquare size={23} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">
                A More Organized Content Workflow
              </h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                From assigning a video to reviewing and approving its clips,
                team members can work together through clearly defined
                responsibilities and permissions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 14 SECURE WORKSPACE ----------------------------- */

function SecureWorkspaceSection() {
  const securityFeatures = [
    {
      icon: LockKeyhole,
      title: "Private Video Storage",
      description:
        "Keep uploaded videos and generated media private, with access limited to authorized users.",
    },
    {
      icon: Building2,
      title: "Organization Data Isolation",
      description:
        "Keep each organization's workspace data separate from other organizations.",
    },
    {
      icon: ShieldCheck,
      title: "Role-Based Permissions",
      description:
        "Control workspace access according to assigned roles and responsibilities.",
    },
    {
      icon: KeyRound,
      title: "Controlled Media Access",
      description:
        "Use secure access controls when users view, manage, or retrieve workspace media.",
    },
  ];

  return (
    <section id="secure-workspace" className="bg-slate-50 px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700">
              Security & Privacy
            </span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Your Workspace.{" "}
              <span className="text-violet-600">
                Your Data. Your Control.
              </span>
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
              Video projects and workspace information should only be
              accessible to the people who are authorized to use them.
              ClipsChips is designed around private media, controlled
              permissions, and organization-level data separation.
            </p>

            <div className="mt-9 space-y-6">
              {securityFeatures.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                      <Icon size={21} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {feature.title}
                      </h3>
                      <p className="mt-1 text-sm leading-7 text-slate-600">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-5 rounded-3xl bg-violet-100/60 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-violet-100/50 sm:p-8">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    Secure Workspace
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Illustrative Preview
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <ShieldCheck size={21} />
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <Building2 size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Organization Workspace
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Private workspace
                    </p>
                  </div>
                </div>

                <div className="my-5 border-t border-slate-100" />

                <div className="space-y-4">
                  {[
                    {
                      icon: ShieldCheck,
                      title: "Administrator",
                      detail: "Workspace management",
                    },
                    {
                      icon: Users,
                      title: "Manager",
                      detail: "Projects and team coordination",
                    },
                    {
                      icon: Video,
                      title: "Employee",
                      detail: "Assigned video projects",
                    },
                  ].map((member) => {
                    const Icon = member.icon;
                    return (
                      <div
                        key={member.title}
                        className="flex items-center gap-3"
                      >
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                          <Icon size={18} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-900">
                            {member.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {member.detail}
                          </p>
                        </div>
                        <LockKeyhole size={16} className="text-emerald-600" />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-xl bg-violet-50 p-4">
                <LockKeyhole
                  size={20}
                  className="shrink-0 text-violet-600"
                />
                <p className="text-xs leading-6 text-slate-600">
                  Workspace access is intended to follow assigned roles
                  and permissions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 15 SOCIAL MEDIA PUBLISHING ----------------------------- */

function SocialPublishingSection() {
  const publishingFeatures = [
    {
      icon: Link,
      title: "Connect Social Accounts",
      description:
        "Connect supported social media accounts through their authorized integration methods.",
    },
    {
      icon: MessageSquare,
      title: "Customize Post Details",
      description:
        "Prepare captions, descriptions, titles, and hashtags for your selected content.",
    },
    {
      icon: Clock3,
      title: "Schedule Your Content",
      description:
        "Plan publishing dates and times for approved clips using the scheduling workflow.",
    },
    {
      icon: BarChart3,
      title: "Track Publishing Status",
      description:
        "Follow publishing progress and review available post statuses from your workspace.",
    },
  ];

  const platforms = [
    { name: "YouTube", label: "Video Publishing" },
    { name: "Instagram", label: "Short-form Content" },
    { name: "TikTok", label: "Short Videos" },
    { name: "LinkedIn", label: "Professional Content" },
  ];

  return (
    <section id="social-publishing" className="px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700">
              Social Media Publishing
            </span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              From Video Editing to{" "}
              <span className="text-violet-600">Content Publishing</span>
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
              Prepare your clips for social media without losing track of
              your content workflow. ClipsChips is designed to bring
              account connections, post preparation, scheduling, and
              publishing status into one organized workspace.
            </p>

            <div className="mt-9 space-y-6">
              {publishingFeatures.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                      <Icon size={21} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {feature.title}
                      </h3>
                      <p className="mt-1 text-sm leading-7 text-slate-600">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-5 rounded-3xl bg-violet-100/60 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-violet-100/50 sm:p-8">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    Publishing Workspace
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Illustrative Preview
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                  Planned
                </span>
              </div>

              <div className="mt-6">
                <p className="text-sm font-semibold text-slate-900">
                  Supported Platform Examples
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {platforms.map((platform) => (
                    <div
                      key={platform.name}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-800">
                          {platform.name}
                        </span>
                        <Globe size={17} className="text-violet-500" />
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        {platform.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-slate-200 p-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-900">
                    Publishing Schedule
                  </h4>
                  <Clock3 size={18} className="text-violet-600" />
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    {
                      title: "Video Clip 01",
                      date: "Scheduled post",
                      status: "Planned",
                    },
                    {
                      title: "Video Clip 02",
                      date: "Pending review",
                      status: "Review",
                    },
                    {
                      title: "Video Clip 03",
                      date: "Post preparation",
                      status: "Draft",
                    },
                  ].map((post) => (
                    <div
                      key={post.title}
                      className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-800">
                          {post.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {post.date}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-xs text-slate-600">
                        {post.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-5 text-center text-xs leading-5 text-slate-400">
                Concept preview. Actual platforms and publishing
                capabilities will depend on approved API integrations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 16 PRICING ----------------------------- */

function PricingSection() {
  const [yearly, setYearly] = useState(false);

  const plans = [
    {
      name: "Free",
      price: "$0",
      description: "Explore ClipsChips.",
      features: [
        "Limited video uploads",
        "Basic clip creation",
        "720p exports",
        "Basic editing tools",
      ],
      button: "Get Started Free",
    },
    {
      name: "Starter",
      price: "$9",
      description: "For growing content creators.",
      features: [
        "More video uploads",
        "AI clip suggestions",
        "1080p exports",
        "Automatic captions",
      ],
      button: "Choose Starter",
    },
    {
      name: "Pro",
      price: "$19",
      description: "For serious creators.",
      features: [
        "Higher processing limits",
        "Advanced AI features",
        "Multiple clip exports",
        "Priority processing",
      ],
      button: "Choose Pro",
      popular: true,
    },
    {
      name: "Business",
      price: "$49",
      description: "For teams and businesses.",
      features: [
        "Team workflows",
        "Higher usage limits",
        "Business support",
        "Advanced management",
      ],
      button: "Choose Business",
    },
  ];

  return (
    <section id="pricing" className="bg-slate-50 px-5 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Simple & Flexible Pricing"
          title="Choose a Plan That Fits Your Workflow"
          description="Start with the free plan and explore the ClipsChips workflow. Upgrade as your video creation needs grow."
        />

        <div className="mb-12 flex flex-col items-center">
          <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 p-1 text-sm">
            <button
              type="button"
              onClick={() => setYearly(false)}
              aria-pressed={!yearly}
              className={`rounded-full px-5 py-2.5 font-medium transition-all ${
                !yearly
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              aria-pressed={yearly}
              className={`rounded-full px-5 py-2.5 font-medium transition-all ${
                yearly
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Yearly
              <span className="ml-2 rounded-full bg-violet-100 px-2 py-1 text-xs font-semibold text-violet-700">
                Save 2 months
              </span>
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {yearly
              ? "Yearly prices are billed annually."
              : "Monthly billing with no annual commitment."}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const basePrice = Number(plan.price.replace("$", ""));
            const displayPrice =
              plan.name === "Free"
                ? "$0"
                : yearly
                  ? `$${basePrice * 10}`
                  : plan.price;

            return (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1 ${
                  plan.popular
                    ? "border-violet-500 bg-white shadow-xl shadow-violet-500/10 ring-1 ring-violet-500"
                    : "border-slate-200 bg-white shadow-sm hover:border-violet-200 hover:shadow-lg"
                }`}
              >
                {plan.popular && (
                  <span className="absolute right-5 top-5 rounded-full bg-violet-600 px-3 py-1 text-xs font-semibold text-white">
                    Most Popular
                  </span>
                )}

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {plan.name}
                  </h3>
                  <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-600">
                    {plan.description}
                  </p>
                </div>

                <div className="mt-7">
                  <div className="flex items-end gap-1">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                      {displayPrice}
                    </span>
                    {plan.name !== "Free" && (
                      <span className="pb-1 text-sm text-slate-500">
                        / {yearly ? "year" : "month"}
                      </span>
                    )}
                  </div>
                  {plan.name !== "Free" && yearly && (
                    <p className="mt-2 text-xs text-slate-500">
                      Equivalent to ${basePrice}/month
                    </p>
                  )}
                  {plan.name === "Free" && (
                    <p className="mt-2 text-xs text-slate-500">
                      No subscription required
                    </p>
                  )}
                </div>

                <a
                  href="/register"
                  className={`mt-7 block rounded-xl px-4 py-3 text-center text-sm font-semibold transition-all ${
                    plan.popular
                      ? "bg-violet-600 text-white hover:bg-violet-500"
                      : "border border-slate-300 text-slate-900 hover:border-violet-300 hover:bg-violet-50"
                  }`}
                >
                  {plan.button}
                </a>

                <div className="my-7 border-t border-slate-200" />

                <p className="mb-5 text-sm font-semibold text-slate-900">
                  What's included
                </p>

                <ul className="flex-1 space-y-4">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <p className="text-sm text-slate-500">
            Need a plan for your organization?
          </p>
          <p className="mt-2 text-xs leading-6 text-slate-400">
            Illustrative pricing. Final subscription prices, credits,
            usage limits, and included features will be configured
            before launch.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 17 FAQ ----------------------------- */

function FAQSection() {
  const [active, setActive] = useState<number | null>(0);

  const faqs = [
    {
      question: "What is ClipsChips?",
      answer:
        "ClipsChips is an AI-assisted video clipping platform that helps you turn long videos into shorter, engaging clips. You can upload a video, generate or retrieve its transcript, discover interesting moments, and review and edit suggested clips.",
    },
    {
      question: "How can I add a video to ClipsChips?",
      answer:
        "You can upload a video directly from your computer. Local video upload is the primary import method being developed. Importing videos through external links is planned for supported and authorized sources.",
    },
    {
      question: "How does AI find interesting moments?",
      answer:
        "ClipsChips analyzes available transcript data to identify potentially engaging moments and suggests timestamps for clips. These are suggestions only. You can review each moment, adjust its timestamps, and decide which clips to create.",
    },
    {
      question: "Does ClipsChips generate video transcripts?",
      answer:
        "When available through a supported and authorized source, ClipsChips can retrieve existing captions or transcripts. Otherwise, it can use an authorized audio transcription process where supported. Transcript timestamps are used to help identify moments in the original video.",
    },
    {
      question: "Can I edit the clips suggested by AI?",
      answer:
        "Yes. The intended workflow gives you control over suggested clips. You can review and adjust timestamps, customize your clips, and decide which moments should become final videos.",
    },
    {
      question: "Can I create clips for different social media formats?",
      answer:
        "ClipsChips is designed to support different clip formats and aspect ratios for social media content. The available editing and export options will depend on the features released in the platform.",
    },
    {
      question: "Can I use ClipsChips with my team?",
      answer:
        "Team collaboration is part of the planned platform. The proposed workspace includes Organization Administrators, Managers, and Employees, with different responsibilities for managing projects, assigning work, and reviewing clips.",
    },
    {
      question: "Are my videos and projects private?",
      answer:
        "ClipsChips is being designed with private media storage, organization-level data separation, and controlled access in mind. These protections must be implemented and tested before they can be guaranteed for users.",
    },
    {
      question: "Can I publish clips directly to social media?",
      answer:
        "Social media account connections, scheduling, and publishing are planned features. Supported platforms and publishing options will be announced when the integrations are available.",
    },
    {
      question: "Is ClipsChips free to use?",
      answer:
        "The pricing plans currently shown on the website are illustrative. Final subscription prices, usage limits, and plan features will be confirmed before launch.",
    },
    {
      question: "Who can use ClipsChips?",
      answer:
        "ClipsChips is designed for content creators, YouTubers, podcasters, marketing teams, coaches, educators, digital agencies, and businesses that want to create short-form content from longer videos.",
    },
  ];

  return (
    <section id="faq" className="px-5 py-24">
      <div className="mx-auto max-w-3xl">
        <SectionHeading
          eyebrow="Need a little help?"
          title="Frequently Asked Questions"
          description="Find answers about video uploads, AI clip discovery, editing, and the ClipsChips platform."
        />

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = active === index;
            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-xl border bg-white transition-all duration-300 ${
                  isOpen
                    ? "border-violet-300 shadow-sm"
                    : "border-slate-200 hover:border-violet-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActive(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                >
                  <span className="font-medium text-slate-900">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-violet-600 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="border-t border-slate-200 px-5 py-4 text-sm leading-7 text-slate-600">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 18 FINAL CTA ----------------------------- */

function FinalCTA() {
  return (
    <section className="px-5 py-20">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-600 via-violet-700 to-blue-700 px-7 py-20 text-center shadow-xl shadow-violet-600/20 sm:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-blue-300/20 blur-3xl"
        />

        <div className="relative">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur-sm">
            <Sparkles className="h-8 w-8 text-white" />
          </div>

          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-violet-100">
            Your Videos. Your Ideas. Your Clips.
          </span>

          <h2 className="mx-auto mt-6 max-w-3xl text-balance text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Make More From Every Video With ClipsChips
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-violet-100 sm:text-base">
            Upload your videos, discover interesting moments with AI assistance,
            and create short clips with editing control in your hands.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href="/register"
              className="group inline-flex w-full items-center justify-center rounded-xl bg-white px-7 py-4 font-semibold text-violet-700 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-violet-700 sm:w-auto"
            >
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
            <a
              href="#how-it-works"
              className="inline-flex w-full items-center justify-center rounded-xl border border-white/30 bg-white/10 px-7 py-4 font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
            >
              See How It Works
            </a>
          </div>

          <p className="mt-6 text-xs text-violet-200">
            Start with your own video and explore the ClipsChips workflow.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- PAGE ----------------------------- */

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900">
      <Navbar />
      {/* 02 */} <HeroSection />
      {/* 03 */} <SupportedPlatformsSection />
      {/* 04 */} <ProblemSection />
      {/* 05 */} <FeaturesSection />
      {/* 06 */} <HowItWorks />
      {/* 07 */} <PlatformsSection />
      {/* 08 */} <TranscriptSection />
      {/* 09 */} <ClipDiscoverySection />
      {/* 10 */} <SmartEditingSection />
      {/* 11 */} <BeforeAfter />
      {/* 12 */} <UseCases />
      {/* 13 */} <TeamCollaborationSection />
      {/* 14 */} <SecureWorkspaceSection />
      {/* 15 */} <SocialPublishingSection />
      {/* 16 */} <PricingSection />
      {/* 17 */} <FAQSection />
      {/* 18 */} <FinalCTA />
      {/* 19 */} <Footer />
    </main>
  );
}