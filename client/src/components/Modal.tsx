import React, { useEffect, useRef } from 'react';

interface ModalProps {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ label, onClose, children }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className="modal" aria-label={label}
      onCancel={onClose} onKeyDown={event => event.stopPropagation()}>
      {children}
    </dialog>
  );
};
