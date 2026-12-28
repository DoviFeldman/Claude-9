import { useState } from 'react';
import { TEMPLATES, pxToSize, ratioLabel, sizeToPx, type SizeUnit } from '../../constants';
import { isCompact } from '../../compact';
import { editor } from '../../editor/Editor';
import { useEditor } from '../../editor/useEditor';

export function DesignPanel() {
  useEditor();
  const [unit, setUnit] = useState<SizeUnit>('px');
  const [w, setW] = useState('1280');
  const [h, setH] = useState('720');

  const groups = [...new Set(TEMPLATES.map((t) => t.group))];

  // on phones the panel covers the page, so get out of the way to show the result
  const resize = (nw: number, nh: number) => {
    editor.setDocSize(nw, nh);
    if (isCompact()) editor.setPanelTab(null);
  };

  const apply = () => {
    const [wPx, hPx] = sizeToPx(parseFloat(w) || 0, parseFloat(h) || 0, unit);
    if (wPx >= 16 && hPx >= 16) resize(wPx, hPx);
  };

  return (
    <div className="panel-scroll">
      <div className="panel-heading">Canvas size</div>
      <div className="size-form">
        <input value={w} onChange={(e) => setW(e.target.value)} inputMode="decimal" aria-label="Width" />
        <span className="size-x">×</span>
        <input value={h} onChange={(e) => setH(e.target.value)} inputMode="decimal" aria-label="Height" />
        <select
          aria-label="Unit"
          value={unit}
          onChange={(e) => {
            const u = e.target.value as SizeUnit;
            const [wPx, hPx] = sizeToPx(parseFloat(w) || 0, parseFloat(h) || 0, unit);
            const [nw, nh] = pxToSize(wPx, hPx, u);
            setW(String(nw));
            setH(String(nh));
            setUnit(u);
          }}
        >
          <option value="px">px</option>
          <option value="in">in</option>
          <option value="cm">cm</option>
          <option value="mm">mm</option>
          <option value="ratio">ratio</option>
        </select>
      </div>
      <button className="btn-primary full" onClick={apply}>Create / resize</button>
      <div className="hint">Current canvas: {editor.docW} × {editor.docH} px · {ratioLabel(editor.docW, editor.docH)}</div>

      {groups.map((g) => (
        <div key={g}>
          <div className="panel-heading">{g}</div>
          <div className="template-grid">
            {TEMPLATES.filter((t) => t.group === g).map((t) => {
              const ratio = t.h / t.w;
              return (
                <button key={t.name} className="template-card" onClick={() => resize(t.w, t.h)}>
                  <span
                    className="template-thumb"
                    style={{
                      background: t.gradient,
                      aspectRatio: `${t.w} / ${t.h}`,
                      maxHeight: 84,
                      width: ratio > 0.7 ? 'auto' : '100%',
                      height: ratio > 0.7 ? 84 : 'auto',
                    }}
                  />
                  <span className="template-name">{t.name}</span>
                  <span className="template-dims">{t.note ?? `${t.w} × ${t.h} px`}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
