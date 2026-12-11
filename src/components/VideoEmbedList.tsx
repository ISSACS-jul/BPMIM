import React from "react";
import { VideoEmbed } from "../types/quiz";
import {
  InteractiveVideoCard,
  formatSeconds,
  parseTimeInput,
} from "./video/InteractiveVideoCard";

export { formatSeconds, parseTimeInput };

interface VideoEmbedListProps {
  videos?: VideoEmbed[];
  compact?: boolean;
}

export const VideoEmbedList: React.FC<VideoEmbedListProps> = ({ videos, compact = false }) => {
  if (!videos || videos.length === 0) return null;

  return (
    <div className={`space-y-2.5 ${compact ? "my-2" : "my-3"}`}>
      {videos.map((v) => (
        <InteractiveVideoCard key={v.id} video={v} compact={compact} />
      ))}
    </div>
  );
};
