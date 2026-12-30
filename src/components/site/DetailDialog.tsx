import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

// Native modal semantics keep Tab, focus restoration and Escape inside the detail view.
export default function DetailDialog({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    window.dispatchEvent(new CustomEvent('site:lock', { detail: 'detail-dialog' }));
    return () => {
      dialog.close();
      window.dispatchEvent(new CustomEvent('site:unlock', { detail: 'detail-dialog' }));
    };
  }, []);

  return (
    <motion.dialog
      ref={ref}
      aria-label={title}
      className="detail-dialog"
      data-lenis-prevent=""
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
    >
      <motion.div
        className="detail-sheet surface"
        initial={{ y: 24, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        <button type="button" onClick={onClose} aria-label="关闭" className="icon-btn detail-close surface">
          <X size={18} />
        </button>
        {children}
      </motion.div>
    </motion.dialog>
  );
}
