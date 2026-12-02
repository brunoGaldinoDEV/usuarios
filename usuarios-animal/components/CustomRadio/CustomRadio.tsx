'use client';

import React from 'react';
import style from './CustomRadio.module.css';

interface RadioOption {
  id: string;
  value: string;
  label: string;
}

interface CustomRadioProps {
  label: string;
  options: RadioOption[];
  name: string;
  value: string;
  change: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
}

export function CustomRadio({
  label,
  options,
  name,
  value,
  change,
  error,
}: CustomRadioProps) {
  return (
    <div className={style.wrapper}>
      <div className={`${style.container} ${error ? style.containerError : ''}`}>
        <span className={style.label}>{label}</span>

        <div className={style.optionsGroup}>
          {options.map((option) => {
            const isChecked = value === option.value;

            return (
              <label
                key={option.id}
                htmlFor={`${name}-${option.id}`}
                className={style.radioLabel}
              >
                <input
                  type="radio"
                  id={`${name}-${option.id}`}
                  name={name}
                  value={option.value}
                  checked={isChecked}
                  onChange={change}
                  className={style.radioInput}
                />
                <span className={style.customCircle} />
                <span className={style.optionText}>{option.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {error && <span className={style.errorMessage}>{error}</span>}
    </div>
  );
}