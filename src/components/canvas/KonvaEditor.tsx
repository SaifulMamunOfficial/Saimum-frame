"use client";


import { useCallback, useEffect, useRef, useState } from "react";
import { useGesture } from "@use-gesture/react";
import { useEditorStore } from "@/store/editorStore";
import { useFrameStore } from "@/store/frameStore";
import { editorEngine } from "@/lib/editor/EditorEngine";
import { imageCache } from "@/lib/editor/ImageCache";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

import { Stage, Layer, Image as KonvaImage, Circle } from "react-konva";
import "konva/lib/shapes/Image";
import "konva/lib/shapes/Circle";

const CANVAS_SIZE = 500;

interface KonvaEditorProps {
  className?: string;
}

export function KonvaEditor({ className }: KonvaEditorProps) {
  const t = useTranslations("accessibility");
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState(CANVAS_SIZE);
  const [isReady, setIsReady] = useState(false);

  const {
    transform,
    hasImage,
    selectedFrameId,
    showSafeArea,
    setTransform,
    setCanUndo,
    setCanRedo,
    setIsLoading,
    setSelectedFrameId,
    setHasImage,
  } = useEditorStore();

  const [engineState, setEngineState] = useState(editorEngine.getState());

  // Subscribe to engine updates
  useEffect(() => {
    const unsub = editorEngine.subscribe((state) => {
      setEngineState(state);
      setTransform(state.transform);
      setCanUndo(state.canUndo);
      setCanRedo(state.canRedo);
      setIsLoading(state.isLoading);
      setHasImage(state.userImage !== null);
    });
    return unsub;
  }, [setTransform, setCanUndo, setCanRedo, setIsLoading, setHasImage]);

  // Load selected frame into engine
  const { frames } = useFrameStore();
  useEffect(() => {
    if (!selectedFrameId && frames.length > 0) {
      setSelectedFrameId(frames[0].id);
    }
  }, [frames, selectedFrameId, setSelectedFrameId]);

  useEffect(() => {
    if (selectedFrameId && frames.length > 0) {
      const selectedFrame = frames.find((f) => f.id === selectedFrameId);
      if (selectedFrame?.currentVersion?.imageUrl) {
        editorEngine.switchFrame(selectedFrame.currentVersion.imageUrl);
      }
    }
  }, [selectedFrameId, frames]);

  // Responsive canvas size
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      const size = Math.min(entry.contentRect.width, entry.contentRect.height);
      setContainerSize(size || CANVAS_SIZE);
      editorEngine.setCanvasSize(CANVAS_SIZE); // Keep engine internal size fixed at 500
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    setIsReady(true);
    return () => observer.disconnect();
  }, []);

  // Gesture handling with @use-gesture/react
  useGesture(
    {
      onDrag: ({ delta: [dx, dy], last }) => {
        if (last) return;
        editorEngine.pan(dx * (CANVAS_SIZE / containerSize), dy * (CANVAS_SIZE / containerSize));
      },
      onPinch: ({ offset: [scale], memo }) => {
        if (!memo) return scale;
        const delta = scale - memo;
        editorEngine.zoom(delta * 0.01);
        return scale;
      },
      onWheel: ({ delta: [, dy] }) => {
        editorEngine.zoom(-dy * 0.001);
      },
    },
    {
      target: containerRef,
      eventOptions: { passive: false },
      drag: { from: () => [engineState.transform.x, engineState.transform.y] },
    }
  );

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!hasImage) return;
      const STEP = 5;

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          editorEngine.pan(-STEP, 0);
          break;
        case "ArrowRight":
          e.preventDefault();
          editorEngine.pan(STEP, 0);
          break;
        case "ArrowUp":
          e.preventDefault();
          editorEngine.pan(0, -STEP);
          break;
        case "ArrowDown":
          e.preventDefault();
          editorEngine.pan(0, STEP);
          break;
        case "+":
        case "=":
          editorEngine.zoom(0.05);
          break;
        case "-":
          editorEngine.zoom(-0.05);
          break;
        case "r":
        case "R":
          editorEngine.rotate(e.shiftKey ? -15 : 15);
          break;
        case "f":
        case "F":
          editorEngine.flipH();
          break;
        case "z":
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            editorEngine.undo();
          }
          break;
        case "y":
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            editorEngine.redo();
          }
          break;
        case "Z":
          if ((e.ctrlKey || e.metaKey) && e.shiftKey) {
            e.preventDefault();
            editorEngine.redo();
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [hasImage]);

  const scale = containerSize / CANVAS_SIZE;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative select-none overflow-hidden rounded-2xl",
        "bg-checkerboard",
        className
      )}
      style={{ width: "100%", aspectRatio: "1/1", touchAction: "none" }}
      role="application"
      aria-label={t("canvas_label")}
      aria-description={t("canvas_description")}
      tabIndex={0}
    >
      {/* Upload placeholder */}
      {!hasImage && (
        <label className="absolute inset-0 flex items-center justify-center cursor-pointer hover:bg-muted/10 transition-colors z-20">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                editorEngine.loadUserImage(file);
                useEditorStore.getState().setUserImageUrl(URL.createObjectURL(file));
              }
            }}
          />
          <div className="flex flex-col items-center gap-3 text-muted-foreground/50 hover:text-primary transition-colors">
            <div className="h-24 w-24 rounded-full border-2 border-dashed border-current flex items-center justify-center bg-background/50 backdrop-blur-sm">
              <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <p className="text-sm font-medium">Upload your photo</p>
          </div>
        </label>
      )}

      {/* Loading overlay */}
      {engineState.isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/50 backdrop-blur-sm">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      )}

      {/* Konva Canvas */}
      {isReady && (
        <Stage width={containerSize} height={containerSize} scaleX={scale} scaleY={scale}>
          <Layer>
            {/* User image */}
            {engineState.userImage && (
              <KonvaImage
                image={engineState.userImage}
                x={CANVAS_SIZE / 2 + engineState.transform.x}
                y={CANVAS_SIZE / 2 + engineState.transform.y}
                offsetX={engineState.userImage.width / 2}
                offsetY={engineState.userImage.height / 2}
                scaleX={engineState.transform.scaleX * (engineState.transform.flipH ? -1 : 1)}
                scaleY={engineState.transform.scaleY * (engineState.transform.flipV ? -1 : 1)}
                rotation={engineState.transform.rotation}
                listening={false}
              />
            )}

            {/* Frame overlay */}
            {engineState.frameImage && (
              <KonvaImage
                image={engineState.frameImage}
                x={0}
                y={0}
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                listening={false}
              />
            )}

            {/* Safe area circle overlay */}
            {showSafeArea && hasImage && (
              <Circle
                x={CANVAS_SIZE / 2}
                y={CANVAS_SIZE / 2}
                radius={CANVAS_SIZE * 0.48}
                stroke="rgba(255,255,255,0.6)"
                strokeWidth={1}
                dash={[6, 4]}
                listening={false}
                fill="transparent"
              />
            )}
          </Layer>
        </Stage>
      )}
    </div>
  );
}
