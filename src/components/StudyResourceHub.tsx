import React, { useState, useEffect } from 'react';
import {
  Youtube,
  BookOpen,
  GraduationCap,
  Terminal,
  ExternalLink,
  Sparkles,
  RefreshCw,
  Award,
  Star,
  CheckCircle2,
  FileText,
  Search,
  Globe,
  Layers,
  Zap,
  Info,
} from 'lucide-react';
import { Lesson, ResourceCategory, StudyResourceItem, TopicResourcesResult } from '../types';
import { VideoPlayer } from './VideoPlayer';

interface StudyResourceHubProps {
  lesson: Lesson;
  targetRole?: string;
  level?: string;
  youtubeApiKey?: string;
  isCompleted: boolean;
  onToggleComplete: () => void;
}

export const StudyResourceHub: React.FC<StudyResourceHubProps> = ({
  lesson,
  targetRole = 'Software Engineer',
  level = 'Beginner',
  youtubeApiKey,
  isCompleted,
  onToggleComplete,
}) => {
  const [activeTab, setActiveTab] = useState<ResourceCategory>('video');
  const [resourceData, setResourceData] = useState<TopicResourcesResult | null>(null);
  const [isLoadingResources, setIsLoadingResources] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch topic resources on-demand when lesson changes
  useEffect(() => {
    let isMounted = true;

    async function fetchResources() {
      setIsLoadingResources(true);
      setError(null);

      try {
        const res = await fetch('/api/topic-resources', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic: lesson.title,
            role: targetRole,
            level: level,
          }),
        });

        if (!res.ok) {
          throw new Error('Failed to fetch study resources');
        }

        const data: TopicResourcesResult = await res.json();
        if (isMounted) {
          setResourceData(data);
        }
      } catch (err: any) {
        console.warn('Error loading topic resources:', err);
        if (isMounted) {
          setError('Unable to fetch live resources at this time.');
        }
      } finally {
        if (isMounted) {
          setIsLoadingResources(false);
        }
      }
    }

    fetchResources();

    return () => {
      isMounted = false;
    };
  }, [lesson.id, lesson.title, targetRole, level]);

  const handleRefreshLiveSearch = async () => {
    setIsLoadingResources(true);
    setError(null);
    try {
      const res = await fetch('/api/topic-resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: lesson.title,
          role: targetRole,
          level: level,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setResourceData(data);
      }
    } catch (err) {
      console.warn('Refresh error:', err);
    } finally {
      setIsLoadingResources(false);
    }
  };

  const tabs: Array<{
    id: ResourceCategory;
    label: string;
    icon: React.ElementType;
    badgeCount?: number;
    description: string;
  }> = [
    {
      id: 'video',
      label: 'YouTube Videos',
      icon: Youtube,
      description: 'Stream selected tutorials and alternative creators',
    },
    {
      id: 'documentation',
      label: 'Official Docs & Cheatsheets',
      icon: BookOpen,
      badgeCount: resourceData?.documentation?.length,
      description: 'Verified language specs, MDN, manuals, and quick references',
    },
    {
      id: 'course',
      label: 'Certificate Courses',
      icon: GraduationCap,
      badgeCount: resourceData?.courses?.length,
      description: 'Coursera, Udemy, Google Cloud Academy, edX certifications',
    },
    {
      id: 'interactive',
      label: 'Interactive Labs',
      icon: Terminal,
      badgeCount: resourceData?.interactiveLabs?.length,
      description: 'Google Colab sandboxes, Kaggle notebooks, LeetCode, GitHub',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Slide Resource Category Switcher */}
      <div className="bg-[#0A0A0C] border border-[#18181b] p-1.5 rounded-2xl flex flex-wrap items-center gap-1.5 shadow-xl">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all select-none border ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                  : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200 hover:bg-[#121216]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span className="truncate">{tab.label}</span>
              {typeof tab.badgeCount === 'number' && tab.badgeCount > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#181820] text-slate-400 border border-[#27272a]'
                  }`}
                >
                  {tab.badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Mode Subtitle & Live Grounding Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
        <div className="flex items-center gap-2 text-slate-400">
          <span className="font-medium text-slate-300">
            {tabs.find((t) => t.id === activeTab)?.description}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {resourceData?.isLiveGrounded && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-medium">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span>Gemini Live Search Grounded</span>
            </span>
          )}
          {activeTab !== 'video' && (
            <button
              onClick={handleRefreshLiveSearch}
              disabled={isLoadingResources}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0A0A0C] hover:bg-[#121216] border border-[#18181b] text-slate-400 hover:text-slate-200 text-[11px] font-medium transition-all"
              title="Re-run live web search for this topic"
            >
              <RefreshCw className={`w-3 h-3 ${isLoadingResources ? 'animate-spin' : ''}`} />
              <span>Refresh Resources</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="transition-all">
        {/* 1. YouTube Video Tab */}
        {activeTab === 'video' && (
          <VideoPlayer
            lesson={lesson}
            customApiKey={youtubeApiKey}
            isCompleted={isCompleted}
            onMarkComplete={onToggleComplete}
          />
        )}

        {/* 2. Official Documentation & Cheatsheets Tab */}
        {activeTab === 'documentation' && (
          <div className="space-y-3">
            {isLoadingResources ? (
              <div className="p-12 bg-[#0A0A0C] border border-[#18181b] rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-slate-300 font-medium">
                  Gathering official documentation, API guides, and cheat sheets for "{lesson.title}"...
                </p>
              </div>
            ) : resourceData && resourceData.documentation.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {resourceData.documentation.map((doc, idx) => (
                  <div
                    key={doc.id || idx}
                    className="bg-[#0A0A0C] border border-[#18181b] hover:border-indigo-500/40 rounded-2xl p-5 flex flex-col justify-between space-y-3 transition-all hover:bg-[#0D0D11] group shadow-lg"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[11px] font-semibold">
                          {doc.platform}
                        </span>
                        {doc.badge && (
                          <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 text-[10px] font-medium border border-indigo-500/20">
                            {doc.badge}
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
                        {doc.title}
                      </h4>

                      <p className="text-xs text-slate-400 leading-relaxed">
                        {doc.description}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-[#18181b] text-xs">
                      <span className="text-emerald-400 font-medium text-[11px]">
                        {doc.freeOrPaid || 'Free'}
                      </span>

                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all"
                      >
                        <span>Open Document</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 bg-[#0A0A0C] border border-[#18181b] rounded-2xl text-center space-y-3">
                <BookOpen className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  Click below to open official search results for this topic.
                </p>
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(
                    lesson.title + ' documentation tutorial'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                >
                  <span>Search Official Docs</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        )}

        {/* 3. Certificate Courses Tab */}
        {activeTab === 'course' && (
          <div className="space-y-3">
            {isLoadingResources ? (
              <div className="p-12 bg-[#0A0A0C] border border-[#18181b] rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-slate-300 font-medium">
                  Finding certified courses and academy programs (Coursera, Udemy, Google Skills Boost, edX)...
                </p>
              </div>
            ) : resourceData && resourceData.courses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {resourceData.courses.map((course, idx) => (
                  <div
                    key={course.id || idx}
                    className="bg-[#0A0A0C] border border-[#18181b] hover:border-purple-500/40 rounded-2xl p-5 flex flex-col justify-between space-y-3 transition-all hover:bg-[#0D0D11] group shadow-lg"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[11px] font-semibold flex items-center gap-1">
                          <GraduationCap className="w-3.5 h-3.5" />
                          {course.platform}
                        </span>
                        {course.rating && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 text-[11px] font-bold border border-amber-500/20 flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {course.rating}
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                        {course.title}
                      </h4>

                      <p className="text-xs text-slate-400 leading-relaxed">
                        {course.description}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-[#18181b] text-xs">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#181820] text-slate-300 text-[10px] font-mono border border-[#27272a]">
                          {course.freeOrPaid}
                        </span>
                        {course.badge && (
                          <span className="text-[11px] text-purple-400 font-medium">
                            {course.badge}
                          </span>
                        )}
                      </div>

                      <a
                        href={course.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md shadow-purple-600/20 transition-all"
                      >
                        <span>View Course</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 bg-[#0A0A0C] border border-[#18181b] rounded-2xl text-center space-y-3">
                <GraduationCap className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  Search Coursera, Udemy, or Google Academy for certified courses.
                </p>
                <a
                  href={`https://www.coursera.org/search?query=${encodeURIComponent(lesson.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold"
                >
                  <span>Search on Coursera</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        )}

        {/* 4. Interactive Practice & Labs Tab */}
        {activeTab === 'interactive' && (
          <div className="space-y-3">
            {isLoadingResources ? (
              <div className="p-12 bg-[#0A0A0C] border border-[#18181b] rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-slate-300 font-medium">
                  Setting up interactive sandboxes, Google Colab notebooks, and practice repositories...
                </p>
              </div>
            ) : resourceData && resourceData.interactiveLabs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {resourceData.interactiveLabs.map((lab, idx) => (
                  <div
                    key={lab.id || idx}
                    className="bg-[#0A0A0C] border border-[#18181b] hover:border-emerald-500/40 rounded-2xl p-5 flex flex-col justify-between space-y-3 transition-all hover:bg-[#0D0D11] group shadow-lg"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold flex items-center gap-1">
                          <Terminal className="w-3.5 h-3.5" />
                          {lab.platform}
                        </span>
                        {lab.badge && (
                          <span className="px-2 py-0.5 rounded-md bg-[#181820] text-slate-400 text-[10px] font-mono border border-[#27272a]">
                            {lab.badge}
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                        {lab.title}
                      </h4>

                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lab.description}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-[#18181b] text-xs">
                      <span className="text-emerald-400 font-medium text-[11px]">
                        {lab.freeOrPaid || 'Free'}
                      </span>

                      <a
                        href={lab.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition-all"
                      >
                        <span>Launch Sandbox</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 bg-[#0A0A0C] border border-[#18181b] rounded-2xl text-center space-y-3">
                <Terminal className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  Open Google Colab or Kaggle to practice this topic interactively.
                </p>
                <a
                  href="https://colab.research.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                >
                  <span>Launch Google Colab</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
