import { Component, ElementRef, OnDestroy, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RemoteConfigService } from '../../services/remote-config.service';
import { GenreConfigService } from '../../services/genre-config.service';
import { FontPreviewService } from '../../services/font-preview.service';
import { ShaderParamsConfig } from '../../models/genre-visual-config';

interface Layout {
  coverLeft: number;
  coverTop: number;
  coverSide: number;
  discCenterX: number;
  discCenterY: number;
  discRadius: number;
}

interface FilterPreset {
  grayscale?: number;
  sepia?: number;
  hueRotateDeg?: number;
  saturate?: number;
  contrast?: number;
  brightness?: number;
}

@Component({
  selector: 'app-vinyl-cover-studio',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="studio-container">
      <header class="page-header">
        <h1>Vinyl Cover Studio 💿</h1>
        <p>Album-cover mockup with a peeking, spinning vinyl disc — pick a genre, drop scene art, customize, export.</p>
      </header>

      <div class="layout">
        <div class="controls glass-card">
          <div class="field">
            <label>Export size</label>
            <select [value]="exportPreset()" (change)="onExportPreset($any($event.target).value)">
              <option *ngFor="let key of exportPresetKeys" [value]="key">{{ EXPORT_PRESETS[key].label }}</option>
            </select>
          </div>

          <div class="field">
            <label>Genre</label>
            <select (change)="onGenreChange($any($event.target).value)">
              <option value="" [selected]="!selectedGenreId()" disabled>Select a genre…</option>
              <option
                *ngFor="let g of genreOptions()"
                [value]="g.id"
                [selected]="g.id === selectedGenreId()"
              >{{ g.rcName }}</option>
            </select>
          </div>

          <img
            *ngIf="referenceImageUrl()"
            class="reference-thumb"
            [src]="referenceImageUrl()"
            alt="Genre reference art"
          />

          <div class="field">
            <label>Title</label>
            <input
              type="text"
              placeholder="SAGA TITLE"
              [value]="title()"
              (input)="onTitleInput($any($event.target).value)"
              maxlength="40"
            />
          </div>

          <div class="field">
            <label>Volume</label>
            <input
              type="number"
              min="1"
              max="99"
              [value]="volume()"
              (input)="onVolumeInput($any($event.target).value)"
            />
          </div>

          <div class="field">
            <label>Scene image</label>
            <div
              class="drop-zone"
              (click)="fileInput.click()"
              (dragover)="$event.preventDefault(); dragOver = true"
              (dragleave)="dragOver = false"
              (drop)="onDrop($event)"
              [class.drag-over]="dragOver"
            >
              <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/*" style="display:none" />
              <span class="icon">🖼️</span>
              <span>{{ sceneImageLoaded() ? 'Replace scene art' : 'Drop scene art here' }}</span>
            </div>
            <span class="field-hint" *ngIf="selectedBundle()?.visual?.shaderParams">
              Genre color grading applied automatically (brightness/contrast/vignette/grain/tint).
            </span>
          </div>

          <ng-container *ngIf="sceneImageLoaded()">
            <div class="field">
              <label>Image zoom <span class="val">{{ sceneZoom() }}%</span></label>
              <input type="range" min="100" max="250" step="5" [value]="sceneZoom()" (input)="onSceneZoom($any($event.target).value)" />
            </div>
            <div class="field-row">
              <div class="field">
                <label>Image X</label>
                <input type="range" min="-100" max="100" step="5" [value]="sceneOffsetX()" (input)="onSceneOffsetX($any($event.target).value)" />
              </div>
              <div class="field">
                <label>Image Y</label>
                <input type="range" min="-100" max="100" step="5" [value]="sceneOffsetY()" (input)="onSceneOffsetY($any($event.target).value)" />
              </div>
            </div>
            <div class="field">
              <label>Filter</label>
              <div class="chip-row">
                <button
                  *ngFor="let f of filterOptions"
                  type="button"
                  class="chip"
                  [class.active]="sceneFilter() === f.id"
                  (click)="onSceneFilter(f.id)"
                >{{ f.label }}</button>
              </div>
            </div>
          </ng-container>

          <div class="divider"></div>
          <div class="section-label">Cover</div>

          <div class="field-row">
            <div class="field">
              <label>Background</label>
              <input type="color" [value]="backgroundColor()" (input)="onBackgroundColor($any($event.target).value)" />
            </div>
            <div class="field">
              <label>Sleeve</label>
              <input type="color" [value]="sleeveColor()" (input)="onSleeveColor($any($event.target).value)" />
            </div>
          </div>

          <div class="section-label">Text shadow</div>

          <label class="checkbox-field">
            <input type="checkbox" [checked]="shadowEnabled()" (change)="toggleShadow()" />
            Enable shadow (applies to title + subtitle)
          </label>

          <ng-container *ngIf="shadowEnabled()">
            <div class="field-row">
              <div class="field">
                <label>Color</label>
                <input type="color" [value]="shadowColor()" (input)="onShadowColor($any($event.target).value)" />
              </div>
              <div class="field">
                <label>Opacity <span class="val">{{ shadowOpacity() }}%</span></label>
                <input type="range" min="0" max="100" step="5" [value]="shadowOpacity()" (input)="onShadowOpacity($any($event.target).value)" />
              </div>
            </div>
            <div class="field">
              <label>Blur radius <span class="val">{{ shadowBlur() }}px</span></label>
              <input type="range" min="0" max="60" step="2" [value]="shadowBlur()" (input)="onShadowBlur($any($event.target).value)" />
            </div>
            <div class="field-row">
              <div class="field">
                <label>Offset X</label>
                <input type="range" min="-40" max="40" step="2" [value]="shadowOffsetX()" (input)="onShadowOffsetX($any($event.target).value)" />
              </div>
              <div class="field">
                <label>Offset Y</label>
                <input type="range" min="-40" max="40" step="2" [value]="shadowOffsetY()" (input)="onShadowOffsetY($any($event.target).value)" />
              </div>
            </div>
          </ng-container>

          <div class="section-label">Disc</div>

          <div class="field">
            <label>Disc style</label>
            <select [value]="discStyle()" (change)="onDiscStyle($any($event.target).value)">
              <option value="themed">Themed (custom color)</option>
              <option value="black">Classic black</option>
              <option value="white">White</option>
            </select>
          </div>
          <div class="field" *ngIf="discStyle() === 'themed'">
            <label>Disc color</label>
            <input type="color" [value]="discColor()" (input)="onDiscColor($any($event.target).value)" />
          </div>
          <div class="field">
            <label>Disc size <span class="val">{{ discScale() }}x</span></label>
            <input type="range" min="0.6" max="1.4" step="0.05" [value]="discScale()" (input)="onDiscScale($any($event.target).value)" />
          </div>
          <div class="field-row">
            <div class="field">
              <label>Disc X</label>
              <input type="range" min="-300" max="300" step="5" [value]="discOffsetX()" (input)="onDiscOffsetX($any($event.target).value)" />
            </div>
            <div class="field">
              <label>Disc Y</label>
              <input type="range" min="-300" max="300" step="5" [value]="discOffsetY()" (input)="onDiscOffsetY($any($event.target).value)" />
            </div>
          </div>

          <div class="section-label">Title</div>

          <div class="field-row">
            <div class="field">
              <label>Color</label>
              <input type="color" [value]="titleColor()" (input)="onTitleColor($any($event.target).value)" />
            </div>
            <div class="field" *ngIf="titleGradientEnabled()">
              <label>Gradient to</label>
              <input type="color" [value]="titleGradientColor()" (input)="onTitleGradientColor($any($event.target).value)" />
            </div>
          </div>
          <div class="field-row">
            <label class="checkbox-field">
              <input type="checkbox" [checked]="titleGradientEnabled()" (change)="toggleTitleGradient()" />
              Use gradient
            </label>
            <label class="checkbox-field">
              <input type="checkbox" [checked]="titleBold()" (change)="toggleTitleBold()" />
              Bold
            </label>
            <label class="checkbox-field">
              <input type="checkbox" [checked]="titleItalic()" (change)="toggleTitleItalic()" />
              Italic
            </label>
          </div>
          <button class="link-btn" *ngIf="selectedGenreId()" (click)="useGenrePalette()">Use genre palette as gradient</button>
          <div class="field">
            <label>Size <span class="val">{{ titleSize() }}x</span></label>
            <input type="range" min="0.5" max="2" step="0.05" [value]="titleSize()" (input)="onTitleSize($any($event.target).value)" />
          </div>
          <div class="field">
            <label>Max lines <span class="val">{{ titleMaxLines() }}</span></label>
            <input type="range" min="1" max="3" step="1" [value]="titleMaxLines()" (input)="onTitleMaxLines($any($event.target).value)" />
          </div>
          <div class="field-row">
            <div class="field">
              <label>Title X</label>
              <input type="range" min="-200" max="200" step="5" [value]="titleOffsetX()" (input)="onTitleOffsetX($any($event.target).value)" />
            </div>
            <div class="field">
              <label>Title Y</label>
              <input type="range" min="-200" max="200" step="5" [value]="titleOffsetY()" (input)="onTitleOffsetY($any($event.target).value)" />
            </div>
          </div>

          <div class="section-label">Subtitle</div>

          <div class="field-row">
            <div class="field">
              <label>Color</label>
              <input type="color" [value]="subtitleColor()" (input)="onSubtitleColor($any($event.target).value)" />
            </div>
            <label class="checkbox-field">
              <input type="checkbox" [checked]="subtitleBold()" (change)="toggleSubtitleBold()" />
              Bold
            </label>
            <label class="checkbox-field">
              <input type="checkbox" [checked]="subtitleItalic()" (change)="toggleSubtitleItalic()" />
              Italic
            </label>
          </div>
          <label class="checkbox-field">
            <input type="checkbox" [checked]="subtitleRoman()" (change)="toggleSubtitleRoman()" />
            Roman numerals (VOL. IV instead of VOL. 04)
          </label>
          <div class="field">
            <label>Size <span class="val">{{ subtitleSize() }}x</span></label>
            <input type="range" min="0.5" max="2" step="0.05" [value]="subtitleSize()" (input)="onSubtitleSize($any($event.target).value)" />
          </div>
          <div class="field-row">
            <div class="field">
              <label>Subtitle X</label>
              <input type="range" min="-200" max="200" step="5" [value]="subtitleOffsetX()" (input)="onSubtitleOffsetX($any($event.target).value)" />
            </div>
            <div class="field">
              <label>Subtitle Y</label>
              <input type="range" min="-200" max="200" step="5" [value]="subtitleOffsetY()" (input)="onSubtitleOffsetY($any($event.target).value)" />
            </div>
          </div>

          <div class="divider"></div>
          <div class="section-label">Timeline</div>

          <div class="field">
            <label>Disc rotation speed <span class="val">{{ animDuration() }}s / spin</span></label>
            <input
              type="range"
              min="2"
              max="8"
              step="0.5"
              [value]="animDuration()"
              (input)="onAnimDuration($any($event.target).value)"
            />
          </div>

          <div class="field">
            <label>Frame rate <span class="val">{{ animFps() }}fps</span></label>
            <input
              type="range"
              min="12"
              max="30"
              step="1"
              [value]="animFps()"
              (input)="onAnimFps($any($event.target).value)"
            />
          </div>

          <button class="btn btn-secondary" (click)="togglePreviewSpin()" [disabled]="!selectedGenreId()">
            {{ previewSpinning() ? '⏸ Stop preview spin' : '▶ Preview spin' }}
          </button>

          <div class="divider"></div>

          <div class="field">
            <label>Audio track (optional)</label>
            <div class="drop-zone audio-drop" (click)="audioInput.click()">
              <input type="file" #audioInput (change)="onAudioSelected($event)" accept="audio/*" style="display:none" />
              <span class="icon">🎵</span>
              <span>{{ audioFile() ? audioFile()!.name : 'Add a track to drive the video length' }}</span>
            </div>
            <div class="audio-meta" *ngIf="audioFile()">
              <span>{{ formatSeconds(audioDuration()) }}s track{{ audioDuration() > 30 ? ' — clip will be trimmed to 30s' : '' }}</span>
              <button class="link-btn" (click)="clearAudio()">Remove</button>
            </div>
          </div>

          <div class="divider"></div>

          <button class="btn btn-primary" (click)="exportPng()" [disabled]="!selectedGenreId()">
            Download PNG
          </button>

          <button
            class="btn btn-primary"
            (click)="exportSpinAnimation()"
            [disabled]="!selectedGenreId() || animExporting() || videoExporting()"
          >
            {{ animExporting() ? (animStatus() || 'Exporting…') : '💿 Export spinning WebP (loop)' }}
          </button>

          <button
            class="btn btn-primary"
            (click)="exportSpinVideo()"
            [disabled]="!selectedGenreId() || !audioFile() || animExporting() || videoExporting()"
          >
            {{ videoExporting() ? (videoStatus() || 'Exporting…') : '🎬 Export video with audio (MP4)' }}
          </button>

          <button class="btn btn-secondary" *ngIf="animExporting() || videoExporting()" (click)="cancelExport()">
            ✕ Cancel export
          </button>
        </div>

        <div class="preview-pane">
          <div class="disc-frame" [style.aspect-ratio]="canvasWidth() + ' / ' + canvasHeight()">
            <canvas #discCanvas width="1080" height="1080" class="disc-canvas"></canvas>
          </div>
          <p class="hint" *ngIf="!selectedGenreId()">Pick a genre to start the mockup.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .studio-container {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .page-header h1 {
      font-size: 2.5rem;
      color: var(--primary-color);
      margin-bottom: 0.5rem;
    }

    .page-header p {
      color: var(--text-secondary);
    }

    .layout {
      display: flex;
      gap: 2rem;
      align-items: flex-start;
      flex-wrap: wrap;
    }

    .controls {
      width: 340px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      max-height: calc(100vh - 8rem);
      overflow-y: auto;
    }

    .section-label {
      font-size: 0.7rem;
      font-weight: 800;
      color: var(--primary-color);
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      flex: 1;
      min-width: 0;
    }

    .field-row {
      display: flex;
      gap: 0.75rem;
    }

    .field label {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      display: flex;
      justify-content: space-between;
    }

    .field .val {
      color: var(--primary-color);
      font-weight: bold;
      text-transform: none;
      letter-spacing: normal;
    }

    .field-hint {
      font-size: 0.7rem;
      color: var(--text-secondary);
      opacity: 0.8;
    }

    .checkbox-field {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      color: var(--text-secondary);
      cursor: pointer;
      white-space: nowrap;
    }

    .chip-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }

    .chip {
      padding: 0.35rem 0.65rem;
      border-radius: 999px;
      border: 1px solid var(--outline);
      background: rgba(0, 0, 0, 0.35);
      color: var(--text-secondary);
      font-size: 0.7rem;
      cursor: pointer;
      transition: all 0.2s;
    }

    .chip:hover {
      border-color: var(--sagas-red);
    }

    .chip.active {
      background: var(--sagas-red);
      border-color: var(--sagas-red);
      color: #fff;
    }

    select,
    input[type="text"],
    input[type="number"] {
      width: 100%;
      padding: 0.6rem 0.75rem;
      background: rgba(0, 0, 0, 0.35);
      border: 1px solid var(--outline);
      border-radius: var(--radius-default);
      color: var(--text-primary);
      font-size: 0.85rem;
      font-family: var(--font-body);
    }

    input[type="color"] {
      width: 100%;
      height: 34px;
      padding: 2px;
      background: rgba(0, 0, 0, 0.35);
      border: 1px solid var(--outline);
      border-radius: var(--radius-default);
      cursor: pointer;
    }

    select:focus,
    input:focus {
      outline: none;
      border-color: var(--sagas-red);
    }

    input[type="range"] {
      width: 100%;
      accent-color: var(--sagas-red);
    }

    .reference-thumb {
      width: 100%;
      aspect-ratio: 1;
      object-fit: cover;
      border-radius: var(--radius-default);
      border: 1px solid var(--outline-ghost);
      opacity: 0.85;
    }

    .drop-zone {
      width: 100%;
      height: 110px;
      border: 2px dashed var(--outline);
      border-radius: var(--radius-default);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: var(--surface-low);
      cursor: pointer;
      transition: all 0.3s;
      gap: 0.5rem;
      text-align: center;
      font-size: 0.8rem;
      color: var(--text-secondary);
      padding: 0 0.5rem;
    }

    .drop-zone.drag-over {
      border-color: var(--sagas-red);
      background: rgba(139, 38, 53, 0.05);
    }

    .drop-zone .icon {
      font-size: 1.75rem;
      opacity: 0.6;
    }

    .audio-drop {
      height: 80px;
    }

    .audio-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.75rem;
      color: var(--text-secondary);
    }

    .link-btn {
      background: none;
      border: none;
      color: var(--sagas-red);
      cursor: pointer;
      font-size: 0.75rem;
      text-decoration: underline;
      padding: 0;
    }

    .divider {
      height: 1px;
      background: var(--outline-ghost);
    }

    .btn {
      width: 100%;
      padding: 0.75rem 1rem;
      border-radius: var(--radius-default);
      border: 1px solid var(--outline);
      background: var(--surface-low);
      color: var(--text-primary);
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 0.85rem;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn:hover:not(:disabled) {
      border-color: var(--sagas-red);
    }

    .btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .btn-primary {
      background: var(--sagas-red);
      border-color: var(--sagas-red);
      color: #fff;
    }

    .btn-primary:hover:not(:disabled) {
      filter: brightness(1.1);
    }

    .preview-pane {
      flex: 1;
      min-width: 320px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      position: sticky;
      top: 1rem;
    }

    .disc-frame {
      width: 100%;
      max-width: 560px;
      aspect-ratio: 1;
      background-image:
        linear-gradient(45deg, #1a1a1c 25%, transparent 25%),
        linear-gradient(-45deg, #1a1a1c 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #1a1a1c 75%),
        linear-gradient(-45deg, transparent 75%, #1a1a1c 75%);
      background-size: 20px 20px;
      background-color: #111;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .disc-canvas {
      max-width: 100%;
      max-height: 100%;
    }

    .hint {
      color: var(--text-secondary);
      font-size: 0.85rem;
    }
  `],
})
export class VinylCoverStudio implements OnInit, OnDestroy {
  @ViewChild('discCanvas', { static: true }) discCanvasRef!: ElementRef<HTMLCanvasElement>;

  /** Max dimension used when rendering animation frames — keeps single-threaded WASM encoding fast regardless of preset. */
  private readonly EXPORT_FRAME_MAX = 800;
  private readonly MAX_VIDEO_SECONDS = 30;

  protected readonly EXPORT_PRESETS: Record<string, { label: string; width: number; height: number }> = {
    square: { label: 'Square — IG post / general', width: 1080, height: 1080 },
    vertical: { label: 'Vertical 9:16 — Reels / TikTok / Shorts', width: 1080, height: 1920 },
    horizontal: { label: 'Horizontal 16:9 — YouTube thumbnail', width: 1280, height: 720 },
  };
  protected readonly exportPresetKeys = Object.keys(this.EXPORT_PRESETS) as Array<'square' | 'vertical' | 'horizontal'>;
  protected exportPreset = signal<'square' | 'vertical' | 'horizontal'>('square');
  protected canvasWidth = computed(() => this.EXPORT_PRESETS[this.exportPreset()].width);
  protected canvasHeight = computed(() => this.EXPORT_PRESETS[this.exportPreset()].height);

  private remoteConfigService = inject(RemoteConfigService);
  protected genreConfigService = inject(GenreConfigService);
  private fontPreview = inject(FontPreviewService);

  protected selectedGenreId = signal<string | null>(null);
  protected title = signal('');
  protected volume = signal(1);
  protected dragOver = false;
  protected sceneImageLoaded = signal(false);

  protected sceneZoom = signal(100);
  protected sceneOffsetX = signal(0);
  protected sceneOffsetY = signal(0);
  protected sceneFilter = signal('none');

  protected readonly filterOptions = [
    { id: 'none', label: 'None' },
    { id: 'bw', label: 'B&W' },
    { id: 'sepia', label: 'Sepia' },
    { id: 'vivid', label: 'Vivid' },
    { id: 'cool', label: 'Cool' },
    { id: 'warm', label: 'Warm' },
    { id: 'fade', label: 'Fade' },
    { id: 'noir', label: 'Noir' },
  ];

  private readonly FILTER_PRESET_CONFIGS: Record<string, FilterPreset> = {
    none: {},
    bw: { grayscale: 1 },
    sepia: { sepia: 0.7 },
    vivid: { saturate: 1.6, contrast: 1.1 },
    cool: { saturate: 1.1, hueRotateDeg: -12, brightness: 1.02 },
    warm: { saturate: 1.1, hueRotateDeg: 12, brightness: 1.03 },
    fade: { saturate: 0.75, brightness: 1.08, contrast: 0.92 },
    noir: { grayscale: 1, contrast: 1.3, brightness: 0.95 },
  };

  protected backgroundColor = signal('#0b0b0d');
  protected sleeveColor = signal('#f2ede4');
  protected discColor = signal('#8B2635');

  protected shadowEnabled = signal(false);
  protected shadowColor = signal('#000000');
  protected shadowOpacity = signal(60);
  protected shadowBlur = signal(10);
  protected shadowOffsetX = signal(0);
  protected shadowOffsetY = signal(6);

  protected discStyle = signal<'themed' | 'black' | 'white'>('themed');
  protected discScale = signal(1);
  protected discOffsetX = signal(0);
  protected discOffsetY = signal(0);

  protected titleColor = signal('#ffffff');
  protected titleGradientEnabled = signal(false);
  protected titleGradientColor = signal('#ff4d6d');
  protected titleBold = signal(false);
  protected titleItalic = signal(false);
  protected titleSize = signal(1);
  protected titleMaxLines = signal(1);
  protected titleOffsetX = signal(0);
  protected titleOffsetY = signal(0);

  protected subtitleColor = signal('#ffffff');
  protected subtitleBold = signal(false);
  protected subtitleItalic = signal(false);
  protected subtitleRoman = signal(false);
  protected subtitleSize = signal(1);
  protected subtitleOffsetX = signal(0);
  protected subtitleOffsetY = signal(0);

  protected headerFontFamily = signal('');
  protected bodyFontFamily = signal('');

  protected previewSpinning = signal(false);
  protected animDuration = signal(4);
  protected animFps = signal(20);
  protected animExporting = signal(false);
  protected animStatus = signal('');

  protected audioFile = signal<File | null>(null);
  protected audioDuration = signal(0);
  protected videoExporting = signal(false);
  protected videoStatus = signal('');

  private sceneImage: HTMLImageElement | null = null;
  private processedScene: HTMLCanvasElement | null = null;
  private audioObjectUrl: string | null = null;
  private ffmpeg: any = null;
  private ffmpegLoaded = false;
  private exportCancelled = false;
  private spinRafId: number | null = null;
  private spinStartTs = 0;

  genreOptions = computed(() => Object.values(this.genreConfigService.genres()));

  selectedBundle = computed(() => {
    const id = this.selectedGenreId();
    return id ? this.genreConfigService.getGenreBundle(id) : null;
  });

  referenceImageUrl = computed(() => {
    const bundle = this.selectedBundle();
    return bundle ? this.genreConfigService.resolveImageUrl(bundle) : '';
  });

  async ngOnInit() {
    await Promise.all([
      this.remoteConfigService.ensureActivated(true),
      this.genreConfigService.syncGenreConfigs(),
    ]);
    const first = Object.keys(this.genreConfigService.genres())[0];
    if (first) {
      await this.onGenreChange(first);
    } else {
      this.render();
    }
  }

  ngOnDestroy() {
    if (this.audioObjectUrl) URL.revokeObjectURL(this.audioObjectUrl);
    if (this.spinRafId) cancelAnimationFrame(this.spinRafId);
  }

  async onGenreChange(id: string) {
    this.selectedGenreId.set(id || null);
    this.headerFontFamily.set('');
    this.bodyFontFamily.set('');

    const bundle = this.selectedBundle();
    const primary = bundle?.visual?.primaryColor?.trim();
    if (primary) this.discColor.set(primary);

    this.processSceneImage();
    this.render();

    if (bundle?.visual) {
      const preview = await this.fontPreview.loadGenreFonts(
        bundle.id,
        bundle.visual.headerFontUrl,
        bundle.visual.bodyFontUrl
      );
      if (preview.header.status === 'loaded') this.headerFontFamily.set(preview.header.family);
      if (preview.body.status === 'loaded') this.bodyFontFamily.set(preview.body.family);
      this.render();
    }
  }

  onExportPreset(value: 'square' | 'vertical' | 'horizontal') {
    this.exportPreset.set(value);
    this.render();
  }

  onTitleInput(value: string) {
    this.title.set(value);
    this.render();
  }

  onVolumeInput(value: string) {
    const n = parseInt(value, 10);
    this.volume.set(Number.isFinite(n) && n > 0 ? n : 1);
    this.render();
  }

  onFileSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) this.loadSceneImage(file);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragOver = false;
    const file = event.dataTransfer?.files?.[0];
    if (file) this.loadSceneImage(file);
  }

  private loadSceneImage(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        this.sceneImage = img;
        this.sceneImageLoaded.set(true);
        this.processSceneImage();
        this.render();
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  onSceneZoom(value: string) {
    this.sceneZoom.set(parseFloat(value));
    this.processSceneImage();
    this.render();
  }

  onSceneOffsetX(value: string) {
    this.sceneOffsetX.set(parseFloat(value));
    this.processSceneImage();
    this.render();
  }

  onSceneOffsetY(value: string) {
    this.sceneOffsetY.set(parseFloat(value));
    this.processSceneImage();
    this.render();
  }

  onSceneFilter(id: string) {
    this.sceneFilter.set(id);
    this.processSceneImage();
    this.render();
  }

  onBackgroundColor(value: string) {
    this.backgroundColor.set(value);
    this.render();
  }

  onSleeveColor(value: string) {
    this.sleeveColor.set(value);
    this.render();
  }

  toggleShadow() {
    this.shadowEnabled.update((v) => !v);
    this.render();
  }

  onShadowColor(value: string) {
    this.shadowColor.set(value);
    this.render();
  }

  onShadowOpacity(value: string) {
    this.shadowOpacity.set(parseFloat(value));
    this.render();
  }

  onShadowBlur(value: string) {
    this.shadowBlur.set(parseFloat(value));
    this.render();
  }

  onShadowOffsetX(value: string) {
    this.shadowOffsetX.set(parseFloat(value));
    this.render();
  }

  onShadowOffsetY(value: string) {
    this.shadowOffsetY.set(parseFloat(value));
    this.render();
  }

  onDiscStyle(value: 'themed' | 'black' | 'white') {
    this.discStyle.set(value);
    this.render();
  }

  onDiscColor(value: string) {
    this.discColor.set(value);
    this.render();
  }

  onDiscScale(value: string) {
    this.discScale.set(parseFloat(value));
    this.render();
  }

  onDiscOffsetX(value: string) {
    this.discOffsetX.set(parseFloat(value));
    this.render();
  }

  onDiscOffsetY(value: string) {
    this.discOffsetY.set(parseFloat(value));
    this.render();
  }

  onTitleColor(value: string) {
    this.titleColor.set(value);
    this.render();
  }

  onTitleGradientColor(value: string) {
    this.titleGradientColor.set(value);
    this.render();
  }

  toggleTitleGradient() {
    this.titleGradientEnabled.update((v) => !v);
    this.render();
  }

  toggleTitleBold() {
    this.titleBold.update((v) => !v);
    this.render();
  }

  toggleSubtitleBold() {
    this.subtitleBold.update((v) => !v);
    this.render();
  }

  toggleTitleItalic() {
    this.titleItalic.update((v) => !v);
    this.render();
  }

  toggleSubtitleItalic() {
    this.subtitleItalic.update((v) => !v);
    this.render();
  }

  toggleSubtitleRoman() {
    this.subtitleRoman.update((v) => !v);
    this.render();
  }

  onTitleSize(value: string) {
    this.titleSize.set(parseFloat(value));
    this.render();
  }

  onTitleMaxLines(value: string) {
    this.titleMaxLines.set(parseInt(value, 10));
    this.render();
  }

  onSubtitleSize(value: string) {
    this.subtitleSize.set(parseFloat(value));
    this.render();
  }

  useGenrePalette() {
    const bundle = this.selectedBundle();
    if (!bundle) return;
    const palette = (bundle.visual?.colorPalette ?? []).filter(Boolean);
    const primary = bundle.visual?.primaryColor?.trim();
    const c1 = palette[0] || primary || '#ffffff';
    const c2 = palette[palette.length - 1] || primary || '#8B2635';
    this.titleColor.set(c1);
    this.titleGradientColor.set(c1 === c2 ? this.shadeColor(c2, -0.4) : c2);
    this.titleGradientEnabled.set(true);
    this.render();
  }

  onTitleOffsetX(value: string) {
    this.titleOffsetX.set(parseFloat(value));
    this.render();
  }

  onTitleOffsetY(value: string) {
    this.titleOffsetY.set(parseFloat(value));
    this.render();
  }

  onSubtitleColor(value: string) {
    this.subtitleColor.set(value);
    this.render();
  }

  onSubtitleOffsetX(value: string) {
    this.subtitleOffsetX.set(parseFloat(value));
    this.render();
  }

  onSubtitleOffsetY(value: string) {
    this.subtitleOffsetY.set(parseFloat(value));
    this.render();
  }

  onAudioSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) this.loadAudioFile(file);
  }

  private loadAudioFile(file: File) {
    if (this.audioObjectUrl) URL.revokeObjectURL(this.audioObjectUrl);
    this.audioObjectUrl = URL.createObjectURL(file);
    const audioEl = new Audio();
    audioEl.src = this.audioObjectUrl;
    audioEl.addEventListener('loadedmetadata', () => {
      this.audioFile.set(file);
      this.audioDuration.set(audioEl.duration);
    });
  }

  clearAudio() {
    if (this.audioObjectUrl) URL.revokeObjectURL(this.audioObjectUrl);
    this.audioObjectUrl = null;
    this.audioFile.set(null);
    this.audioDuration.set(0);
  }

  togglePreviewSpin() {
    const next = !this.previewSpinning();
    this.previewSpinning.set(next);

    if (next) {
      this.spinStartTs = performance.now();
      const loop = (ts: number) => {
        if (!this.previewSpinning()) return;
        const elapsed = (ts - this.spinStartTs) / 1000;
        const degreesPerSecond = 360 / Math.max(0.1, this.animDuration());
        const angle = (degreesPerSecond * elapsed) % 360;
        this.render(angle);
        this.spinRafId = requestAnimationFrame(loop);
      };
      this.spinRafId = requestAnimationFrame(loop);
    } else {
      if (this.spinRafId) cancelAnimationFrame(this.spinRafId);
      this.spinRafId = null;
      this.render(0);
    }
  }

  onAnimDuration(value: string) {
    this.animDuration.set(parseFloat(value));
  }

  onAnimFps(value: string) {
    this.animFps.set(parseInt(value, 10));
  }

  formatSeconds(n: number): string {
    return n.toFixed(1);
  }

  exportPng() {
    const bundle = this.selectedBundle();
    if (!bundle) return;
    const canvas = this.discCanvasRef.nativeElement;
    const link = document.createElement('a');
    link.download = `${bundle.id}_vol${this.pad(this.volume())}_cover.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  async exportSpinAnimation() {
    const bundle = this.selectedBundle();
    if (!bundle || this.animExporting() || this.videoExporting()) return;
    this.animExporting.set(true);
    this.exportCancelled = false;

    try {
      await this.ensureFfmpegLoaded((s) => this.animStatus.set(s));

      const requestedFps = this.animFps();
      const fps = this.computeExportFps(requestedFps, this.animDuration());
      const frameCount = Math.max(2, Math.round(this.animDuration() * fps));
      if (fps < requestedFps) {
        this.animStatus.set(`Long loop — reduced to ${fps}fps to keep export fast...`);
      }
      await this.renderFrames(frameCount, fps, (s) => this.animStatus.set(s));

      this.animStatus.set(`Encoding ${frameCount} frames into looping WebP...`);
      await this.ffmpeg.exec([
        '-framerate', String(fps),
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
      link.download = `${bundle.id}_vol${this.pad(this.volume())}_spin.webp`;
      link.href = URL.createObjectURL(outBlob);
      link.click();
      URL.revokeObjectURL(link.href);

      await this.cleanupFrames(frameCount, ['output.webp']);
      this.animStatus.set('');
    } catch (err) {
      await this.handleExportError(err);
    } finally {
      this.animExporting.set(false);
      this.exportCancelled = false;
    }
  }

  async exportSpinVideo() {
    const bundle = this.selectedBundle();
    const audio = this.audioFile();
    if (!bundle || !audio || this.animExporting() || this.videoExporting()) return;
    this.videoExporting.set(true);
    this.exportCancelled = false;

    try {
      await this.ensureFfmpegLoaded((s) => this.videoStatus.set(s));

      const duration = Math.min(this.audioDuration(), this.MAX_VIDEO_SECONDS);
      const requestedFps = this.animFps();
      const fps = this.computeExportFps(requestedFps, duration);
      const frameCount = Math.max(2, Math.round(duration * fps));
      if (fps < requestedFps) {
        this.videoStatus.set(`Long clip — reduced to ${fps}fps to keep export fast...`);
      }
      await this.renderFrames(frameCount, fps, (s) => this.videoStatus.set(s), true);

      const ext = (audio.name.split('.').pop() || 'mp3').toLowerCase();
      const audioBuf = new Uint8Array(await audio.arrayBuffer());
      await this.ffmpeg.writeFile(`audio_input.${ext}`, audioBuf);

      this.videoStatus.set('Encoding video + audio (this can take a while)...');
      await this.ffmpeg.exec([
        '-framerate', String(fps),
        '-i', 'frame%d.png',
        '-i', `audio_input.${ext}`,
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-shortest',
        'output.mp4',
      ]);

      const data = await this.ffmpeg.readFile('output.mp4');
      const outBlob = new Blob([data.buffer], { type: 'video/mp4' });
      const link = document.createElement('a');
      link.download = `${bundle.id}_vol${this.pad(this.volume())}_spin.mp4`;
      link.href = URL.createObjectURL(outBlob);
      link.click();
      URL.revokeObjectURL(link.href);

      await this.cleanupFrames(frameCount, [`audio_input.${ext}`, 'output.mp4']);
      this.videoStatus.set('');
    } catch (err) {
      await this.handleExportError(err);
    } finally {
      this.videoExporting.set(false);
      this.exportCancelled = false;
    }
  }

  /** Aborts an in-progress export without needing a page reload — kills the FFmpeg worker and resets state. */
  async cancelExport() {
    this.exportCancelled = true;
    try {
      this.ffmpeg?.terminate();
    } catch {
      // instance may already be dead — fine, we're discarding it either way
    }
    this.ffmpeg = null;
    this.ffmpegLoaded = false;
    this.animExporting.set(false);
    this.videoExporting.set(false);
    this.animStatus.set('');
    this.videoStatus.set('');
  }

  private async handleExportError(err: unknown) {
    if (this.exportCancelled) return;
    console.error(err);
    this.animStatus.set('');
    this.videoStatus.set('');
    // A failed/hung ffmpeg.exec() can leave the WASM instance unusable — discard it so the next
    // attempt gets a fresh worker instead of silently failing again (or requiring a page reload).
    try {
      this.ffmpeg?.terminate();
    } catch {
      // already dead, ignore
    }
    this.ffmpeg = null;
    this.ffmpegLoaded = false;
    alert('Export failed — check browser console for details. You can try again right away.');
  }

  private async ensureFfmpegLoaded(setStatus: (s: string) => void) {
    if (this.ffmpegLoaded) return;
    setStatus('Downloading FFmpeg core (first time only, ~30MB — cached by the browser after)...');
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

  /** Caps total exported frames so single-threaded WASM encoding stays reasonably fast, trading fps (not duration) first. */
  private computeExportFps(requestedFps: number, duration: number): number {
    const maxFrames = 200;
    const neededFrames = duration * requestedFps;
    if (neededFrames <= maxFrames) return requestedFps;
    return Math.max(8, Math.floor(maxFrames / Math.max(0.1, duration)));
  }

  /** Renders `frameCount` frames with only the disc rotating (360° per `animDuration()` seconds); the cover stays static. */
  /**
   * `withReveal` bookends the clip with the disc sliding out from behind the cover before it starts
   * spinning in place, and sliding back in at the end — only meaningful for a bounded clip (video export),
   * not the seamless WebP loop.
   */
  private async renderFrames(
    frameCount: number,
    fps: number,
    onProgress: (msg: string) => void,
    withReveal = false
  ) {
    const preset = this.EXPORT_PRESETS[this.exportPreset()];
    const scale = this.EXPORT_FRAME_MAX / Math.max(preset.width, preset.height);
    const width = Math.round(preset.width * scale);
    const height = Math.round(preset.height * scale);

    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const octx = offscreen.getContext('2d')!;
    const degreesPerSecond = 360 / Math.max(0.1, this.animDuration());
    const revealFraction = 0.08;

    for (let f = 0; f < frameCount; f++) {
      if (this.exportCancelled) throw new Error('__CANCELLED__');
      if (f % 4 === 0 || f === frameCount - 1) {
        onProgress(`Rendering frame ${f + 1}/${frameCount}...`);
      }
      const t = f / fps;
      const angle = (degreesPerSecond * t) % 360;

      let slideProgress = 1;
      if (withReveal && frameCount > 1) {
        const tNorm = f / (frameCount - 1);
        if (tNorm < revealFraction) slideProgress = tNorm / revealFraction;
        else if (tNorm > 1 - revealFraction) slideProgress = (1 - tNorm) / revealFraction;
      }

      this.drawScene(octx, width, height, angle, slideProgress);
      const blob: Blob = await new Promise((resolve) =>
        offscreen.toBlob((b) => resolve(b!), 'image/png')
      );
      const buf = new Uint8Array(await blob.arrayBuffer());
      await this.ffmpeg.writeFile(`frame${f}.png`, buf);
    }
  }

  private async cleanupFrames(frameCount: number, extraFiles: string[]) {
    for (let f = 0; f < frameCount; f++) {
      await this.ffmpeg.deleteFile(`frame${f}.png`);
    }
    for (const name of extraFiles) {
      await this.ffmpeg.deleteFile(name);
    }
  }

  private render(angleDeg = 0) {
    const canvas = this.discCanvasRef?.nativeElement;
    if (!canvas) return;
    const preset = this.EXPORT_PRESETS[this.exportPreset()];
    if (canvas.width !== preset.width) canvas.width = preset.width;
    if (canvas.height !== preset.height) canvas.height = preset.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.drawScene(ctx, preset.width, preset.height, angleDeg);
  }

  /** `slideProgress` 0 = disc fully tucked behind the cover, 1 = fully peeking out at its normal position. */
  private computeLayout(size: number, slideProgress = 1): Layout {
    const coverSide = size * 0.72;
    const coverLeft = size * 0.07;
    const coverTop = (size - coverSide) / 2;

    const baseDiscRadius = coverSide * 0.46;
    const discRadius = baseDiscRadius * this.discScale();

    const hiddenX = coverLeft + coverSide - baseDiscRadius;
    const peekX = coverLeft + coverSide - baseDiscRadius * 0.55 + this.discOffsetX();
    const eased = this.easeInOut(Math.max(0, Math.min(1, slideProgress)));
    const discCenterX = hiddenX + (peekX - hiddenX) * eased;
    const discCenterY = coverTop + coverSide * 0.5 + this.discOffsetY();

    return { coverLeft, coverTop, coverSide, discCenterX, discCenterY, discRadius };
  }

  private easeInOut(t: number): number {
    return t * t * (3 - 2 * t);
  }

  /**
   * `slideProgress` — see computeLayout; only varied during video export for the "record slides out to play" intro/outro.
   * The square cover+disc artwork is drawn at a fixed size and centered within `width`x`height`, so non-square
   * export presets (9:16, 16:9) get visible negative space around it instead of a cramped edge-to-edge crop.
   */
  private drawScene(ctx: CanvasRenderingContext2D, width: number, height: number, angleDeg: number, slideProgress = 1) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = this.backgroundColor();
    ctx.fillRect(0, 0, width, height);

    const bundle = this.selectedBundle();
    if (!bundle) return;

    const contentSize = Math.min(width, height) * 0.88;
    const offsetX = (width - contentSize) / 2;
    const offsetY = (height - contentSize) / 2;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    const layout = this.computeLayout(contentSize, slideProgress);
    this.drawVinylDisc(ctx, layout, angleDeg);
    this.drawCoverSleeve(ctx, layout);
    ctx.restore();
  }

  private resolveDiscColor(): string {
    switch (this.discStyle()) {
      case 'black': return '#101010';
      case 'white': return '#f0ece2';
      default: return this.discColor();
    }
  }

  private drawVinylDisc(ctx: CanvasRenderingContext2D, layout: Layout, angleDeg: number) {
    const { discCenterX: cx, discCenterY: cy, discRadius: outerR } = layout;
    const labelR = outerR * 0.32;
    const base = this.resolveDiscColor();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angleDeg * Math.PI) / 180);

    const vinylGrad = ctx.createRadialGradient(-outerR * 0.25, -outerR * 0.25, outerR * 0.1, 0, 0, outerR);
    vinylGrad.addColorStop(0, this.shadeColor(base, 0.28));
    vinylGrad.addColorStop(0.4, base);
    vinylGrad.addColorStop(1, this.shadeColor(base, -0.55));
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.fillStyle = vinylGrad;
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.clip();

    for (let r = labelR + 10; r < outerR - 4; r += 5) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = r % 15 < 5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const sheen = ctx.createLinearGradient(-outerR, -outerR, outerR, outerR);
    sheen.addColorStop(0, 'rgba(255,255,255,0.1)');
    sheen.addColorStop(0.15, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.04)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(-outerR, -outerR, outerR * 2, outerR * 2);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, outerR - 1, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // label
    ctx.beginPath();
    ctx.arc(0, 0, labelR, 0, Math.PI * 2);
    ctx.fillStyle = this.shadeColor(base, -0.2);
    ctx.fill();
    ctx.strokeStyle = this.shadeColor(base, 0.3);
    ctx.lineWidth = 2;
    ctx.stroke();

    // spindle hole
    ctx.beginPath();
    ctx.arc(0, 0, layout.discRadius * 0.018, 0, Math.PI * 2);
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  private drawCoverSleeve(ctx: CanvasRenderingContext2D, layout: Layout) {
    const { coverLeft, coverTop, coverSide } = layout;

    ctx.save();
    ctx.fillStyle = this.sleeveColor();
    ctx.fillRect(coverLeft, coverTop, coverSide, coverSide);

    ctx.save();
    ctx.beginPath();
    ctx.rect(coverLeft, coverTop, coverSide, coverSide);
    ctx.clip();

    if (this.processedScene) {
      ctx.drawImage(this.processedScene, coverLeft, coverTop, coverSide, coverSide);
    } else {
      const bundle = this.selectedBundle();
      const primary = bundle?.visual?.primaryColor?.trim() || '#8B2635';
      const palette = (bundle?.visual?.colorPalette ?? []).filter(Boolean);
      const grad = ctx.createLinearGradient(coverLeft, coverTop, coverLeft + coverSide, coverTop + coverSide);
      grad.addColorStop(0, primary);
      grad.addColorStop(1, palette[0] || this.shadeColor(primary, -0.3));
      ctx.fillStyle = grad;
      ctx.fillRect(coverLeft, coverTop, coverSide, coverSide);
    }

    this.drawCoverTitle(ctx, layout);
    this.drawCoverSubtitle(ctx, layout);

    ctx.restore();

    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    ctx.strokeRect(coverLeft, coverTop, coverSide, coverSide);
    ctx.restore();
  }

  private drawCoverTitle(ctx: CanvasRenderingContext2D, layout: Layout) {
    // Case is left exactly as typed — some display fonts are designed around mixed/lowercase, not just caps.
    const text = this.title() || 'Saga Title';
    const family = this.headerFontFamily();
    const weight = this.titleBold() ? 'bold' : 'normal';
    const style = this.titleItalic() ? 'italic' : 'normal';
    const fontBuilder = (size: number) => `${style} ${weight} ${size}px ${family ? `"${family}"` : 'sans-serif'}`;
    const maxWidth = layout.coverSide * 0.86;
    const baseSize = layout.coverSide * 0.13 * this.titleSize();
    const { lines, size, font } = this.wrapAndFitTitle(ctx, text, maxWidth, this.titleMaxLines(), baseSize, fontBuilder);

    const x = layout.coverLeft + layout.coverSide / 2 + this.titleOffsetX();
    const y = layout.coverTop + layout.coverSide * 0.16 + this.titleOffsetY();
    const lineHeight = size * 1.15;
    const startY = y - (lineHeight * (lines.length - 1)) / 2;

    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    this.applyTextShadow(ctx);

    if (this.titleGradientEnabled()) {
      const maxLineWidth = Math.max(...lines.map((line) => ctx.measureText(line).width));
      const grad = ctx.createLinearGradient(x - maxLineWidth / 2, 0, x + maxLineWidth / 2, 0);
      grad.addColorStop(0, this.titleColor());
      grad.addColorStop(1, this.titleGradientColor());
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = this.titleColor();
    }

    lines.forEach((line, i) => ctx.fillText(line, x, startY + i * lineHeight));
    ctx.restore();
  }

  /** Greedily word-wraps `text` to fit `maxWidth`, shrinking font size until it fits within `maxLines`. */
  private wrapAndFitTitle(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    maxLines: number,
    baseSize: number,
    fontBuilder: (size: number) => string
  ): { lines: string[]; size: number; font: string } {
    let size = baseSize;
    let lines = [text];

    while (size > 10) {
      ctx.font = fontBuilder(size);
      lines = this.wrapText(ctx, text, maxWidth);
      if (lines.length <= maxLines) break;
      size -= 2;
    }

    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1] + '…';
    }

    return { lines, size, font: fontBuilder(size) };
  }

  private wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length === 0) return [''];

    const lines: string[] = [];
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines;
  }

  private drawCoverSubtitle(ctx: CanvasRenderingContext2D, layout: Layout) {
    const volumeText = this.subtitleRoman() ? this.toRoman(this.volume()) : this.pad(this.volume());
    const text = `VOL. ${volumeText}`;
    const family = this.bodyFontFamily();
    const weight = this.subtitleBold() ? 'bold' : 'normal';
    const style = this.subtitleItalic() ? 'italic' : 'normal';
    const fontBuilder = (size: number) => `${style} ${weight} ${size}px ${family ? `"${family}"` : 'sans-serif'}`;
    const maxWidth = layout.coverSide * 0.7;
    const { font } = this.fitFontSize(ctx, text, maxWidth, layout.coverSide * 0.06 * this.subtitleSize(), fontBuilder);

    const x = layout.coverLeft + layout.coverSide / 2 + this.subtitleOffsetX();
    const y = layout.coverTop + layout.coverSide * 0.9 + this.subtitleOffsetY();

    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    this.applyTextShadow(ctx);
    ctx.fillStyle = this.subtitleColor();
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  private applyTextShadow(ctx: CanvasRenderingContext2D) {
    if (!this.shadowEnabled()) return;
    const rgb = this.hexToRgb(this.shadowColor()) ?? { r: 0, g: 0, b: 0 };
    const alpha = this.shadowOpacity() / 100;
    ctx.shadowColor = `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha})`;
    ctx.shadowBlur = this.shadowBlur();
    ctx.shadowOffsetX = this.shadowOffsetX();
    ctx.shadowOffsetY = this.shadowOffsetY();
  }

  private fitFontSize(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    baseSize: number,
    fontBuilder: (size: number) => string
  ): { size: number; font: string } {
    let size = baseSize;
    ctx.font = fontBuilder(size);
    while (ctx.measureText(text).width > maxWidth && size > 10) {
      size -= 2;
      ctx.font = fontBuilder(size);
    }
    return { size, font: fontBuilder(size) };
  }

  /**
   * Bakes the genre's shaderParams (brightness/contrast/saturation/softFocus/vignette/grain/tint/temperature)
   * plus the zoom/pan crop into a cached square canvas once per change, so per-frame animation export stays cheap.
   * This is a canvas-2D approximation of the app's runtime shader, not a pixel-exact port.
   */
  private processSceneImage() {
    if (!this.sceneImage) {
      this.processedScene = null;
      return;
    }
    const img = this.sceneImage;

    const zoom = this.sceneZoom() / 100;
    const baseSize = Math.min(img.width, img.height);
    const sourceSize = baseSize / zoom;
    const centerX = img.width / 2;
    const centerY = img.height / 2;
    const maxSlackX = Math.max(0, (img.width - sourceSize) / 2);
    const maxSlackY = Math.max(0, (img.height - sourceSize) / 2);
    const offX = (this.sceneOffsetX() / 100) * maxSlackX;
    const offY = (this.sceneOffsetY() / 100) * maxSlackY;
    const sx = Math.max(0, centerX - sourceSize / 2 + offX);
    const sy = Math.max(0, centerY - sourceSize / 2 + offY);
    const sw = Math.min(sourceSize, img.width - sx);
    const sh = Math.min(sourceSize, img.height - sy);

    const WORK = 900;
    const work = document.createElement('canvas');
    work.width = WORK;
    work.height = WORK;
    const ctx = work.getContext('2d')!;

    const shader = this.selectedBundle()?.visual?.shaderParams;
    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

    const brightness = clamp(shader?.brightness ?? 1, 0, 3);
    const contrast = clamp(shader?.contrast ?? 1, 0, 3);
    const saturation = clamp(shader?.saturation ?? 1, 0, 3);
    const softFocus = clamp(shader?.softFocusRadius ?? 0, 0, 20);
    const preset = this.FILTER_PRESET_CONFIGS[this.sceneFilter()] ?? {};

    // Plain drawImage — no ctx.filter. Some WebKit builds silently no-op CanvasRenderingContext2D.filter,
    // so all color grading here is done as manual per-pixel math instead (works identically everywhere).
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, WORK, WORK);
    this.applyColorPipeline(ctx, WORK, preset, brightness, contrast, saturation);

    if (softFocus > 0) {
      const blurred = ctx.getImageData(0, 0, WORK, WORK);
      this.boxBlur(blurred, Math.min(softFocus, 4));
      ctx.putImageData(blurred, 0, 0);
    }

    if (shader) {
      this.applyTintAndTemperature(ctx, WORK, shader);
      this.applyVignette(ctx, WORK, shader);
      this.applyGrain(ctx, WORK, shader.grainIntensity ?? 0);
    }

    this.processedScene = work;
  }

  /** Applies a filter preset plus genre brightness/contrast/saturation as manual per-pixel math (no ctx.filter). */
  private applyColorPipeline(
    ctx: CanvasRenderingContext2D,
    size: number,
    preset: FilterPreset,
    genreBrightness: number,
    genreContrast: number,
    genreSaturate: number
  ) {
    const imageData = ctx.getImageData(0, 0, size, size);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      if (preset.grayscale) {
        const gray = r * 0.299 + g * 0.587 + b * 0.114;
        r += (gray - r) * preset.grayscale;
        g += (gray - g) * preset.grayscale;
        b += (gray - b) * preset.grayscale;
      }

      if (preset.sepia) {
        const sr = r * 0.393 + g * 0.769 + b * 0.189;
        const sg = r * 0.349 + g * 0.686 + b * 0.168;
        const sb = r * 0.272 + g * 0.534 + b * 0.131;
        r += (sr - r) * preset.sepia;
        g += (sg - g) * preset.sepia;
        b += (sb - b) * preset.sepia;
      }

      if (preset.hueRotateDeg) {
        [r, g, b] = this.rotateHue(r, g, b, preset.hueRotateDeg);
      }

      if (preset.saturate !== undefined) {
        [r, g, b] = this.saturatePixel(r, g, b, preset.saturate);
      }

      if (preset.contrast !== undefined) {
        r = (r - 128) * preset.contrast + 128;
        g = (g - 128) * preset.contrast + 128;
        b = (b - 128) * preset.contrast + 128;
      }

      if (preset.brightness !== undefined) {
        r *= preset.brightness;
        g *= preset.brightness;
        b *= preset.brightness;
      }

      [r, g, b] = this.saturatePixel(r, g, b, genreSaturate);
      r = (r - 128) * genreContrast + 128;
      g = (g - 128) * genreContrast + 128;
      b = (b - 128) * genreContrast + 128;
      r *= genreBrightness;
      g *= genreBrightness;
      b *= genreBrightness;

      data[i] = this.clamp255(r);
      data[i + 1] = this.clamp255(g);
      data[i + 2] = this.clamp255(b);
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private saturatePixel(r: number, g: number, b: number, amount: number): [number, number, number] {
    const gray = r * 0.299 + g * 0.587 + b * 0.114;
    return [gray + (r - gray) * amount, gray + (g - gray) * amount, gray + (b - gray) * amount];
  }

  /** RGB -> HSL, rotate hue, HSL -> RGB. */
  private rotateHue(r: number, g: number, b: number, deg: number): [number, number, number] {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;
    const d = max - min;
    if (d === 0) return [r, g, b];

    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = 0;
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
    h = ((h + deg / 360) % 1 + 1) % 1;

    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return [
      hue2rgb(p, q, h + 1 / 3) * 255,
      hue2rgb(p, q, h) * 255,
      hue2rgb(p, q, h - 1 / 3) * 255,
    ];
  }

  private clamp255(v: number): number {
    return Math.max(0, Math.min(255, v));
  }

  /** Separable box blur, run manually since ctx.filter blur() has the same cross-browser reliability issue. */
  private boxBlur(imageData: ImageData, radius: number) {
    const r = Math.max(1, Math.round(radius));
    const { width, height, data } = imageData;
    const tmp = new Float32Array(data.length);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let rSum = 0, gSum = 0, bSum = 0, aSum = 0, count = 0;
        for (let dx = -r; dx <= r; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= width) continue;
          const idx = (y * width + xx) * 4;
          rSum += data[idx]; gSum += data[idx + 1]; bSum += data[idx + 2]; aSum += data[idx + 3];
          count++;
        }
        const idx = (y * width + x) * 4;
        tmp[idx] = rSum / count; tmp[idx + 1] = gSum / count; tmp[idx + 2] = bSum / count; tmp[idx + 3] = aSum / count;
      }
    }

    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        let rSum = 0, gSum = 0, bSum = 0, aSum = 0, count = 0;
        for (let dy = -r; dy <= r; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= height) continue;
          const idx = (yy * width + x) * 4;
          rSum += tmp[idx]; gSum += tmp[idx + 1]; bSum += tmp[idx + 2]; aSum += tmp[idx + 3];
          count++;
        }
        const idx = (y * width + x) * 4;
        data[idx] = rSum / count; data[idx + 1] = gSum / count; data[idx + 2] = bSum / count; data[idx + 3] = aSum / count;
      }
    }
  }

  private applyTintAndTemperature(ctx: CanvasRenderingContext2D, size: number, shader: ShaderParamsConfig) {
    const strength = Math.max(0, Math.min(1, shader.tintStrength ?? 0));
    const temp = Math.max(-1, Math.min(1, shader.colorTemperature ?? 0));
    const hi = this.normalizeTint(shader.highlightTint);
    const sh = this.normalizeTint(shader.shadowTint);

    if (strength <= 0 && !temp) return;

    const imageData = ctx.getImageData(0, 0, size, size);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      if (strength > 0 && hi && sh) {
        const luminance = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
        const target = luminance > 0.5 ? hi : sh;
        const mixAmount = strength * (luminance > 0.5 ? (luminance - 0.5) * 2 : (0.5 - luminance) * 2);
        data[i] = r + (target[0] - r) * mixAmount;
        data[i + 1] = g + (target[1] - g) * mixAmount;
        data[i + 2] = b + (target[2] - b) * mixAmount;
      }

      if (temp) {
        data[i] = Math.max(0, Math.min(255, data[i] + temp * 25));
        data[i + 2] = Math.max(0, Math.min(255, data[i + 2] - temp * 25));
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private normalizeTint(tint?: number[]): [number, number, number] | null {
    if (!tint || tint.length < 3) return null;
    const max = Math.max(...tint.slice(0, 3).map((v) => Math.abs(v)));
    const scale = max <= 1 ? 255 : 1;
    return [tint[0] * scale, tint[1] * scale, tint[2] * scale];
  }

  private applyVignette(ctx: CanvasRenderingContext2D, size: number, shader: ShaderParamsConfig) {
    const strength = Math.max(0, Math.min(1, shader.vignetteStrength ?? 0));
    if (strength <= 0) return;
    const softness = Math.max(0.05, Math.min(1, shader.vignetteSoftness ?? 0.5));
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, r * (1 - softness), cx, cy, r);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${strength})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  private applyGrain(ctx: CanvasRenderingContext2D, size: number, intensity: number) {
    const amt = Math.max(0, Math.min(1, intensity));
    if (amt <= 0) return;
    const imageData = ctx.getImageData(0, 0, size, size);
    const data = imageData.data;
    const strength = amt * 40;

    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * strength;
      data[i] = Math.max(0, Math.min(255, data[i] + noise));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private shadeColor(hex: string, percent: number): string {
    const rgb = this.hexToRgb(hex) ?? { r: 139, g: 38, b: 53 };
    const t = percent < 0 ? 0 : 255;
    const p = Math.abs(percent);
    const r = Math.round((t - rgb.r) * p) + rgb.r;
    const g = Math.round((t - rgb.g) * p) + rgb.g;
    const b = Math.round((t - rgb.b) * p) + rgb.b;
    return `rgb(${r},${g},${b})`;
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const m = hex?.trim().replace('#', '').match(/^([0-9a-f]{6})$/i);
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  private pad(n: number): string {
    return n.toString().padStart(2, '0');
  }

  private toRoman(n: number): string {
    const values: [number, string][] = [
      [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
      [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
      [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
    ];
    let remaining = Math.max(1, Math.round(n));
    let result = '';
    for (const [value, symbol] of values) {
      while (remaining >= value) {
        result += symbol;
        remaining -= value;
      }
    }
    return result;
  }
}
