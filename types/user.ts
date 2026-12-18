export type Author = {
  id: number;
  displayName: string;
};

export type User = {
  id: number;
  email: string;
  displayName: string;
  createdAt: string;
};

export type UserChanges = {
  email?: string;
  displayName?: string;
};
