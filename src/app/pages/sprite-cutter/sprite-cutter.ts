import { Component, ElementRef, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface SpriteCell {
  name: string;
  // Base grid rect on the source image — this is what the overlay renders and never
  // moves on fine-tune; adjX/adjY/adjS/adjP only change what gets *sampled* into the
  // preview/export for this cell, matching the original tool's behaviour.
  x: number;
  y: number;
  w: number;
  h: number;
  adjX: number;
  adjY: number;
  adjS: number; // per-cell extra scale, multiplies the global cell scale
  adjP: number; // crop/pad border (px), shrinks the sample rect from all sides
  forceW?: number; // auto-trim override — sampled/rendered size ignores grid math
  forceH?: number;
  previewUrl?: string;
}

// Mirrors com.ilustris.sagai.features.saga.chat.data.model.EmotionalTone exactly —
// the old preset list here had drifted from the real enum (Curiosity/Courage/Peace/...),
// which would have produced a Remote Config JSON with keys MascotEmotionService could
// never match against a real EmotionalTone value.
const EMOTIONAL_TONES = [
  'NEUTRAL', 'CALM', 'CURIOUS', 'HOPEFUL',
  'DETERMINED', 'EMPATHETIC', 'JOYFUL', 'CONCERNED',
  'ANXIOUS', 'FRUSTRATED', 'ANGRY', 'SAD',
  'MELANCHOLIC', 'CYNICAL',
];

@Component({
  selector: 'app-sprite-cutter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="cutter-layout">
      <!-- Sidebar -->
      <aside class="tool-sidebar glass-card">
        <div class="section">
          <h3>Grid Config</h3>
          <div class="grid-inputs">
            <div class="input-group">
              <label>Cols</label>
              <input type="number" min="1" max="20" [(ngModel)]="cols" (change)="updateGrid()">
            </div>
            <div class="input-group">
              <label>Rows</label>
              <input type="number" min="1" max="20" [(ngModel)]="rows" (change)="updateGrid()">
            </div>
          </div>
          <div class="grid-inputs">
            <div class="input-group">
              <label>X Off</label>
              <input type="number" [(ngModel)]="offsetX" (change)="updateGrid()">
            </div>
            <div class="input-group">
              <label>Y Off</label>
              <input type="number" [(ngModel)]="offsetY" (change)="updateGrid()">
            </div>
          </div>
          <div class="range-group">
            <label>Cell Scale: {{cellScale()}}</label>
            <input type="range" min="0.5" max="1.0" step="0.01" [ngModel]="cellScale()" (input)="onScaleChange($event)">
          </div>
          <button class="btn btn-secondary btn-full" (click)="autoTrim()" [disabled]="!imageLoaded()">
            ✨ Auto-Trim Content (Poster)
          </button>
          <div class="grid-inputs" style="margin-top: 8px;">
            <div class="input-group">
              <label>Target W (opt.)</label>
              <input type="number" min="0" [(ngModel)]="smartCropW" placeholder="auto">
            </div>
            <div class="input-group">
              <label>Target H (opt.)</label>
              <input type="number" min="0" [(ngModel)]="smartCropH" placeholder="auto">
            </div>
          </div>
          <button class="btn btn-secondary btn-full" (click)="smartCropAll()" [disabled]="!imageLoaded()" style="margin-top: 6px;">
            🎯 Smart Crop All Cells
          </button>
          <p class="hint">Auto-Trim collapses everything into one 1×1 illustration. Smart Crop keeps the current grid but content-detects each cell individually and centers them all in one shared, uniform size — for sheets where each pose isn't pixel-aligned to the grid. Leave Target W/H empty to size that box from the largest detected pose, or set both (e.g. 500×500) to pin it yourself.</p>
        </div>

        <div class="section">
          <h3>Naming Preset</h3>
          <select [(ngModel)]="preset" (change)="applyPreset()">
            <option value="emotional_tone">EmotionalTone (Sagas)</option>
            <option value="numbered">Numbered (0, 1, 2, ...)</option>
            <option value="poster">Poster / Portrait (1x1)</option>
            <option value="custom">Custom</option>
          </select>
          <p class="hint">
            @if (preset === 'emotional_tone') {
              Auto-fills the 14 real EmotionalTone enum values. Cells beyond 14 get numbered names.
            } @else if (preset === 'poster') {
              Locks grid to 1x1 — pair with Auto-Trim for a clean single illustration.
            } @else {
              Name cells manually below.
            }
          </p>
        </div>

        <div class="section">
          <h3>Prefix (optional)</h3>
          <input type="text" [(ngModel)]="prefix" placeholder="e.g. fantasy_ or default_">
        </div>

        <div class="section">
          <div class="toggle-row">
            <span class="toggle-label">🟢 Chroma Key (BG Removal)</span>
            <label class="switch">
              <input type="checkbox" [ngModel]="chromaEnabled()" (change)="toggleChroma($event)">
              <span class="switch-track"></span>
            </label>
          </div>
          @if (chromaEnabled()) {
            <div class="chroma-controls">
              <div class="input-row">
                <label>BG Color</label>
                <input type="color" [ngModel]="chromaColor()" (input)="onChromaColorChange($event)">
                <span class="hint-inline">Click canvas to pick</span>
              </div>
              <div class="range-group">
                <label>Tolerance: {{chromaTolerance()}}</label>
                <input type="range" min="5" max="150" [ngModel]="chromaTolerance()" (input)="onChromaTolerance($event)">
              </div>
              <div class="range-group">
                <label>Edge Softness: {{chromaSoftness()}}</label>
                <input type="range" min="0" max="40" [ngModel]="chromaSoftness()" (input)="onChromaSoftness($event)">
              </div>
              <div class="range-group">
                <label>Spill Removal: {{chromaSpill()}}</label>
                <input type="range" min="0" max="100" [ngModel]="chromaSpill()" (input)="onChromaSpill($event)">
              </div>
              <div class="divider"></div>
              <div class="range-group">
                <label>Outline Thickness: {{outlineThickness()}}</label>
                <input type="range" min="0" max="12" [ngModel]="outlineThickness()" (input)="onOutlineThickness($event)">
              </div>
              <div class="input-row">
                <label>Outline Color</label>
                <input type="color" [ngModel]="outlineColor()" (input)="onOutlineColor($event)">
              </div>
              <button class="btn btn-secondary btn-full" (click)="togglePreview()">
                {{ chromaPreviewActive() ? '🔄 Show Original' : '👁️ Preview Removal' }}
              </button>
            </div>
          }
        </div>

        @if (selectedCellIndex(); as idx) {
          <div class="section fine-tune glass-card">
            <div class="fine-tune-header">
              <h3>🛠️ Fine Tuning: #{{idx}}</h3>
              <span class="close-x" (click)="deselectCell()">×</span>
            </div>
            <div class="range-group">
              <label>X Offset: {{cells()[idx].adjX}}</label>
              <input type="range" min="-100" max="100" [ngModel]="cells()[idx].adjX" (input)="liveAdj(idx, 'adjX', $event)">
            </div>
            <div class="range-group">
              <label>Y Offset: {{cells()[idx].adjY}}</label>
              <input type="range" min="-100" max="100" [ngModel]="cells()[idx].adjY" (input)="liveAdj(idx, 'adjY', $event)">
            </div>
            <div class="range-group">
              <label>Scale: {{cells()[idx].adjS.toFixed(2)}}</label>
              <input type="range" min="0.5" max="1.5" step="0.01" [ngModel]="cells()[idx].adjS" (input)="liveAdj(idx, 'adjS', $event)">
            </div>
            <div class="range-group">
              <label>Crop Border: {{cells()[idx].adjP}}</label>
              <input type="range" min="0" max="100" [ngModel]="cells()[idx].adjP" (input)="liveAdj(idx, 'adjP', $event)">
            </div>
            <button class="btn btn-secondary btn-full" (click)="resetCellAdj(idx)">🔄 Reset this Cell</button>
          </div>
        }

        <div class="section cell-list-container">
          <h3>Cells ({{cells().length}})</h3>
          <div class="cell-list">
            @for (cell of cells(); track $index) {
              <div class="cell-item" [class.active]="selectedCellIndex() === $index" (click)="selectCell($index)">
                <span class="idx">{{$index}}</span>
                @if (cell.previewUrl) {
                  <img class="cell-thumb" [src]="cell.previewUrl">
                }
                <input type="text" [(ngModel)]="cell.name" placeholder="Name..." (click)="$event.stopPropagation()">
              </div>
            }
          </div>
        </div>

        <div class="section">
          <h3>🎬 Animated WebP</h3>
          <div class="chroma-controls">
            <div class="range-group">
              <label>Frame Delay: {{webpDelay()}}ms</label>
              <input type="range" min="40" max="500" step="10" [ngModel]="webpDelay()" (input)="onWebpDelay($event)">
            </div>
            <div class="toggle-row">
              <span class="toggle-label">🔁 Ping-pong (forward + reverse)</span>
              <label class="switch">
                <input type="checkbox" [ngModel]="webpPingPong()" (change)="onWebpPingPong($event)">
                <span class="switch-track"></span>
              </label>
            </div>
            <p class="hint">
              Uses cells in grid order, with Chroma Key / fine-tuning applied exactly as previewed.
              Ping-pong avoids a hard cut at the loop seam — good for breathing/idle motion.
            </p>
          </div>
          <button class="btn btn-primary btn-full" (click)="exportAnimatedWebp()" [disabled]="!imageLoaded() || webpExporting()">
            🎞️ Generate Animated WebP
          </button>
          @if (webpStatus()) {
            <p class="hint webp-status">{{webpStatus()}}</p>
          }
        </div>

        <div class="divider"></div>

        <button class="btn btn-primary btn-full" (click)="exportAllPngs()" [disabled]="!imageLoaded()">
          📦 Export All PNGs
        </button>
        <button class="btn btn-secondary btn-full" (click)="exportZip()" [disabled]="!imageLoaded()">
          🗜️ Download as ZIP
        </button>
        <button class="btn btn-secondary btn-full" (click)="exportJson()" [disabled]="!imageLoaded()">
          📋 Copy Remote Config JSON
        </button>
      </aside>

      <!-- Main Area -->
      <main class="canvas-area">
        <div class="drop-zone" *ngIf="!imageLoaded()" (click)="fileInput.click()"
             (dragover)="$event.preventDefault(); dragOver = true"
             (dragleave)="dragOver = false"
             (drop)="onDrop($event)"
             [class.drag-over]="dragOver">
          <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/*" style="display: none">
          <span class="icon">🐉</span>
          <p>Drop your sprite sheet here</p>
          <span class="sublabel">or click to browse • PNG, JPG, WebP</span>
        </div>

        <div class="canvas-container" [class.visible]="imageLoaded()" [class.transparency]="chromaPreviewActive()">
          <canvas #mainCanvas (mousedown)="onCanvasMouseDown($event)"></canvas>
          <div class="grid-overlay">
            @for (cell of cells(); track $index) {
              <div class="grid-cell" [class.active]="selectedCellIndex() === $index"
                   [style.left.px]="cell.x"
                   [style.top.px]="cell.y"
                   [style.width.px]="cell.w"
                   [style.height.px]="cell.h"
                   (click)="selectCell($index)">
                <span class="cell-label">{{$index}} · {{cell.name || '?'}}</span>
              </div>
            }
          </div>
        </div>

        @if (imageLoaded()) {
          <div class="status-bar">{{statusText()}}</div>
        }
      </main>
    </div>
  `,
  styles: [`
    .cutter-layout {
      display: grid;
      grid-template-columns: 340px 1fr;
      gap: 2rem;
      height: calc(100vh - 120px);
    }

    .tool-sidebar {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      padding: 1.5rem;
      overflow-y: auto;
    }

    .section h3 {
      font-size: 0.8rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      margin-bottom: 0.75rem;
      letter-spacing: 0.05em;
    }

    .hint {
      font-size: 0.72rem;
      color: var(--text-secondary);
      line-height: 1.5;
      margin-top: 0.5rem;
    }

    .hint-inline {
      font-size: 0.7rem;
      color: var(--text-secondary);
    }

    .webp-status {
      color: var(--primary-color);
    }

    .grid-inputs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }

    .input-group label {
      font-size: 0.7rem;
      color: var(--text-secondary);
      display: block;
      margin-bottom: 0.25rem;
    }

    .input-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }

    .input-row label {
      font-size: 0.75rem;
      color: var(--text-secondary);
      min-width: 70px;
    }

    input[type="number"], input[type="text"], select {
      width: 100%;
      background: var(--surface-lowest);
      border: 1px solid var(--outline);
      color: white;
      padding: 0.5rem;
      border-radius: 4px;
      font-size: 0.85rem;
    }

    input[type="color"] {
      width: 32px;
      height: 32px;
      border: 1px solid var(--outline);
      border-radius: 6px;
      background: transparent;
      cursor: pointer;
      padding: 0;
    }

    .range-group { margin-bottom: 0.5rem; }

    .range-group label {
      font-size: 0.75rem;
      color: var(--primary-color);
      display: block;
      margin-bottom: 0.35rem;
    }

    input[type="range"] {
      width: 100%;
      accent-color: var(--sagas-red);
    }

    .divider {
      height: 1px;
      background: var(--outline);
      margin: 0.75rem 0;
    }

    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }

    .toggle-label {
      font-size: 0.8rem;
      color: white;
    }

    .switch {
      position: relative;
      display: inline-block;
      width: 40px;
      height: 22px;
      cursor: pointer;
      flex-shrink: 0;
    }

    .switch input { opacity: 0; width: 0; height: 0; }

    .switch-track {
      position: absolute;
      inset: 0;
      background: var(--surface-lowest);
      border: 1px solid var(--outline);
      border-radius: 12px;
      transition: all 0.2s;
    }

    .switch-track::after {
      content: '';
      position: absolute;
      top: 2px; left: 2px;
      width: 16px; height: 16px;
      background: var(--text-secondary);
      border-radius: 50%;
      transition: all 0.2s;
    }

    .switch input:checked + .switch-track {
      background: var(--sagas-red);
      border-color: var(--sagas-red);
    }

    .switch input:checked + .switch-track::after {
      transform: translateX(18px);
      background: white;
    }

    .chroma-controls {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 12px;
      background: var(--surface-lowest);
      border: 1px solid var(--outline);
      border-radius: var(--radius-default);
      margin-top: 0.75rem;
    }

    .fine-tune {
      padding: 1rem;
      border: 1px solid var(--sagas-red);
    }

    .fine-tune-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .fine-tune-header h3 { margin: 0; }

    .close-x {
      cursor: pointer;
      font-size: 18px;
      color: var(--text-secondary);
      line-height: 1;
    }
    .close-x:hover { color: white; }

    .cell-list-container {
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      min-height: 120px;
    }

    .cell-list {
      flex-grow: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      max-height: 280px;
      padding-right: 0.5rem;
    }

    .cell-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(255,255,255,0.03);
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      cursor: pointer;
    }

    .cell-item.active {
      background: rgba(139, 38, 53, 0.25);
    }

    .cell-item .idx {
      font-size: 0.7rem;
      color: var(--text-secondary);
      min-width: 18px;
    }

    .cell-thumb {
      width: 24px;
      height: 24px;
      border-radius: 4px;
      object-fit: cover;
      background: var(--surface-lowest);
    }

    .btn-full { width: 100%; }

    .cell-list::-webkit-scrollbar { width: 4px; }
    .cell-list::-webkit-scrollbar-thumb { background: var(--outline); border-radius: 2px; }

    .canvas-area {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      background: var(--surface-low);
      border-radius: var(--radius-default);
      position: relative;
      overflow: auto;
      padding: 1.5rem;
    }

    .drop-zone {
      width: 100%;
      max-width: 700px;
      min-height: 300px;
      border: 2px dashed var(--outline);
      border-radius: var(--radius-default);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      cursor: pointer;
      transition: all 0.3s;
    }

    .drop-zone.drag-over {
      border-color: var(--sagas-red);
      background: rgba(139, 38, 53, 0.05);
    }

    .drop-zone .icon { font-size: 3rem; opacity: 0.6; }
    .drop-zone .sublabel { font-size: 0.75rem; color: var(--text-secondary); }

    .canvas-container {
      position: relative;
      display: none;
      max-width: 100%;
      box-shadow: 0 0 50px rgba(0,0,0,0.5);
      border-radius: 8px;
      overflow: hidden;
    }

    .canvas-container.visible { display: block; }

    .canvas-container canvas {
      display: block;
      max-width: 100%;
      height: auto;
    }

    .canvas-container.transparency {
      background-image:
        linear-gradient(45deg, #1a1a1c 25%, transparent 25%),
        linear-gradient(-45deg, #1a1a1c 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #1a1a1c 75%),
        linear-gradient(-45deg, transparent 75%, #1a1a1c 75%);
      background-size: 20px 20px;
      background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
      background-color: #111;
    }

    .grid-overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .grid-cell {
      position: absolute;
      border: 1px dashed rgba(139, 38, 53, 0.6);
      background: rgba(139, 38, 53, 0.08);
      box-sizing: border-box;
      pointer-events: all;
      cursor: pointer;
    }

    .grid-cell.active {
      background: rgba(139, 38, 53, 0.3);
      border: 2px solid #b33144;
    }

    .cell-label {
      position: absolute;
      top: 0;
      left: 0;
      background: var(--sagas-red);
      color: white;
      font-size: 9px;
      padding: 1px 4px;
      font-weight: bold;
      white-space: nowrap;
    }

    .status-bar {
      font-size: 0.75rem;
      color: var(--text-secondary);
      padding: 0.4rem 1rem;
      background: var(--surface-lowest);
      border-radius: 20px;
    }
  `]
})
export class SpriteCutter {
  @ViewChild('mainCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  protected cols = 4;
  protected rows = 4;
  protected offsetX = 0;
  protected offsetY = 0;
  protected prefix = '';
  protected preset = 'emotional_tone';
  protected dragOver = false;

  protected readonly cellScale = signal(1.0);
  protected readonly imageLoaded = signal(false);
  protected readonly cells = signal<SpriteCell[]>([]);
  protected readonly selectedCellIndex = signal<number | null>(null);
  protected readonly statusText = signal('Ready');

  protected readonly chromaEnabled = signal(false);
  protected readonly chromaColor = signal('#39b54a');
  protected readonly chromaTolerance = signal(70);
  protected readonly chromaSoftness = signal(10);
  protected readonly chromaSpill = signal(50);
  protected readonly outlineThickness = signal(0);
  protected readonly outlineColor = signal('#ffffff');
  protected readonly chromaPreviewActive = signal(false);

  protected readonly webpDelay = signal(120);
  protected readonly webpPingPong = signal(true);
  protected readonly webpExporting = signal(false);
  protected readonly webpStatus = signal('');

  protected smartCropW: number | null = null;
  protected smartCropH: number | null = null;

  private img: HTMLImageElement | null = null;
  private ffmpeg: any = null;
  private ffmpegLoaded = false;

  // ── File handling ────────────────────────────────
  onFileSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) this.loadImage(file);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragOver = false;
    const file = event.dataTransfer?.files?.[0];
    if (file) this.loadImage(file);
  }

  private loadImage(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        this.img = img;
        this.imageLoaded.set(true);
        this.renderCanvas();
        this.updateGrid();
        this.statusText.set(`Loaded: ${img.width}×${img.height}px`);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  private renderCanvas() {
    if (!this.img) return;
    const canvas = this.canvasRef.nativeElement;
    canvas.width = this.img.width;
    canvas.height = this.img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(this.img, 0, 0);
  }

  // ── Grid ──────────────────────────────────────────
  onScaleChange(e: any) {
    this.cellScale.set(parseFloat(e.target.value) || 1.0);
    this.refreshPreviews();
    if (this.chromaPreviewActive()) this.renderPreview();
  }

  updateGrid() {
    if (!this.img) return;
    const cellW = this.img.width / this.cols;
    const cellH = this.img.height / this.rows;

    const previous = this.cells();
    const newCells: SpriteCell[] = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const idx = r * this.cols + c;
        const carry = previous[idx];
        newCells.push({
          name: '',
          x: c * cellW + this.offsetX,
          y: r * cellH + this.offsetY,
          w: cellW,
          h: cellH,
          adjX: carry?.adjX ?? 0,
          adjY: carry?.adjY ?? 0,
          adjS: carry?.adjS ?? 1.0,
          adjP: carry?.adjP ?? 0,
        });
      }
    }
    this.cells.set(newCells);
    this.applyPreset();
    this.statusText.set(`Grid: ${this.cols}×${this.rows} = ${newCells.length} cells`);
  }

  applyPreset() {
    const current = this.cells();
    current.forEach((cell, i) => {
      if (this.preset === 'emotional_tone') {
        cell.name = i < EMOTIONAL_TONES.length ? EMOTIONAL_TONES[i] : `CELL_${i}`;
      } else if (this.preset === 'numbered') {
        cell.name = `${i}`;
      } else if (this.preset === 'poster') {
        cell.name = `mascot_illustration_${i}`;
      } else if (!cell.name) {
        cell.name = `cell_${i}`;
      }
    });
    this.cells.set([...current]);
    this.refreshPreviews();
  }

  // ── Selection & fine-tuning ───────────────────────
  selectCell(index: number) {
    this.selectedCellIndex.set(index);
  }

  deselectCell() {
    this.selectedCellIndex.set(null);
  }

  liveAdj(index: number, key: 'adjX' | 'adjY' | 'adjS' | 'adjP', event: any) {
    const cells = this.cells();
    const value = parseFloat(event.target.value);
    (cells[index] as any)[key] = value;
    this.cells.set([...cells]);
    this.regeneratePreview(index);
    if (this.chromaPreviewActive()) this.renderPreview();
  }

  resetCellAdj(index: number) {
    const cells = this.cells();
    cells[index] = { ...cells[index], adjX: 0, adjY: 0, adjS: 1.0, adjP: 0 };
    this.cells.set([...cells]);
    this.regeneratePreview(index);
    if (this.chromaPreviewActive()) this.renderPreview();
  }

  // ── Auto-Trim ─────────────────────────────────────
  autoTrim() {
    if (!this.img) return;
    this.statusText.set('Scanning content boundaries...');

    const tmp = document.createElement('canvas');
    tmp.width = this.img.width;
    tmp.height = this.img.height;
    const tctx = tmp.getContext('2d')!;
    tctx.drawImage(this.img, 0, 0);
    const imageData = tctx.getImageData(0, 0, tmp.width, tmp.height);
    const data = imageData.data;
    const target = this.hexToRgb(this.chromaColor());
    const tolerance = this.chromaTolerance();

    let minX = this.img.width, maxX = 0, minY = this.img.height, maxY = 0, found = false;
    for (let y = 0; y < this.img.height; y++) {
      for (let x = 0; x < this.img.width; x++) {
        const i = (y * this.img.width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        const dr = r - target.r, dg = g - target.g, db = b - target.b;
        const dist = Math.sqrt(0.299 * dr * dr + 0.587 * dg * dg + 0.114 * db * db);
        if (dist > tolerance && a > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          found = true;
        }
      }
    }

    if (!found) {
      this.statusText.set('Auto-Trim failed: no contrasting content found. Try lowering tolerance.');
      return;
    }

    const padding = 16;
    const cropW = (maxX - minX) + padding * 2;
    const cropH = (maxY - minY) + padding * 2;

    this.cols = 1;
    this.rows = 1;
    this.preset = 'poster';
    this.updateGrid();

    const cells = this.cells();
    cells[0] = {
      ...cells[0],
      adjX: minX - padding,
      adjY: minY - padding,
      adjS: 1.0,
      adjP: 0,
      forceW: cropW,
      forceH: cropH,
    };
    this.cells.set([...cells]);
    this.selectCell(0);
    this.regeneratePreview(0);
    this.statusText.set(`Auto-Trim: detected ${Math.round(cropW)}×${Math.round(cropH)} illustration`);
  }

  /**
   * Content-detects each cell independently (searching a margin beyond its nominal grid
   * box, in case a pose bleeds past its cell or sits off-center) instead of trusting the
   * rigid grid math — then centers every detected illustration inside one shared,
   * uniform box (the largest content size found across all cells) so every exported
   * sprite ends up the same proportion regardless of how differently each pose was
   * drawn within its cell.
   */
  smartCropAll() {
    if (!this.img) return;
    const cells = this.cells();
    if (cells.length === 0) return;

    this.statusText.set('Scanning each cell for content boundaries...');

    const tmp = document.createElement('canvas');
    tmp.width = this.img.width;
    tmp.height = this.img.height;
    const tctx = tmp.getContext('2d')!;
    tctx.drawImage(this.img, 0, 0);
    const imageData = tctx.getImageData(0, 0, tmp.width, tmp.height);
    const data = imageData.data;
    const target = this.hexToRgb(this.chromaColor());
    const tolerance = this.chromaTolerance();

    const marginX = Math.round(cells[0].w * 0.2);
    const marginY = Math.round(cells[0].h * 0.2);

    const results = cells.map((cell) => {
      const searchX0 = Math.max(0, Math.floor(cell.x - marginX));
      const searchY0 = Math.max(0, Math.floor(cell.y - marginY));
      const searchX1 = Math.min(this.img!.width, Math.ceil(cell.x + cell.w + marginX));
      const searchY1 = Math.min(this.img!.height, Math.ceil(cell.y + cell.h + marginY));

      let minX = searchX1, maxX = searchX0, minY = searchY1, maxY = searchY0, found = false;
      for (let y = searchY0; y < searchY1; y++) {
        for (let x = searchX0; x < searchX1; x++) {
          const i = (y * this.img!.width + x) * 4;
          const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
          const dr = r - target.r, dg = g - target.g, db = b - target.b;
          const dist = Math.sqrt(0.299 * dr * dr + 0.587 * dg * dg + 0.114 * db * db);
          if (dist > tolerance && a > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            found = true;
          }
        }
      }
      return { minX, maxX, minY, maxY, found };
    });

    const found = results.filter((r) => r.found);
    if (found.length === 0) {
      this.statusText.set('Smart Crop failed: no contrasting content found in any cell. Try lowering tolerance.');
      return;
    }

    const padding = 12;
    const fixedW = this.smartCropW;
    const fixedH = this.smartCropH;
    const useFixed = !!fixedW && !!fixedH && fixedW > 0 && fixedH > 0;
    const targetW = Math.min(this.img.width, useFixed ? fixedW! : Math.max(...found.map((r) => r.maxX - r.minX)) + padding * 2);
    const targetH = Math.min(this.img.height, useFixed ? fixedH! : Math.max(...found.map((r) => r.maxY - r.minY)) + padding * 2);

    const updated = cells.map((cell, i) => {
      const r = results[i];
      if (!r.found) return cell;
      const centerX = r.minX + (r.maxX - r.minX) / 2;
      const centerY = r.minY + (r.maxY - r.minY) / 2;
      const cropX = Math.max(0, Math.min(this.img!.width - targetW, Math.round(centerX - targetW / 2)));
      const cropY = Math.max(0, Math.min(this.img!.height - targetH, Math.round(centerY - targetH / 2)));
      return {
        ...cell,
        adjX: cropX,
        adjY: cropY,
        adjS: 1.0,
        adjP: 0,
        forceW: Math.round(targetW),
        forceH: Math.round(targetH),
      };
    });

    this.cells.set(updated);
    this.refreshPreviews();
    this.statusText.set(`Smart Crop: ${found.length}/${cells.length} cells cropped to a shared ${Math.round(targetW)}×${Math.round(targetH)}`);
  }

  // ── Chroma key ────────────────────────────────────
  toggleChroma(event: any) {
    this.chromaEnabled.set(event.target.checked);
    if (!this.chromaEnabled() && this.chromaPreviewActive()) {
      this.chromaPreviewActive.set(false);
      this.renderCanvas();
    }
    this.refreshPreviews();
  }

  onChromaColorChange(e: any) { this.chromaColor.set(e.target.value); this.afterChromaChange(); }
  onChromaTolerance(e: any) { this.chromaTolerance.set(parseInt(e.target.value)); this.afterChromaChange(); }
  onChromaSoftness(e: any) { this.chromaSoftness.set(parseInt(e.target.value)); this.afterChromaChange(); }
  onChromaSpill(e: any) { this.chromaSpill.set(parseInt(e.target.value)); this.afterChromaChange(); }
  onOutlineThickness(e: any) { this.outlineThickness.set(parseInt(e.target.value)); this.afterChromaChange(); }
  onOutlineColor(e: any) { this.outlineColor.set(e.target.value); this.afterChromaChange(); }

  private afterChromaChange() {
    this.refreshPreviews();
    if (this.chromaPreviewActive()) this.renderPreview();
  }

  togglePreview() {
    if (this.chromaPreviewActive()) {
      this.chromaPreviewActive.set(false);
      this.renderCanvas();
    } else {
      this.chromaPreviewActive.set(true);
      this.renderPreview();
    }
  }

  private renderPreview() {
    if (!this.img) return;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.cells().forEach((cell) => {
      const cellCanvas = this.getCellCanvas(cell);
      ctx.drawImage(cellCanvas, cell.x, cell.y, cell.w, cell.h);
    });
  }

  onCanvasMouseDown(event: MouseEvent) {
    if (!this.chromaEnabled() || !this.img) return;
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    const ctx = canvas.getContext('2d')!;
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const hex = '#' + ((1 << 24) + (pixel[0] << 16) + (pixel[1] << 8) + pixel[2]).toString(16).slice(1);
    this.chromaColor.set(hex);
    this.afterChromaChange();
  }

  private hexToRgb(hex: string) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b };
  }

  private applyChromaKey(canvas: HTMLCanvasElement): HTMLCanvasElement {
    if (!this.chromaEnabled()) return canvas;
    const ctx = canvas.getContext('2d')!;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const target = this.hexToRgb(this.chromaColor());
    const tolerance = this.chromaTolerance();
    const softness = this.chromaSoftness();
    const spillAmount = this.chromaSpill() / 100;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const dr = r - target.r, dg = g - target.g, db = b - target.b;
      const dist = Math.sqrt(0.299 * dr * dr + 0.587 * dg * dg + 0.114 * db * db);

      if (dist < tolerance) {
        data[i + 3] = 0;
      } else if (dist < tolerance + softness) {
        const alpha = ((dist - tolerance) / softness) * 255;
        data[i + 3] = Math.min(data[i + 3], Math.round(alpha));
        if (spillAmount > 0) {
          const avg = (r + b) / 2;
          if (g > avg) data[i + 1] = g - (g - avg) * spillAmount;
        }
      } else if (spillAmount > 0) {
        const avg = (r + b) / 2;
        if (g > avg) {
          const spillDist = dist - (tolerance + softness);
          if (spillDist < 30) {
            data[i + 1] = g - (g - avg) * spillAmount * (1 - (spillDist / 30));
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    const thickness = this.outlineThickness();
    if (thickness > 0) return this.applyOutline(canvas, thickness, this.outlineColor());
    return canvas;
  }

  private applyOutline(canvas: HTMLCanvasElement, thickness: number, color: string): HTMLCanvasElement {
    const temp = document.createElement('canvas');
    temp.width = canvas.width;
    temp.height = canvas.height;
    const tctx = temp.getContext('2d')!;

    const angleStep = 360 / Math.max(8, thickness * 4);
    tctx.globalCompositeOperation = 'source-over';
    for (let angle = 0; angle < 360; angle += angleStep) {
      const rad = angle * (Math.PI / 180);
      tctx.drawImage(canvas, Math.cos(rad) * thickness, Math.sin(rad) * thickness);
    }

    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = color;
    tctx.fillRect(0, 0, temp.width, temp.height);

    tctx.globalCompositeOperation = 'source-over';
    tctx.drawImage(canvas, 0, 0);

    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(temp, 0, 0);
    return canvas;
  }

  // ── Cell canvas / previews ────────────────────────
  private getCellCanvas(cell: SpriteCell): HTMLCanvasElement {
    const cellW = cell.forceW || cell.w;
    const cellH = cell.forceH || cell.h;

    const canvas = document.createElement('canvas');
    canvas.width = cellW;
    canvas.height = cellH;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const pad = cell.adjP || 0;
    const finalScale = this.cellScale() * (cell.adjS || 1.0);
    const targetW = cellW * finalScale;
    const targetH = cellH * finalScale;
    const dx = (cellW - targetW) / 2;
    const dy = (cellH - targetH) / 2;

    const sx = (cell.forceW ? 0 : cell.x) + cell.adjX + pad;
    const sy = (cell.forceH ? 0 : cell.y) + cell.adjY + pad;
    const sw = cellW - pad * 2;
    const sh = cellH - pad * 2;

    ctx.drawImage(this.img!, sx, sy, sw, sh, dx, dy, targetW, targetH);
    return this.applyChromaKey(canvas);
  }

  private regeneratePreview(index: number) {
    const cells = this.cells();
    const cell = cells[index];
    if (!cell || !this.img) return;
    const cellCanvas = this.getCellCanvas(cell);
    const thumb = document.createElement('canvas');
    thumb.width = 64;
    thumb.height = 64;
    const tctx = thumb.getContext('2d')!;
    tctx.drawImage(cellCanvas, 0, 0, 64, 64);
    cell.previewUrl = thumb.toDataURL('image/png');
    this.cells.set([...cells]);
  }

  private refreshPreviews() {
    this.cells().forEach((_, i) => this.regeneratePreview(i));
  }

  private fileNameFor(cell: SpriteCell): string {
    return `${this.prefix}${cell.name || 'cell'}.png`;
  }

  // ── Static exports ────────────────────────────────
  exportAllPngs() {
    this.cells().forEach((cell) => {
      const canvas = this.getCellCanvas(cell);
      const link = document.createElement('a');
      link.download = this.fileNameFor(cell);
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
    this.statusText.set(`Exported ${this.cells().length} PNGs!`);
  }

  async exportZip() {
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    const folderName = this.prefix ? this.prefix.replace(/_$/, '') : 'sprites';
    const folder = zip.folder(folderName)!;

    this.cells().forEach((cell) => {
      const canvas = this.getCellCanvas(cell);
      const dataUrl = canvas.toDataURL('image/png');
      folder.file(`${cell.name || 'cell'}.png`, dataUrl.split(',')[1], { base64: true });
    });

    this.statusText.set('Creating ZIP...');
    const blob = await zip.generateAsync({ type: 'blob' });
    const link = document.createElement('a');
    link.download = `${folderName}_sprites.zip`;
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
    this.statusText.set(`ZIP with ${this.cells().length} PNGs downloaded!`);
  }

  exportJson() {
    const obj: Record<string, string> = {};
    this.cells().forEach((cell) => {
      const name = cell.name || 'CELL';
      obj[name] = `https://firebasestorage.googleapis.com/YOUR_BUCKET/mascot_emotions/${this.fileNameFor(cell)}`;
    });
    const json = JSON.stringify(obj, null, 2);
    navigator.clipboard.writeText(json).then(() => {
      this.statusText.set('Remote Config JSON copied to clipboard!');
    });
  }

  onWebpDelay(e: any) { this.webpDelay.set(parseInt(e.target.value)); }
  onWebpPingPong(e: any) { this.webpPingPong.set(e.target.checked); }

  // ── Animated WebP export (FFmpeg.wasm) ────────────
  // Single-thread core on purpose — the multi-thread build needs COOP/COEP response
  // headers that Firebase Hosting's default static config won't send, and this job
  // (a dozen tiny frames) doesn't need the speed.
  async exportAnimatedWebp() {
    if (!this.img || this.webpExporting()) return;
    this.webpExporting.set(true);

    try {
      if (!this.ffmpegLoaded) {
        this.webpStatus.set('Downloading FFmpeg core (first time only, ~30MB)...');
        const { FFmpeg } = await import('@ffmpeg/ffmpeg');
        const { toBlobURL } = await import('@ffmpeg/util');
        this.ffmpeg = new FFmpeg();
        this.ffmpeg.on('log', ({ message }: any) => console.debug('[ffmpeg]', message));

        const coreBase = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm';
        await this.ffmpeg.load({
          coreURL: await toBlobURL(`${coreBase}/ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await toBlobURL(`${coreBase}/ffmpeg-core.wasm`, 'application/wasm'),
        });
        this.ffmpegLoaded = true;
      }

      this.webpStatus.set('Preparing frames...');
      const cells = this.cells();
      const total = cells.length;
      const pingPong = this.webpPingPong();

      let order: number[] = [];
      for (let i = 0; i < total; i++) order.push(i);
      if (pingPong && total > 2) {
        for (let i = total - 2; i > 0; i--) order.push(i);
      }

      for (let f = 0; f < order.length; f++) {
        const canvas = this.getCellCanvas(cells[order[f]]);
        const blob: Blob = await new Promise((resolve) => canvas.toBlob((b) => resolve(b!), 'image/png'));
        const buf = new Uint8Array(await blob.arrayBuffer());
        await this.ffmpeg.writeFile(`frame${f}.png`, buf);
      }

      this.webpStatus.set(`Encoding ${order.length} frames into animated WebP...`);
      const delayMs = this.webpDelay();
      const fps = (1000 / delayMs).toFixed(3);
      await this.ffmpeg.exec([
        '-framerate', fps,
        '-i', 'frame%d.png',
        '-loop', '0',
        '-lossless', '1',
        '-qscale', '100',
        '-an',
        'output.webp',
      ]);

      const data = await this.ffmpeg.readFile('output.webp');
      const outBlob = new Blob([data.buffer], { type: 'image/webp' });
      const link = document.createElement('a');
      link.download = `${this.prefix || 'mascot_'}animated.webp`;
      link.href = URL.createObjectURL(outBlob);
      link.click();
      URL.revokeObjectURL(link.href);

      for (let f = 0; f < order.length; f++) {
        await this.ffmpeg.deleteFile(`frame${f}.png`);
      }
      await this.ffmpeg.deleteFile('output.webp');

      this.webpStatus.set('');
      this.statusText.set(`Animated WebP exported! (${order.length} frames, ${delayMs}ms each, lossless)`);
    } catch (err) {
      console.error(err);
      this.webpStatus.set('');
      this.statusText.set('WebP export failed — check browser console for details.');
    } finally {
      this.webpExporting.set(false);
    }
  }
}
