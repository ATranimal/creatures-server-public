/**
 * Shared database types for both Firebase (online) and InMemory (offline) implementations
 * These types are compatible with both firebase/database and our InMemoryDatabase
 */

export interface DataSnapshot {
  val(): any;
  exists(): boolean;
}

export interface DatabaseReference {
  get(): Promise<DataSnapshot>;
  set(value: any): Promise<void>;
  remove?(): Promise<void>;
  child?(path: string): DatabaseReference;
}

export type Database = any;

export function ref(db: Database, path: string): DatabaseReference {
  throw new Error(
    "This is a type-only module. Import implementation from firebase/database or InMemoryDatabase",
  );
}

export function get(reference: DatabaseReference): Promise<DataSnapshot> {
  throw new Error(
    "This is a type-only module. Import implementation from firebase/database or InMemoryDatabase",
  );
}

export function set(reference: DatabaseReference, value: any): Promise<void> {
  throw new Error(
    "This is a type-only module. Import implementation from firebase/database or InMemoryDatabase",
  );
}

export function remove(reference: DatabaseReference): Promise<void> {
  throw new Error(
    "This is a type-only module. Import implementation from firebase/database or InMemoryDatabase",
  );
}
