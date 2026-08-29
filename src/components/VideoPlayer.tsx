import React, { useState, useEffect } from 'react';
import {
  Play,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Sparkles,
  CheckCircle,
  Search,
  Tv,
  ListVideo,
  Eye,
  Clock,
} from 'lucide-react';
import { Lesson, YouTubeVideoItem } from '../types';

interface VideoPlayerProps {
  lesson: Lesson;
  customApiKey?: string;
  onMarkComplete?: () => void;
  isCompleted?: boolean;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  lesson,
  customApiKey,
  onMarkComplete,
  isCompleted,
}) => {
  const [videoList, setVideoList] = useState<YouTubeVideoItem[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideoItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>(lesson.search_keyword);
  const [isSearchingCustom, setIsSearchingCustom] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // When lesson changes, reset custom search query and resolve videos on-demand
  useEffect(() => {
    setSearchQuery(lesson.search_keyword);
    resolveVideoForQuery(lesson.search_keyword);
  }, [lesson.id, lesson.search_keyword]);

  async function resolveVideoForQuery(queryToSearch: string) {
    setIsLoading(true);
    setFetchError(null);

    try {
      const endpoint = `/api/youtube-search?q=${encodeURIComponent(queryToSearch)}&videoDuration=medium${
        customApiKey ? `&key=${encodeURIComponent(customApiKey)}` : ''
      }`;
      const res = await fetch(endpoint);
      
      if (!res.ok) {
        throw new Error(`Search request returned status ${res.status}`);
      }

      const data = await res.json();

      if (data.items && data.items.length > 0) {
        setVideoList(data.items);
        setSelectedVideo(data.items[0]);
      } else if (data.primaryVideoId) {
        const primary = {
          videoId: data.primaryVideoId,
          title: lesson.title,
          description: lesson.description,
          channelTitle: 'YouTube Tutorial',
          thumbnail: `https://i.ytimg.com/vi/${data.primaryVideoId}/hqdefault.jpg`,
        };
        setVideoList([primary]);
        setSelectedVideo(primary);
      } else {
        setVideoList([]);
        setSelectedVideo(null);
        setFetchError('No direct video embeds returned. You can open YouTube directly below.');
      }
    } catch (err: any) {
      console.warn('Error fetching YouTube tutorial:', err);
      setFetchError('Unable to fetch video tutorials. Please open YouTube or search below.');
    } finally {
      setIsLoading(false);
    }
  }

  const handleCustomSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      resolveVideoForQuery(searchQuery.trim());
    }
  };

  const activeVideoId = selectedVideo?.videoId;
  const directWatchUrl = activeVideoId
    ? `https://www.youtube.com/watch?v=${activeVideoId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`;

  const embedSrc = activeVideoId
    ? `https://www.youtube-nocookie.com/embed/${activeVideoId}?autoplay=0&rel=0&modestbranding=1`
    : null;

  return (
    <div className="space-y-4">
      {/* 16:9 Video Player Container */}
      <div className="relative w-full rounded-2xl overflow-hidden bg-black border border-[#18181b] shadow-2xl aspect-video group">
        {embedSrc ? (
          <iframe
            key={activeVideoId}
            src={embedSrc}
            title={selectedVideo?.title || lesson.title}
            className="absolute inset-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          !isLoading && (
            <div className="absolute inset-0 bg-[#0A0A0C] flex flex-col items-center justify-center p-6 text-center">
              <Tv className="w-12 h-12 text-slate-600 mb-3" />
              <h4 className="text-base font-semibold text-white mb-1">
                Explore Video Tutorials for this Topic
              </h4>
              <p className="text-xs text-slate-400 max-w-md mb-4">
                Click below to open curated high-rated tutorials on YouTube for "{lesson.title}".
              </p>
              <a
                href={directWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shadow-lg shadow-red-600/20 transition-all"
              >
                <span>Search on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )
        )}

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-[#050507]/90 flex flex-col items-center justify-center gap-3 z-10 backdrop-blur-sm">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-300 font-medium">
              Finding best available video for "{lesson.title}"...
            </p>
          </div>
        )}
      </div>

      {/* Video Control & Completion Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#0A0A0C] border border-[#18181b] rounded-xl text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold flex items-center gap-1.5">
            <Tv className="w-3.5 h-3.5" />
            Active Video
          </span>
          <span className="text-slate-400 truncate max-w-[200px] sm:max-w-xs font-medium">
            {selectedVideo?.title || lesson.title}
          </span>
          {selectedVideo?.channelTitle && (
            <span className="hidden md:inline-block text-[11px] text-slate-500">
              • {selectedVideo.channelTitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={directWatchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121216] hover:bg-[#1c1c24] border border-[#27272a] text-slate-300 hover:text-white transition-colors"
          >
            <span>Watch on YouTube</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>

          {onMarkComplete && (
            <button
              onClick={onMarkComplete}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                isCompleted
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-500/20'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{isCompleted ? 'Completed' : 'Mark as Done'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Alternative Available Tutorials (Multi-Video Switcher) */}
      {videoList.length > 1 && (
        <div className="p-4 bg-[#0A0A0C] border border-[#18181b] rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <ListVideo className="w-4 h-4 text-indigo-400" />
              <span>Available Video Tutorials for this Topic ({videoList.length})</span>
            </div>
            <span className="text-[11px] text-slate-400">Click any video to play</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {videoList.map((item, idx) => {
              const isSelected = selectedVideo?.videoId === item.videoId;
              return (
                <button
                  key={item.videoId || idx}
                  onClick={() => setSelectedVideo(item)}
                  className={`flex items-start gap-2.5 p-2.5 rounded-lg text-left transition-all border ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-500/50 shadow-sm shadow-indigo-500/10'
                      : 'bg-[#111116] border-[#222228] hover:bg-[#181820] hover:border-slate-700'
                  }`}
                >
                  <div className="relative w-20 aspect-video rounded overflow-hidden bg-black flex-shrink-0">
                    <img
                      src={item.thumbnail || `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {item.duration && (
                      <span className="absolute bottom-0.5 right-0.5 bg-black/80 text-[9px] text-white px-1 rounded font-mono">
                        {item.duration}
                      </span>
                    )}
                    {isSelected && (
                      <div className="absolute inset-0 bg-indigo-600/40 flex items-center justify-center">
                        <Play className="w-4 h-4 text-white fill-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium line-clamp-2 leading-snug ${isSelected ? 'text-indigo-300 font-semibold' : 'text-slate-200'}`}>
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {item.channelTitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Refine Video Search Bar for This Specific Topic */}
      <div className="p-3 bg-[#0A0A0C] border border-[#18181b] rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <form onSubmit={handleCustomSearchSubmit} className="w-full flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tutorial, educator, or topic concept..."
              className="w-full bg-[#121216] border border-[#27272a] focus:border-indigo-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-3 py-1.5 bg-[#181820] hover:bg-indigo-600 text-slate-200 hover:text-white border border-[#27272a] rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 flex-shrink-0"
          >
            <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Search Tutorials</span>
          </button>
        </form>
      </div>
    </div>
  );
};

