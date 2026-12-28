import { useRef } from 'react';

/** Little bar on top of mobile bottom sheets: swipe it down (or tap it) to close. */
export function Grabber({ onClose }: { onClose: () => void }) {
  const startY = useRef<number | null>(null);
  const dragged = useRef(false);

  const sheetOf = (el: HTMLElement) => el.closest<HTMLElement>('.panel, .popover-panel');
  const reset = (el: HTMLElement) => {
    startY.current = null;
    const sheet = sheetOf(el);
    if (sheet) sheet.style.transform = '';
  };

  return (
    <button
      className="grabber"
      aria-label="Close"
      onPointerDown={(e) => {
        startY.current = e.clientY;
        dragged.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (startY.current === null) return;
        if (Math.abs(e.clientY - startY.current) > 4) dragged.current = true;
        const sheet = sheetOf(e.currentTarget);
        if (sheet) sheet.style.transform = `translateY(${Math.max(0, e.clientY - startY.current)}px)`;
      }}
      onPointerUp={(e) => {
        if (startY.current === null) return;
        const moved = e.clientY - startY.current;
        reset(e.currentTarget);
        if (moved > 50) onClose();
      }}
      onPointerCancel={(e) => reset(e.currentTarget)}
      onClick={() => {
        // a short drag snaps back; its trailing click must not close the sheet
        if (!dragged.current) onClose();
        dragged.current = false;
      }}
    />
  );
}
