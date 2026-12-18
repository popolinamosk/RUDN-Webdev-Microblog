import * as usersRepository from "../repositories/users.repository.ts";
import type { User, UserChanges } from "../types/user.ts";

export async function getAll(): Promise<User[]> {
  return usersRepository.findAll();
}

export async function getById(id: number): Promise<User | null> {
  return usersRepository.findById(id);
}

export async function create(
  email: string,
  displayName: string,
): Promise<User | null> {
  return usersRepository.insert(email, displayName);
}

export async function update(
  id: number,
  changes: UserChanges,
): Promise<User | null | "email_taken"> {
  return usersRepository.update(id, changes);
}

export async function remove(id: number): Promise<boolean> {
  return usersRepository.deleteById(id);
}
