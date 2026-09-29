import Phaser from 'phaser';
import { TextureKeys } from '../art/keys';
import { Depth } from '../game/depth';
import { burstBubbles } from '../ui/effects';

export interface PlayBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

const DISPLAY_SCALE = 0.34;
const MAX_SPEED = 640;
const FOLLOW_GAIN = 4.8;
const KEYBOARD_SPEED = 0.8;

type MoveKeys = {
  up: Phaser.Input.Keyboard.Key[];
  down: Phaser.Input.Keyboard.Key[];
  left: Phaser.Input.Keyboard.Key[];
  right: Phaser.Input.Keyboard.Key[];
};

/**
 * The child's fish.
 *
 * Primary movement is follow-finger: it eases toward the touch point and slows
 * near it, which feels forgiving and never overshoots. WASD/arrows exist only as
 * a development fallback.
 */
export class PlayerFish {
  readonly sprite: Phaser.GameObjects.Image;

  private readonly scene: Phaser.Scene;

  private readonly target = new Phaser.Math.Vector2();

  private readonly velocity = new Phaser.Math.Vector2();

  private readonly keyboard: Phaser.Input.Keyboard.KeyboardPlugin | null;

  private readonly moveKeys: MoveKeys = { up: [], down: [], left: [], right: [] };

  private bounds: PlayBounds;

  private following = false;

  private trailCooldown = 0;

  private wobblePhase = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, bounds: PlayBounds) {
    this.scene = scene;
    this.bounds = bounds;
    this.target.set(x, y);

    this.sprite = scene.add
      .image(x, y, TextureKeys.playerFish)
      .setDepth(Depth.player)
      .setScale(DISPLAY_SCALE);

    this.keyboard = scene.input.keyboard ?? null;
    this.bindKeyboard();
  }

  get x(): number {
    return this.sprite.x;
  }

  get y(): number {
    return this.sprite.y;
  }

  startFollow(x: number, y: number): void {
    this.following = true;
    this.target.set(x, y);
  }

  moveFollow(x: number, y: number): void {
    if (!this.following) {
      return;
    }
    this.target.set(x, y);
  }

  stopFollow(): void {
    this.following = false;
  }

  get isFollowing(): boolean {
    return this.following;
  }

  setBounds(bounds: PlayBounds): void {
    this.bounds = bounds;
    const clamped = this.clampToBounds(this.sprite.x, this.sprite.y);
    this.sprite.setPosition(clamped.x, clamped.y);
    this.target.set(clamped.x, clamped.y);
  }

  update(deltaMs: number, timeMs: number): void {
    const dt = Math.min(deltaMs, 48) / 1000;
    const keyboardVector = this.readKeyboard();

    if (keyboardVector.lengthSq() > 0) {
      const desired = keyboardVector.normalize().scale(MAX_SPEED * KEYBOARD_SPEED);
      const blend = Math.min(1, 12 * dt);
      this.velocity.x = Phaser.Math.Linear(this.velocity.x, desired.x, blend);
      this.velocity.y = Phaser.Math.Linear(this.velocity.y, desired.y, blend);
    } else if (this.following) {
      const dx = this.target.x - this.sprite.x;
      const dy = this.target.y - this.sprite.y;
      const distance = Math.hypot(dx, dy);

      if (distance > 1) {
        const desiredSpeed = Math.min(MAX_SPEED, distance * FOLLOW_GAIN);
        const desiredX = (dx / distance) * desiredSpeed;
        const desiredY = (dy / distance) * desiredSpeed;
        const blend = Math.min(1, 9 * dt);
        this.velocity.x = Phaser.Math.Linear(this.velocity.x, desiredX, blend);
        this.velocity.y = Phaser.Math.Linear(this.velocity.y, desiredY, blend);
      }

      if (distance < 16) {
        this.velocity.scale(Math.pow(0.0009, dt));
      }
    } else {
      this.velocity.scale(Math.pow(0.0012, dt));
      if (this.velocity.lengthSq() < 1) {
        this.velocity.set(0, 0);
      }
    }

    const nextX = this.sprite.x + this.velocity.x * dt;
    const nextY = this.sprite.y + this.velocity.y * dt;
    const clamped = this.clampToBounds(nextX, nextY);
    if (clamped.x !== nextX) {
      this.velocity.x = 0;
    }
    if (clamped.y !== nextY) {
      this.velocity.y = 0;
    }
    this.sprite.setPosition(clamped.x, clamped.y);

    const speed = this.velocity.length();
    if (Math.abs(this.velocity.x) > 6) {
      this.sprite.setFlipX(this.velocity.x < 0);
    }

    const tilt = Phaser.Math.Clamp(this.velocity.y * 0.00055, -0.3, 0.3);
    this.sprite.setRotation(this.sprite.flipX ? -tilt : tilt);

    this.wobblePhase += deltaMs * (0.006 + (Math.min(speed, MAX_SPEED) / MAX_SPEED) * 0.014);
    const wobble = Math.sin(this.wobblePhase) * (speed > 30 ? 0.045 : 0.02);
    this.sprite.setScale(DISPLAY_SCALE * (1 + wobble), DISPLAY_SCALE * (1 - wobble));

    this.emitTrail(deltaMs, speed, timeMs);
  }

  destroy(): void {
    for (const keys of Object.values(this.moveKeys)) {
      for (const key of keys) {
        this.keyboard?.removeKey(key);
      }
    }
    this.moveKeys.up = [];
    this.moveKeys.down = [];
    this.moveKeys.left = [];
    this.moveKeys.right = [];
    this.sprite.destroy();
  }

  private emitTrail(deltaMs: number, speed: number, _timeMs: number): void {
    this.trailCooldown -= deltaMs;
    if (speed < 150 || this.trailCooldown > 0) {
      return;
    }
    this.trailCooldown = 280;
    const behind = this.sprite.flipX ? 1 : -1;
    burstBubbles(
      this.scene,
      this.sprite.x + behind * this.sprite.displayWidth * 0.4,
      this.sprite.y + this.sprite.displayHeight * 0.1,
      1,
      { spread: 10, duration: 1100, depth: Depth.effects }
    );
  }

  private clampToBounds(x: number, y: number): { x: number; y: number } {
    const marginX = this.sprite.displayWidth * 0.4;
    const marginY = this.sprite.displayHeight * 0.4;
    const minX = this.bounds.x + marginX;
    const maxX = this.bounds.x + this.bounds.width - marginX;
    const minY = this.bounds.y + marginY;
    const maxY = this.bounds.y + this.bounds.height - marginY;

    return {
      x: minX >= maxX ? this.bounds.x + this.bounds.width / 2 : Phaser.Math.Clamp(x, minX, maxX),
      y: minY >= maxY ? this.bounds.y + this.bounds.height / 2 : Phaser.Math.Clamp(y, minY, maxY)
    };
  }

  private readKeyboard(): Phaser.Math.Vector2 {
    const vector = new Phaser.Math.Vector2(0, 0);
    if (this.moveKeys.left.some((key) => key.isDown)) {
      vector.x -= 1;
    }
    if (this.moveKeys.right.some((key) => key.isDown)) {
      vector.x += 1;
    }
    if (this.moveKeys.up.some((key) => key.isDown)) {
      vector.y -= 1;
    }
    if (this.moveKeys.down.some((key) => key.isDown)) {
      vector.y += 1;
    }
    return vector;
  }

  private bindKeyboard(): void {
    if (!this.keyboard) {
      return;
    }

    const cursors = this.keyboard.createCursorKeys();
    this.moveKeys.up.push(cursors.up);
    this.moveKeys.down.push(cursors.down);
    this.moveKeys.left.push(cursors.left);
    this.moveKeys.right.push(cursors.right);

    const wasd = this.keyboard.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
    if (wasd.W) {
      this.moveKeys.up.push(wasd.W);
    }
    if (wasd.S) {
      this.moveKeys.down.push(wasd.S);
    }
    if (wasd.A) {
      this.moveKeys.left.push(wasd.A);
    }
    if (wasd.D) {
      this.moveKeys.right.push(wasd.D);
    }
  }
}
