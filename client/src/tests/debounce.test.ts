// Runtime validation coverage for the admin search debounce.
import { act, renderHook } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

afterEach(() => {
  vi.useRealTimers();
});

describe("useDebouncedValue", () => {
  it("publishes the latest value after the quiet period", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 250),
      { initialProps: { value: "" } },
    );

    rerender({ value: "b" });
    act(() => vi.advanceTimersByTime(200));
    rerender({ value: "books" });
    act(() => vi.advanceTimersByTime(249));
    expect(result.current).toBe("");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe("books");
  });

  it("reduces five rapid search changes to one filtered value update", () => {
    vi.useFakeTimers();
    const filterOrders = vi.fn();
    const { rerender } = renderHook(({ value }) => {
      const debounced = useDebouncedValue(value, 250);
      useEffect(() => filterOrders(debounced), [debounced]);
      return debounced;
    }, { initialProps: { value: "" } });
    const edits = ["b", "bo", "boo", "book", "books"];

    edits.forEach((value) => {
      rerender({ value });
      act(() => vi.advanceTimersByTime(80));
    });
    act(() => vi.advanceTimersByTime(250));

    expect(filterOrders).toHaveBeenCalledTimes(2);
    expect(filterOrders).toHaveBeenLastCalledWith("books");
  });
});
