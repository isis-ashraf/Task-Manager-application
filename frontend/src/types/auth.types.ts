export interface User {
  id: number;
  email: string;
  fullName: string;
}

export interface SigninResponse {
  accessToken: string;
  user: User;
}

export interface Task{
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  userId: number; 
}