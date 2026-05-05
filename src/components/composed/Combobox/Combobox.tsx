import { useState, useRef, useId, type KeyboardEvent, type PointerEvent } from 'react';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/primitives/Popover/Popover';
import { Input } from '@/components/primitives/Input/Input';
import { Icon, type IconName } from '@/components/primitives/Icon/Icon';
import styles from './Combobox.module.css';

export type ComboboxItem = {
  id: string;
  label: string;
  icon?: IconName;
  meta?: string;
};

type ComboboxProps = {
  items: ComboboxItem[];
  value: string;
  placeholder?: string;
  loading?: boolean;
  className?: string;
  onChange: (value: string) => void;
  onSearch: (query: string) => void;
  onSelect: (item: ComboboxItem) => void;
  onOpen?: () => void;
};

export const Combobox = ({
  items,
  value,
  placeholder,
  loading = false,
  className,
  onChange,
  onSearch,
  onSelect,
  onOpen,
}: ComboboxProps) => {
  const listId = useId();
  const ignoreNextFocusRef = useRef(false);
  const isOpenRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const openDropdown = () => {
    if (isOpenRef.current) return;
    isOpenRef.current = true;
    onOpen?.();
    setOpen(true);
  };

  const closeDropdown = () => {
    isOpenRef.current = false;
    setOpen(false);
    setActiveIndex(null);
  };

  const handleChange = (query: string) => {
    onChange(query);
    onSearch(query);
    isOpenRef.current = true;
    setOpen(true);
    setActiveIndex(null);
  };

  const handleSelect = (item: ComboboxItem) => {
    ignoreNextFocusRef.current = true;
    onSelect(item);
    closeDropdown();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev === null ? 0 : Math.min(prev + 1, items.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev === null ? items.length - 1 : Math.max(prev - 1, 0)));
    } else if (e.key === 'Enter') {
      if (activeIndex !== null) {
        const item = items[activeIndex];
        if (item !== undefined) {
          e.preventDefault();
          handleSelect(item);
        }
      }
    } else if (e.key === 'Escape') {
      closeDropdown();
    }
  };

  const handleFocus = () => {
    if (ignoreNextFocusRef.current) {
      ignoreNextFocusRef.current = false;
      return;
    }
    openDropdown();
  };

  const handleInputClick = () => {
    openDropdown();
  };

  const handleOptionPointerDown = (event: PointerEvent<HTMLLIElement>, item: ComboboxItem) => {
    event.preventDefault();
    handleSelect(item);
  };

  const activeItemId =
    activeIndex !== null && items[activeIndex] !== undefined
      ? `${listId}-item-${items[activeIndex]!.id}`
      : undefined;

  const renderDropdown = () => {
    if (loading) return <p className={styles.empty}>Пошук...</p>;
    if (items.length === 0) return <p className={styles.empty}>Нічого не знайдено</p>;
    return (
      <ul id={listId} role="listbox" className={styles.list}>
        {items.map((item, index) => (
          <li
            key={item.id}
            id={`${listId}-item-${item.id}`}
            role="option"
            aria-selected={index === activeIndex}
            className={styles.item}
            onPointerDown={event => handleOptionPointerDown(event, item)}
          >
            {item.icon !== undefined && (
              <Icon name={item.icon} size={16} className={styles.itemIcon} />
            )}
            <span className={styles.itemLabel}>{item.label}</span>
            {item.meta !== undefined && <span className={styles.itemMeta}>{item.meta}</span>}
          </li>
        ))}
      </ul>
    );
  };

  const inputProps = {
    value,
    onChange: handleChange,
    onFocus: handleFocus,
    onClick: handleInputClick,
    onKeyDown: handleKeyDown,
    'aria-expanded': open && items.length > 0,
    'aria-autocomplete': 'list' as const,
    'aria-controls': listId,
    ...(placeholder !== undefined ? { placeholder } : {}),
    ...(activeItemId !== undefined ? { 'aria-activedescendant': activeItemId } : {}),
  };

  return (
    <div className={className}>
      <Popover
        open={open}
        onOpenChange={next => {
          if (!next) closeDropdown();
        }}
        role="listbox"
        enableClick={false}
      >
        <PopoverAnchor>
          <Input {...inputProps} />
        </PopoverAnchor>
        <PopoverContent>{renderDropdown()}</PopoverContent>
      </Popover>
    </div>
  );
};
