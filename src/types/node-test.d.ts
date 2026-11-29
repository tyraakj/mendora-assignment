declare module 'node:test' {
  type TestFn = () => void | Promise<void>;

  export function test(name: string, fn: TestFn): void;
  export default test;
}

declare module 'node:assert/strict' {
  export function equal<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
  export function notEqual(actual: unknown, expected: unknown, message?: string | Error): void;
  export function deepEqual<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
  export function ok(value: unknown, message?: string | Error): asserts value;

  const strictAssert: {
    equal: typeof equal;
    notEqual: typeof notEqual;
    deepEqual: typeof deepEqual;
    ok: typeof ok;
  };

  export default strictAssert;
}
