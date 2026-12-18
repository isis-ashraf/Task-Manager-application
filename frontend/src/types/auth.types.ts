export interface User {
  id: number;
  email: string;
  fullName: string;
}

export interface SigninResponse {
  accessToken: string;
  user: User;
}