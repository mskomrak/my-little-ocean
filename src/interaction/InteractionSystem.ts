import { findTargetAt, type InteractionTarget } from './findTarget';

export type { InteractionTarget };

/**
 * Anything the child can touch directly. Animals, bubbles, reveals and activity
 * starters all implement this, so input code never needs to know object types.
 */
export interface Interactable {
  readonly interactionId: string;
  getInteractionTarget(): InteractionTarget | null;
  interact(): void;
}

/**
 * Registry of currently touchable objects for one scene.
 *
 * Hit testing is re-evaluated on every tap and never locks input, which keeps
 * rapid repeated taps and touches during animations safe.
 */
export class InteractionSystem {
  private readonly interactables = new Set<Interactable>();

  add(interactable: Interactable): void {
    this.interactables.add(interactable);
  }

  remove(interactable: Interactable): void {
    this.interactables.delete(interactable);
  }

  clear(): void {
    this.interactables.clear();
  }

  get size(): number {
    return this.interactables.size;
  }

  findTargetAt(x: number, y: number): Interactable | null {
    const entries: Array<{ target: InteractionTarget; interactable: Interactable }> = [];

    for (const interactable of this.interactables) {
      const target = interactable.getInteractionTarget();
      if (target) {
        entries.push({ target, interactable });
      }
    }

    const match = findTargetAt(
      entries.map((entry) => entry.target),
      x,
      y
    );
    if (!match) {
      return null;
    }

    return entries.find((entry) => entry.target.id === match.id)?.interactable ?? null;
  }

  /** Find and trigger in one step; returns the object that reacted, if any. */
  interactAt(x: number, y: number): Interactable | null {
    const target = this.findTargetAt(x, y);
    target?.interact();
    return target;
  }
}
