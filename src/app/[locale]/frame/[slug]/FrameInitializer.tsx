"use client";

import { useEffect } from "react";
import { useEditorStore } from "@/store/editorStore";

export function FrameInitializer({ frameId }: { frameId: string }) {
  const { setSelectedFrameId } = useEditorStore();
  
  useEffect(() => {
    setSelectedFrameId(frameId);
  }, [frameId, setSelectedFrameId]);
  
  return null;
}
