import { useState, useCallback, useEffect, useRef } from "react";
import { isServer } from "./isServer";

function readRawCookie(key: string): string | null {
  try {
    const prefix = `${key}=`;
    const match = document.cookie
      .split(";")
      .map((entry) => entry.trim())
      .filter((entry) => entry.startsWith(prefix))
      .pop();
    return match !== undefined ? match.slice(prefix.length) : null;
  } catch {
    return null;
  }
}

function readRawStorage(key: string): string | null {
  if (isServer()) return null;
  const fromCookie = readRawCookie(key);
  if (fromCookie !== null) return fromCookie;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRawStorage(key: string, value: string, maxAge: number) {
  if (isServer()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* ignore unavailable storage */
  }
  try {
    document.cookie = `${key}=${value}; max-age=${maxAge}; path=/; SameSite=Lax`;
  } catch {
    /* Electron file:// and sandboxed frames reject cookie writes */
  }
}

export function hasCookie(key: string): boolean {
  return readRawStorage(key) !== null;
}

export function getCookie<T>(
  key: string,
  deserialize: (s: string) => T = JSON.parse,
): T {
  const raw = readRawStorage(key);
  if (raw === null) return undefined as T;
  return deserialize(raw);
}

export function useCookie<T, L>(
  key: string,
  {
    initialValue = null,
    loadingValue,
    serialize = JSON.stringify,
    deserialize = JSON.parse,
    maxAge = 60 * 60 * 24 * 365,
  }: {
    initialValue: T;
    loadingValue: L;
    serialize?: (t: T) => string;
    deserialize?: (s: string) => T;
    maxAge?: number;
  },
): [T | L, (t: T | ((prevValue: T | L) => T)) => void] {
  const initializationRef = useRef(false);
  const [cookie, setCookie] = useState<T | L>(() => {
    if (!isServer()) {
      const raw = readRawStorage(key);
      if (raw !== null) {
        try {
          return deserialize(raw);
        } catch {
          return loadingValue;
        }
      }
    }

    return loadingValue;
  });

  useEffect(() => {
    if (initializationRef.current === true) {
      return;
    }

    const raw = readRawStorage(key);
    let nextCookie: T = initialValue;
    if (raw !== null) {
      try {
        nextCookie = deserialize(raw);
      } catch {
        nextCookie = initialValue;
      }
    } else {
      writeRawStorage(key, serialize(initialValue), maxAge);
    }
    initializationRef.current = true;

    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setCookie(nextCookie);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [deserialize, initialValue, key, maxAge, serialize]);

  return [
    cookie,
    useCallback(
      (t: T | ((prevValue: T | L) => T)) => {
        if (typeof t === "function") {
          const callback = t as (prevValue: T | L) => T;
          setCookie((oldCookie) => {
            const newValue = callback(oldCookie);
            writeRawStorage(key, serialize(newValue), maxAge);
            return newValue;
          });
        } else {
          setCookie(t);
          writeRawStorage(key, serialize(t), maxAge);
        }
      },
      [key, maxAge, serialize],
    ),
  ];
}
