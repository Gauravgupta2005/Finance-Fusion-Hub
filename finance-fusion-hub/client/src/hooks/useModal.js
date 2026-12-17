import { useCallback, useState } from 'react';

export function useModal(initialItem = null) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(initialItem);

  const open = useCallback((item = null) => {
    setSelectedItem(item);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setSelectedItem(null);
  }, []);

  return { isOpen, selectedItem, open, close };
}
