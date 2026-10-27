/**
 * 最小持久化：localStorage + 读取校验。真实项目请替换为项目已有的偏好 store（zustand/pinia/服务端偏好），
 * 但保留两条规则：只存展示偏好；读取时校验，坏数据回退默认值，不能让页面白屏。
 */
import { useCallback, useState } from "react";

export function useStoredValue<T>(key: string, isValid: (value: unknown) => value is T): [T | undefined, (next: T | undefined) => void] {
  const read = (): T | undefined => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return undefined;
      const parsed: unknown = JSON.parse(raw);
      return isValid(parsed) ? parsed : undefined;
    } catch {
      return undefined;
    }
  };
  const [value, setValue] = useState<T | undefined>(read);
  const update = useCallback((next: T | undefined) => {
    setValue(next);
    try {
      if (next === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // 隐私模式或配额满：界面仍按内存值工作
    }
  }, [key]);
  return [value, update];
}

export const isFiniteNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
export const isNumberArray = (v: unknown): v is number[] => Array.isArray(v) && v.every(isFiniteNumber);
