export interface User {
  id: string;
  username: string;
  name: string;
  isAdmin: boolean;
  giftRequest?: string;
  createdAt?: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  budget?: number;
  joinCode: string;
  isActive: boolean;
  assignmentsGenerated: boolean;
  createdAt: string;
  updatedAt: string;
  members?: GroupMember[];
  _count?: {
    members: number;
    assignments?: number;
  };
}

export interface GroupMember {
  id: string;
  userId: string;
  groupId: string;
  joinedAt: string;
  user: {
    id: string;
    name: string;
    username: string;
    giftRequest?: string;
  };
}

export interface Assignment {
  id: string;
  groupId: string;
  giverId: string;
  receiverId: string;
  year: number;
  createdAt: string;
  receiver: {
    id: string;
    name: string;
    email: string;
    giftRequest?: string;
  };
  group: {
    id: string;
    name: string;
    budget?: number;
  };
  giver?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface AuthResponse {
  token: string;
  user: User;
}
