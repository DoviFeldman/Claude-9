import { useState } from 'react';
import { editor } from '../editor/Editor';
import { exportProject, openProjectDialog } from '../editor/project';
import { useEditor } from '../editor/useEditor';
import { pxToSize, sizeToPx, type SizeUnit } from '../constants';
import { Icon } from './icons';
import { Popover } from './Popover';
import { DownloadMenu } from './DownloadMenu';

function ResizePanel({ close }: { close: () => void }) {
  const [unit, setUnit] = useState<SizeUnit>('px');
  const [w, setW] = useState(String(editor.docW));
  const [h, setH] = useState(String(editor.docH));

  const switchUnit = (u: SizeUnit) => {
    const [wPx, hPx] = sizeToPx(parseFloat(w) || 0, parseFloat(h) || 0, unit);
    const [nw, nh] = pxToSize(wPx, hPx, u);
    setUnit(u);
    setW(String(nw));
    setH(String(nh));
  };

  return (
    <div className="resize-panel">
      <div className="panel-title">Resize canvas</div>
      <div className="resize-fields">
        <label>
          <span>Width</span>
          <input value={w} onChange={(e) => setW(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          <span>Height</span>
          <input value={h} onChange={(e) => setH(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          <span>Unit</span>
          <select value={unit} onChange={(e) => switchUnit(e.target.value as SizeUnit)}>
            <option value="px">px</option>
            <option value="in">in</option>
            <option value="cm">cm</option>
            <option value="mm">mm</option>
            <option value="ratio">ratio</option>
          </select>
        </label>
      </div>
      <button
        className="btn-primary full"
        onClick={() => {
          const [wPx, hPx] = sizeToPx(parseFloat(w) || 0, parseFloat(h) || 0, unit);
          if (wPx >= 16 && hPx >= 16) {
            editor.setDocSize(wPx, hPx);
            close();
          }
        }}
      >
        Resize
      </button>
      <div className="hint">Objects keep their size and position.</div>
    </div>
  );
}

const SITE_URL = 'https://opencanvasdesign.vercel.app/';
const CODE_URL = 'https://anonymous.4open.science/r/OpenCanvas/README.md';

const OTHER_TOOLS: { label: string; url: string }[] = [
  { label: 'HTML drag and drop website builder', url: 'https://dovifeldman.github.io/Claude-8/' },
  { label: 'No account online video editor', url: 'https://opencut.app/' },
  { label: 'No account messaging', url: 'https://hailgallaxhar.com/' },
];

function AboutPanel() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(SITE_URL);
      ok = true;
    } catch {
      // fallback for browsers without clipboard API access
      const ta = document.createElement('textarea');
      ta.value = SITE_URL;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch { /* nothing more we can do */ }
      ta.remove();
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="about-panel">
      <button className={`about-copy${copied ? ' copied' : ''}`} onClick={copy} title={SITE_URL}>
        <Icon name={copied ? 'check' : 'link'} size={16} />
        <span className="about-url">opencanvasdesign.vercel.app</span>
        <span className="about-copy-hint">{copied ? 'Copied!' : 'Click to copy'}</span>
      </button>
      <div className="about-title">OpenCanvas</div>
      <p className="about-text">
        A free, open-source design editor in the spirit of Canva. No accounts, no
        tracking — everything you make stays in your browser. Self-hostable on
        Vercel (or any static host) in a couple of clicks.
      </p>
      <a className="about-link" href={CODE_URL} target="_blank" rel="noreferrer">
        <Icon name="file" size={15} />
        View the source code
      </a>
      <div className="about-title">Other useful no account tools</div>
      <div className="about-tools">
        {OTHER_TOOLS.map((t) => (
          <a key={t.url} className="about-link" href={t.url} target="_blank" rel="noreferrer">
            <Icon name="link" size={15} />
            {t.label}
          </a>
        ))}
      </div>
    </div>
  );
}

function NewPanel({ close }: { close: () => void }) {
  return (
    <div className="new-panel">
      <div className="panel-title">Start a new design?</div>
      <div className="hint">This clears everything on the canvas. Save first if you want to keep it.</div>
      <div className="new-actions">
        <button className="btn-secondary" onClick={close}>Cancel</button>
        <button className="btn-danger" onClick={() => { editor.newDocument(); close(); }}>Clear &amp; start new</button>
      </div>
    </div>
  );
}

/** Phones: file actions live in one menu so undo, redo and Download always fit. */
function FileMenu({ close }: { close: () => void }) {
  const [view, setView] = useState<'menu' | 'resize' | 'new'>('menu');
  if (view === 'resize') return <ResizePanel close={close} />;
  if (view === 'new') return <NewPanel close={close} />;
  return (
    <div className="file-menu">
      <button onClick={() => { close(); void exportProject(); }}>
        <Icon name="save" /><span>Save project<small>A file you can reopen or share</small></span>
      </button>
      <button onClick={() => { close(); openProjectDialog(); }}>
        <Icon name="folder" /><span>Open project<small>Continue from a saved file</small></span>
      </button>
      <button onClick={() => setView('resize')}>
        <Icon name="fit" /><span>Resize canvas<small>{editor.docW} × {editor.docH} px</small></span>
      </button>
      <button onClick={() => setView('new')}>
        <Icon name="file" /><span>New design<small>Start over with a blank page</small></span>
      </button>
    </div>
  );
}

export function TopBar() {
  useEditor();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <Popover
          title="About OpenCanvas — share link & source code"
          panelClassName="about-pop"
          button={
            <button className="logo" aria-label="About OpenCanvas">
              <div className="logo-mark">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="7" stroke="white" strokeWidth="3.4" />
                </svg>
              </div>
              <span className="logo-text">OpenCanvas</span>
            </button>
          }
        >
          <AboutPanel />
        </Popover>
        <Popover
          className="compact-only"
          title="Menu"
          button={<button className="icon-btn" aria-label="Menu"><Icon name="menu" size={20} /></button>}
        >
          {(close) => <FileMenu close={close} />}
        </Popover>
        <div className="topbar-sep wide-only" />
        <Popover
          className="wide-only"
          title="Resize the canvas"
          button={<button className="tb-btn"><Icon name="fit" size={17} /><span className="tb-label">Resize</span></button>}
        >
          {(close) => <ResizePanel close={close} />}
        </Popover>
        <button
          className="tb-btn wide-only"
          onClick={() => void exportProject()}
          title="Save as a project file (.opencanvas) you can reopen or share for editing (Ctrl+S)"
        >
          <Icon name="save" size={17} /><span className="tb-label">Save</span>
        </button>
        <button
          className="tb-btn wide-only"
          onClick={() => openProjectDialog()}
          title="Open a saved .opencanvas project (Ctrl+O)"
        >
          <Icon name="folder" size={17} /><span className="tb-label">Open</span>
        </button>
        <Popover
          className="wide-only"
          title="Start a new design"
          button={<button className="tb-btn"><Icon name="file" size={17} /><span className="tb-label">New</span></button>}
        >
          {(close) => <NewPanel close={close} />}
        </Popover>
        <div className="topbar-sep wide-only" />
        <button className="icon-btn" disabled={!editor.canUndo} onClick={() => void editor.undo()} title="Undo (Ctrl+Z)" aria-label="Undo">
          <Icon name="undo" />
        </button>
        <button className="icon-btn" disabled={!editor.canRedo} onClick={() => void editor.redo()} title="Redo (Ctrl+Y)" aria-label="Redo">
          <Icon name="redo" />
        </button>
      </div>

      <div className="topbar-center">
        <input
          className="doc-name"
          value={editor.docName}
          onChange={(e) => editor.setDocName(e.target.value)}
          onBlur={(e) => { if (!e.target.value.trim()) editor.setDocName('Untitled design'); }}
          spellCheck={false}
          aria-label="Design name"
        />
        <span className="doc-dims">{editor.docW} × {editor.docH} px</span>
      </div>

      <div className="topbar-right">
        {editor.busyMessage && <span className="busy-pill">{editor.busyMessage}</span>}
        <DownloadMenu />
      </div>
    </header>
  );
}
