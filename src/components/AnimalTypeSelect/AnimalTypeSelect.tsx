import { useEffect, useId, useRef, useState } from 'react';
import { FormField } from '@/components/FormField/FormField';
import { ANIMAL_TYPES, ANIMAL_TYPE_LABELS, type AnimalType } from '@/types/booking';
import styles from './AnimalTypeSelect.module.css';

interface AnimalTypeSelectProps {
  id?: string;
  value: AnimalType;
  onChange: (value: AnimalType) => void;
}

export function AnimalTypeSelect({
  id = 'animalType',
  value,
  onChange,
}: AnimalTypeSelectProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function selectType(type: AnimalType) {
    onChange(type);
    setOpen(false);
  }

  return (
    <FormField label="Animal Type" id={id}>
      <div className={styles.wrapper} ref={wrapperRef}>
        <button
          type="button"
          id={id}
          className={styles.trigger}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          data-testid="animal-type-select"
          onClick={() => setOpen((current) => !current)}
        >
          {ANIMAL_TYPE_LABELS[value]}
          <span className={styles.chevron} aria-hidden="true" />
        </button>

        {open ? (
          <ul id={listboxId} className={styles.menu} role="listbox" aria-labelledby={id}>
            {ANIMAL_TYPES.map((type) => (
              <li key={type} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={value === type}
                  className={styles.option}
                  onClick={() => selectType(type)}
                >
                  {ANIMAL_TYPE_LABELS[type]}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </FormField>
  );
}
