'use client';

import { useState } from 'react';
import { clearLocalData } from '@/lib/storage';
import ConfirmButton from './ConfirmButton';

export default function EraseData({ onErased }: { onErased?: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <div>
      <ConfirmButton
        label="Borrar mis datos de este dispositivo"
        ask="¿Borrar tus datos de este dispositivo?"
        detail="Se borran tus respuestas, tu resultado, el proyecto que elegiste y los registros de tu recorrido. No se puede deshacer."
        yes="Borrar mis datos"
        no="Conservar mis datos"
        onYes={() => {
          clearLocalData();
          setDone(true);
          onErased?.();
        }}
      />
      <p role="status">{done && 'Borramos tus datos de este dispositivo.'}</p>
    </div>
  );
}
