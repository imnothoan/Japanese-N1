"use client";

import { decodeKanaProgress, emptyKanaProgress, encodeKanaProgress, type KanaProgress } from "./kana-progress";

const key = "nihongo-path:kana-guest:v1";
const changeEvent = "nihongo-kana-guest-changed";
const initial = encodeKanaProgress(emptyKanaProgress());
let fallback = initial;
let storageFailed = false;

export const emptyGuestSnapshot = () => initial;

export const getGuestSnapshot = () => {
  if (typeof window === "undefined") return initial;
  if (storageFailed) return fallback;
  try {
    return window.localStorage.getItem(key) ?? initial;
  } catch {
    return fallback;
  }
};

export function subscribeGuestProgress(notify: () => void) {
  const onExternalChange = (event: StorageEvent) => {
    if (event.key === key || event.key === null) {
      storageFailed = false;
      fallback = initial;
      notify();
    }
  };
  window.addEventListener(changeEvent, notify);
  window.addEventListener("storage", onExternalChange);
  return () => {
    window.removeEventListener(changeEvent, notify);
    window.removeEventListener("storage", onExternalChange);
  };
}

export function updateGuestProgress(update: (previous: KanaProgress) => KanaProgress) {
  const previous = decodeKanaProgress(getGuestSnapshot());
  const next = update(previous);
  const serialized = encodeKanaProgress(next);
  fallback = serialized;
  try {
    window.localStorage.setItem(key, serialized);
    storageFailed = false;
  } catch {
    storageFailed = true;
  }
  window.dispatchEvent(new Event(changeEvent));
}

export const noopSubscribe = () => () => {};
