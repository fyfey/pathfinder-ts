import { IterableElementBase } from './iterable-element-base.js';
import { IterableEntryBase } from './iterable-entry-base.js';

export type EntryCallback<K, V, R> = (value: V, key: K, index: number, original: IterableEntryBase<K, V>) => R;
export type ElementCallback<E, R, RT> = (element: E, index: number, original: IterableElementBase<E, R>) => RT;
export type ReduceEntryCallback<K, V, R> = (
    accumulator: R,
    value: V,
    key: K,
    index: number,
    original: IterableEntryBase<K, V>
) => R;

export type ReduceElementCallback<E, R, U = E> = (
    accumulator: U,
    value: E,
    index: number,
    self: IterableElementBase<E, R>
) => U;

export type IterableElementBaseOptions<E, R> = {
    toElementFn?: (rawElement: R) => E;
};

export type LinearBaseOptions<E, R> = IterableElementBaseOptions<E, R> & {
    maxLen?: number;
};

export type DFSOrderPattern = 'PRE' | 'IN' | 'POST';

export type Comparator<K> = (a: K, b: K) => number;

export type HeapOptions<E, R> = IterableElementBaseOptions<E, R> & {
    comparator?: Comparator<E> | undefined;
};
