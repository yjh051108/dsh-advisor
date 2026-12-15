/**
 * Minimal React declarations for offline typechecking in this workspace.
 * The real runtime is supplied by DSH's client module loader; @types/react is
 * intentionally not vendored into the deliverable.
 */
declare module 'react' {
  export type ReactNode = any
  export type ReactElement = any
  export type CSSProperties = Record<string, any>
  export type MutableRefObject<T> = { current: T }
  export type Dispatch<T> = (value: T) => void
  export type SetStateAction<T> = T | ((previous: T) => T)
  export function createElement(type: any, props?: any, ...children: any[]): any
  export const Fragment: any
  export function useState<T>(initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>]
  export function useCallback<T extends (...args: any[]) => any>(callback: T, deps: readonly any[]): T
  export function useEffect(effect: () => void | (() => void), deps?: readonly any[]): void
  export function useMemo<T>(factory: () => T, deps: readonly any[]): T
  export function useRef<T>(initial: T): MutableRefObject<T>
  export function useId(): string
  export function useSyncExternalStore<T>(subscribe: (listener: () => void) => () => void, getSnapshot: () => T, getServerSnapshot?: () => T): T
  const React: any
  export default React
}

declare namespace JSX {
  interface Element extends React.ReactElement {}
  interface ElementAttributesProperty {}
  interface ElementChildrenAttribute { children?: {} }
  interface IntrinsicAttributes { key?: string | number | null }
  interface IntrinsicClassAttributes<T> { ref?: any }
  interface IntrinsicElements { [element: string]: any }
}
