'use client';

import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

interface Props {
  label: string;
  ask: string;
  detail?: string;
  yes: string;
  no: string;
  onYes: () => void;
}

// The confirm pattern (rebuild/ux.md §2.5): the trigger is replaced in place by a group of two, and focus starts on the safe one.
export default function ConfirmButton({ label, ask, detail, yes, no, onYes }: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  function close() {
    flushSync(() => setOpen(false));
    trigger.current?.focus();
  }

  if (!open)
    return (
      <button ref={trigger} type="button" className="btn-quiet" onClick={() => setOpen(true)}>
        {label}
      </button>
    );
  return (
    <div
      className="confirm"
      role="group"
      aria-labelledby={id}
      aria-describedby={detail && `${id}-d`}
      onKeyDown={(e) => e.key === 'Escape' && close()}
    >
      <p id={id}>
        <strong>{ask}</strong>
      </p>
      {detail && <p id={`${id}-d`}>{detail}</p>}
      <div className="confirm-actions">
        <button
          type="button"
          className="btn-quiet"
          onClick={() => {
            close();
            onYes();
          }}
        >
          {yes}
        </button>
        <button type="button" className="btn-quiet" onClick={close} autoFocus>
          {no}
        </button>
      </div>
    </div>
  );
}
