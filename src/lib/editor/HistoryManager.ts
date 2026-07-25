import { TransformState, HistoryEntry, DEFAULT_TRANSFORM } from "@/types/editor.types";
import { randomUUID } from "crypto";

const MAX_HISTORY = 50;

export class HistoryManager {
  private undoStack: HistoryEntry[] = [];
  private redoStack: HistoryEntry[] = [];

  push(transform: TransformState, action: string): void {
    this.undoStack.push({
      id: crypto.randomUUID(),
      transform: { ...transform },
      timestamp: Date.now(),
      action,
    });

    // Cap the stack
    if (this.undoStack.length > MAX_HISTORY) {
      this.undoStack.shift();
    }

    // Clear redo stack on new action
    this.redoStack = [];
  }

  undo(currentTransform: TransformState): TransformState | null {
    if (this.undoStack.length === 0) return null;

    const entry = this.undoStack.pop()!;
    this.redoStack.push({
      id: crypto.randomUUID(),
      transform: { ...currentTransform },
      timestamp: Date.now(),
      action: `undo_${entry.action}`,
    });

    return entry.transform;
  }

  redo(currentTransform: TransformState): TransformState | null {
    if (this.redoStack.length === 0) return null;

    const entry = this.redoStack.pop()!;
    this.undoStack.push({
      id: crypto.randomUUID(),
      transform: { ...currentTransform },
      timestamp: Date.now(),
      action: `redo_${entry.action}`,
    });

    return entry.transform;
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }

  getUndoCount(): number {
    return this.undoStack.length;
  }

  getRedoCount(): number {
    return this.redoStack.length;
  }
}
