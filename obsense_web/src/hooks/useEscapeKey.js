import { useEffect } from 'react';

/**
 * Menutup modal / dialog ketika pengguna menekan tombol Escape.
 */
export function useEscapeKey(isActive, onClose) {
  useEffect(() => {
    if (!isActive || typeof onClose !== 'function') return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, onClose]);
}

export default useEscapeKey;

